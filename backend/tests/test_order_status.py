from test_orders import make_cart


def create_order(client, product_id, quantity=2):
    cart_id = make_cart(client, product_id, quantity)
    return client.post(f"/carts/{cart_id}/checkout").json()["id"]


def test_order_status_progression(client, product_id):
    order_id = create_order(client, product_id)
    assert client.get(f"/orders/{order_id}").json()["status"] == "pending"
    for status in ("processing", "shipped", "delivered"):
        response = client.patch(f"/orders/{order_id}/status", json={"status": status})
        assert response.status_code == 200
        assert response.json()["status"] == status


def test_invalid_transition_does_not_change_order(client, product_id):
    order_id = create_order(client, product_id)
    response = client.patch(f"/orders/{order_id}/status", json={"status": "delivered"})
    assert response.status_code == 409
    assert client.get(f"/orders/{order_id}").json()["status"] == "pending"


def test_cancel_restores_stock_once(client, product_id):
    order_id = create_order(client, product_id)
    response = client.patch(f"/orders/{order_id}/status", json={"status": "cancelled"})
    assert response.status_code == 200
    assert client.get(f"/products/{product_id}").json()["stock"] == 5
    assert client.patch(f"/orders/{order_id}/status", json={"status": "cancelled"}).status_code == 409
    assert client.get(f"/products/{product_id}").json()["stock"] == 5


def test_status_validation_and_missing_order(client):
    assert client.patch("/orders/999/status", json={"status": "processing"}).status_code == 404
    assert client.patch("/orders/999/status", json={"status": "unknown"}).status_code == 422

def test_list_orders_filters_by_status(client, product_id):
    first = create_order(client, product_id)
    second = create_order(client, product_id)
    assert client.patch(f"/orders/{first}/status", json={"status": "processing"}).status_code == 200
    response = client.get("/orders", params={"status": "processing"})
    assert response.status_code == 200
    assert [order["id"] for order in response.json()] == [first]
    assert [order["id"] for order in client.get("/orders", params={"status": "pending"}).json()] == [second]


def test_list_orders_paginates_newest_first(client, product_id):
    first = create_order(client, product_id, 1)
    second = create_order(client, product_id, 1)
    third = create_order(client, product_id, 1)
    assert [o["id"] for o in client.get("/orders", params={"page": 1, "limit": 2}).json()] == [third, second]
    assert [o["id"] for o in client.get("/orders", params={"page": 2, "limit": 2}).json()] == [first]
    assert client.get("/orders", params={"page": 3, "limit": 2}).json() == []


def test_list_orders_rejects_invalid_filters(client):
    for params in ({"status": "unknown"}, {"page": 0}, {"limit": 0}, {"limit": 101}):
        assert client.get("/orders", params=params).status_code == 422
