def test_product_filters_and_pagination(client, category_id):
    other = client.post("/categories", json={"name": "Telefon"}).json()["id"]
    for name, price, category in [
        ("Mouse", "200.00", category_id),
        ("Klavye", "500.00", category_id),
        ("Ekran", "800.00", category_id),
        ("Telefon", "500.00", other),
    ]:
        assert client.post("/products", json={
            "name": name, "price": price, "stock": 1, "category_id": category,
        }).status_code == 201

    params = {"category_id": category_id, "min_price": 200, "max_price": 800, "limit": 2}
    first = client.get("/products", params={**params, "page": 1})
    second = client.get("/products", params={**params, "page": 2})
    assert first.status_code == second.status_code == 200
    assert [p["name"] for p in first.json()] == ["Mouse", "Klavye"]
    assert [p["name"] for p in second.json()] == ["Ekran"]
    assert client.get("/products", params={**params, "page": 3}).json() == []


def test_product_listing_rejects_invalid_parameters(client):
    for params in [
        {"page": 0}, {"limit": 0}, {"limit": 101}, {"category_id": 0},
        {"min_price": -1}, {"max_price": -1}, {"min_price": 500, "max_price": 200},
    ]:
        assert client.get("/products", params=params).status_code == 422
