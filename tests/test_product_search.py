def test_search_and_sort_products(client, category_id):
    for name, price in [("Kablosuz Klavye", "300"), ("Mekanik Klavye", "900"), ("Mouse", "100")]:
        assert client.post("/products", json={
            "name": name, "price": price, "stock": 3, "category_id": category_id,
        }).status_code == 201

    response = client.get("/products", params={"search": "klavye", "sort": "price_desc"})
    assert response.status_code == 200
    assert [p["name"] for p in response.json()] == ["Mekanik Klavye", "Kablosuz Klavye"]
    response = client.get("/products", params={"sort": "price_asc", "limit": 1})
    assert response.json()[0]["name"] == "Mouse"


def test_search_treats_wildcards_as_text(client, category_id):
    for name in ["%100 Pamuk", "Pamuk"]:
        assert client.post("/products", json={
            "name": name, "price": "10", "stock": 1, "category_id": category_id,
        }).status_code == 201
    response = client.get("/products", params={"search": "%"})
    assert [p["name"] for p in response.json()] == ["%100 Pamuk"]


def test_invalid_sort_is_rejected(client):
    assert client.get("/products", params={"sort": "unknown"}).status_code == 422
