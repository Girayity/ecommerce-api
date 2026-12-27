def test_low_stock_report_includes_threshold_and_sorts(client, category_id, product_id):
    for name, stock in (("Mouse", 2), ("Ekran", 8), ("Adaptör", 0)):
        response = client.post("/products", json={
            "name": name, "price": "10.00", "stock": stock, "category_id": category_id,
        })
        assert response.status_code == 201

    response = client.get("/reports/low-stock", params={"threshold": 5})
    assert response.status_code == 200
    assert [item["stock"] for item in response.json()] == [0, 2, 5]
    assert response.json()[-1]["id"] == product_id


def test_low_stock_report_validates_threshold(client):
    assert client.get("/reports/low-stock", params={"threshold": -1}).status_code == 422
    assert client.get("/reports/low-stock", params={"threshold": 0}).json() == []
