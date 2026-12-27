def test_home(client):
    assert client.get("/").status_code == 200


def test_category_create_list_get_update_delete(client, category_id):
    path = f"/categories/{category_id}"
    assert client.get("/categories").json()[0]["id"] == category_id
    assert client.get(path).json()["name"] == "Bilgisayar"
    assert client.patch(path, json={"name": "Ekipman"}).json()["name"] == "Ekipman"
    assert client.delete(path).status_code == 204
    assert client.get(path).status_code == 404


def test_category_validation_and_missing(client):
    assert client.post("/categories", json={"name": ""}).status_code == 422
    assert client.patch("/categories/999", json={"name": "Yeni"}).status_code == 404
    assert client.delete("/categories/999").status_code == 404


def test_cannot_delete_category_with_product(client, category_id, product_id):
    assert client.delete(f"/categories/{category_id}").status_code == 409
