def test_cart_create_and_read(client):
    response = client.post("/carts")
    assert response.status_code == 201
    cart = response.json()
    assert cart["items"] == []
    assert client.get(f"/carts/{cart['id']}").status_code == 200


def test_cart_set_quantity_and_remove(client, product_id):
    cart_id = client.post("/carts").json()["id"]
    path = f"/carts/{cart_id}/items/{product_id}"
    response = client.put(path, json={"quantity": 2})
    assert response.status_code == 200
    assert response.json()["items"][0]["quantity"] == 2
    assert float(response.json()["total"]) == 301.0
    assert client.put(path, json={"quantity": 3}).json()["items"][0]["quantity"] == 3
    assert client.delete(path).status_code == 204
    assert client.get(f"/carts/{cart_id}").json()["items"] == []


def test_cart_rejects_invalid_or_missing_items(client, product_id):
    cart_id = client.post("/carts").json()["id"]
    path = f"/carts/{cart_id}/items/{product_id}"
    assert client.put(path, json={"quantity": 0}).status_code == 422
    assert client.put(path, json={"quantity": 6}).status_code == 409
    assert client.put(f"/carts/{cart_id}/items/999", json={"quantity": 1}).status_code == 404
    assert client.get("/carts/999").status_code == 404
    assert client.delete(path).status_code == 404
