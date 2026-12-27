def test_product_read_update_delete(client, product_id):
    path = f"/products/{product_id}"
    assert client.get("/products").json()[0]["id"] == product_id
    assert client.get(path).json()["name"] == "Klavye"
    response = client.patch(path, json={"stock": 3})
    assert response.status_code == 200
    assert response.json()["stock"] == 3
    assert client.get(path).json()["stock"] == 3
    assert client.delete(path).status_code == 204
    assert client.get(path).status_code == 404


def test_product_validation_and_missing_category(client, category_id):
    data = {"name": "Mouse", "price": "20.00", "stock": -1, "category_id": category_id}
    assert client.post("/products", json=data).status_code == 422
    data.update(stock=1, category_id=999)
    assert client.post("/products", json=data).status_code == 404


def test_product_missing_and_invalid_update(client, product_id):
    assert client.patch("/products/999", json={"stock": 1}).status_code == 404
    assert client.delete("/products/999").status_code == 404
    assert client.patch(f"/products/{product_id}", json={"price": -1}).status_code == 422
    assert client.patch(f"/products/{product_id}", json={"name": None}).status_code == 422
    assert client.patch(f"/products/{product_id}", json={"category_id": 999}).status_code == 404
