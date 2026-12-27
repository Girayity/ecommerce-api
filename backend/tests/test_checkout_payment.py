from test_orders import make_cart


def test_checkout_records_selected_demo_payment_method(client, product_id):
    cart_id = make_cart(client, product_id, 1)
    response = client.post(f"/carts/{cart_id}/checkout", json={"payment_method": "demo_card"})
    assert response.status_code == 201
    order = response.json()
    assert order["payment_method"] == "demo_card"
    assert client.get(f"/orders/{order['id']}").json()["payment_method"] == "demo_card"


def test_checkout_rejects_unknown_payment_method_without_changing_cart(client, product_id):
    cart_id = make_cart(client, product_id, 1)
    response = client.post(f"/carts/{cart_id}/checkout", json={"payment_method": "unknown"})
    assert response.status_code == 422
    assert len(client.get(f"/carts/{cart_id}").json()["items"]) == 1
    assert client.get(f"/products/{product_id}").json()["stock"] == 5


def test_checkout_without_payment_selection_remains_supported(client, product_id):
    cart_id = make_cart(client, product_id, 1)
    response = client.post(f"/carts/{cart_id}/checkout")
    assert response.status_code == 201
    assert response.json()["payment_method"] is None
