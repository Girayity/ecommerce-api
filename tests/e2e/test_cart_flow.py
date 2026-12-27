import os
import socket
import subprocess
import sys
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from threading import Barrier
from uuid import uuid4

import httpx
import psycopg
import pytest
from psycopg import sql

from app.database import engine

pytestmark = pytest.mark.skipif(
    os.getenv("RUN_E2E") != "1", reason="RUN_E2E=1 ile etkinleştirilir"
)

ROOT = Path(__file__).resolve().parents[2]


def connect_admin(url):
    try:
        return psycopg.connect(
            host=url.host, port=url.port, user=url.username,
            password=url.password, dbname="postgres", autocommit=True,
            connect_timeout=5,
        )
    except psycopg.Error:
        raise RuntimeError(
            "E2E PostgreSQL bağlantısı kurulamadı. Sunucuyu ve .env ayarlarını kontrol edin."
        ) from None


@pytest.fixture
def live_api():
    # Yalnızca bu çalıştırma için oluşturulan veritabanı temizlenir.
    name = f"ecommerce_e2e_{uuid4().hex}"
    url = engine.url
    process = None
    created = False
    with connect_admin(url) as admin:
        try:
            admin.execute(sql.SQL("CREATE DATABASE {}").format(sql.Identifier(name)))
            created = True
            env = {**os.environ, "DB_NAME": name}
            subprocess.run(
                [sys.executable, "-m", "app.init_db"], cwd=ROOT, env=env, check=True,
                capture_output=True, text=True,
            )
            with socket.socket() as sock:
                sock.bind(("127.0.0.1", 0))
                port = sock.getsockname()[1]
            process = subprocess.Popen(
                [sys.executable, "-m", "uvicorn", "app.main:app", "--host", "127.0.0.1", "--port", str(port)],
                cwd=ROOT, env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
            )
            base_url = f"http://127.0.0.1:{port}"
            deadline = time.monotonic() + 20
            while time.monotonic() < deadline:
                if process.poll() is not None:
                    raise RuntimeError("E2E API başlatılamadı")
                try:
                    with urllib.request.urlopen(base_url, timeout=1) as response:
                        if response.status == 200:
                            break
                except (urllib.error.URLError, TimeoutError):
                    time.sleep(0.2)
            else:
                raise RuntimeError("E2E API zamanında hazır olmadı")
            with httpx.Client(base_url=base_url, timeout=10) as client:
                yield client
        finally:
            if process is not None:
                process.terminate()
                try:
                    process.wait(timeout=5)
                except subprocess.TimeoutExpired:
                    process.kill()
                    process.wait()
            if created:
                admin.execute(sql.SQL("DROP DATABASE {}").format(sql.Identifier(name)))


def test_cart_flow(live_api):
    category = live_api.post("/categories", json={"name": "Bilgisayar"})
    assert category.status_code == 201
    product = live_api.post("/products", json={
        "name": "Klavye", "price": "500.00", "stock": 10,
        "category_id": category.json()["id"],
    })
    assert product.status_code == 201
    cart = live_api.post("/carts")
    assert cart.status_code == 201
    cart_id = cart.json()["id"]
    product_id = product.json()["id"]
    added = live_api.put(f"/carts/{cart_id}/items/{product_id}", json={"quantity": 2})
    assert added.status_code == 200
    result = live_api.get(f"/carts/{cart_id}")
    assert result.status_code == 200
    assert result.json()["items"][0]["quantity"] == 2
    assert result.json()["total"] == "1000.00"


def test_checkout_flow(live_api):
    category = live_api.post("/categories", json={"name": "Elektronik"})
    assert category.status_code == 201
    product = live_api.post("/products", json={
        "name": "Mouse", "price": "250.00", "stock": 5,
        "category_id": category.json()["id"], "description": "Kablosuz",
    })
    assert product.status_code == 201
    product_id = product.json()["id"]
    cart = live_api.post("/carts")
    assert cart.status_code == 201
    cart_id = cart.json()["id"]
    added = live_api.put(f"/carts/{cart_id}/items/{product_id}", json={"quantity": 2})
    assert added.status_code == 200

    checkout = live_api.post(f"/carts/{cart_id}/checkout")
    assert checkout.status_code == 201
    order = checkout.json()
    assert order["total"] == "500.00"
    assert order["items"][0]["quantity"] == 2
    assert live_api.get(f"/products/{product_id}").json()["stock"] == 3
    assert live_api.get(f"/carts/{cart_id}").json()["items"] == []
    assert live_api.get(f"/orders/{order['id']}").json()["total"] == "500.00"
    assert live_api.get("/orders").json()[0]["id"] == order["id"]
    assert live_api.post(f"/carts/{cart_id}/checkout").status_code == 409


def test_concurrent_checkout_cannot_oversell(live_api):
    category = live_api.post("/categories", json={"name": "Stok testi"})
    assert category.status_code == 201
    product = live_api.post("/products", json={
        "name": "Son ürün", "price": "100.00", "stock": 1,
        "category_id": category.json()["id"],
    })
    assert product.status_code == 201
    product_id = product.json()["id"]
    cart_ids = []
    for _ in range(2):
        cart = live_api.post("/carts")
        assert cart.status_code == 201
        cart_id = cart.json()["id"]
        cart_ids.append(cart_id)
        assert live_api.put(
            f"/carts/{cart_id}/items/{product_id}", json={"quantity": 1}
        ).status_code == 200

    start = Barrier(2)

    def checkout(cart_id):
        start.wait(timeout=5)
        return live_api.post(f"/carts/{cart_id}/checkout").status_code

    with ThreadPoolExecutor(max_workers=2) as pool:
        statuses = list(pool.map(checkout, cart_ids))

    assert sorted(statuses) == [201, 409]
    assert live_api.get(f"/products/{product_id}").json()["stock"] == 0
    assert len(live_api.get("/orders").json()) == 1
