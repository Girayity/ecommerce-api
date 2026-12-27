def make_cart(client, product_id, quantity=2):
    cart_id = client.post("/carts").json()["id"]
    response = client.put(
        f"/carts/{cart_id}/items/{product_id}", json={"quantity": quantity}
    )
    assert response.status_code == 200
    return cart_id


def test_checkout_creates_order_and_reduces_stock(client, product_id):
    cart_id = make_cart(client, product_id)
    response = client.post(f"/carts/{cart_id}/checkout")
    assert response.status_code == 201
    order = response.json()
    assert order["items"][0]["quantity"] == 2
    assert float(order["total"]) == 301.0
    assert client.get(f"/products/{product_id}").json()["stock"] == 3
    assert client.get(f"/carts/{cart_id}").json()["items"] == []
    assert client.get(f"/orders/{order['id']}").json()["total"] == order["total"]
    assert client.get("/orders").json()[0]["id"] == order["id"]
    assert client.post(f"/carts/{cart_id}/checkout").status_code == 409


def test_checkout_rejects_insufficient_stock_without_changes(client, product_id):
    cart_id = make_cart(client, product_id, 4)
    assert client.patch(f"/products/{product_id}", json={"stock": 2}).status_code == 200
    assert client.post(f"/carts/{cart_id}/checkout").status_code == 409
    assert client.get(f"/products/{product_id}").json()["stock"] == 2
    assert client.get(f"/carts/{cart_id}").json()["items"][0]["quantity"] == 4
    assert client.get("/orders").json() == []


def test_order_keeps_original_price(client, product_id):
    cart_id = make_cart(client, product_id, 1)
    order = client.post(f"/carts/{cart_id}/checkout").json()
    assert client.patch(f"/products/{product_id}", json={"price": "999.00"}).status_code == 200
    assert float(client.get(f"/orders/{order['id']}").json()["total"]) == 150.5


def test_order_missing_resources_and_empty_cart(client):
    assert client.post("/carts/999/checkout").status_code == 404
    assert client.get("/orders/999").status_code == 404
    cart_id = client.post("/carts").json()["id"]
    assert client.post(f"/carts/{cart_id}/checkout").status_code == 409
