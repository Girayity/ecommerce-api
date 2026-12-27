def test_product_description_can_be_created_and_updated(client, category_id):
    response = client.post("/products", json={
        "name": "Mouse", "price": "20.00", "stock": 4,
        "category_id": category_id, "description": "Kablosuz",
    })
    assert response.status_code == 201
    assert response.json()["description"] == "Kablosuz"
    product_id = response.json()["id"]
    updated = client.patch(f"/products/{product_id}", json={"description": "Bluetooth"})
    assert updated.status_code == 200
    assert client.get(f"/products/{product_id}").json()["description"] == "Bluetooth"
    cleared = client.patch(f"/products/{product_id}", json={"description": None})
    assert cleared.status_code == 200
    assert cleared.json()["description"] is None


def test_product_description_is_optional_and_limited(client, product_id):
    assert client.get(f"/products/{product_id}").json()["description"] is None
    assert client.patch(f"/products/{product_id}", json={"description": "x" * 501}).status_code == 422
