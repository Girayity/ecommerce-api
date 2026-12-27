from test_order_status import create_order


def test_sales_report_counts_only_delivered_orders(client, product_id):
    delivered = create_order(client, product_id, 2)
    pending = create_order(client, product_id, 1)
    for status in ("processing", "shipped", "delivered"):
        assert client.patch(f"/orders/{delivered}/status", json={"status": status}).status_code == 200
    response = client.get("/reports/sales")
    assert response.status_code == 200
    assert response.json()["order_count"] == 1
    assert float(response.json()["total_sales"]) == 301.0


def test_sales_report_without_delivered_orders(client):
    response = client.get("/reports/sales")
    assert response.status_code == 200
    assert response.json()["order_count"] == 0
    assert float(response.json()["total_sales"]) == 0

def test_sales_report_filters_by_order_creation_date(client, product_id):
    from datetime import datetime, timedelta

    order_id = create_order(client, product_id)
    for status in ("processing", "shipped", "delivered"):
        assert client.patch(f"/orders/{order_id}/status", json={"status": status}).status_code == 200
    day = datetime.fromisoformat(client.get(f"/orders/{order_id}").json()["created_at"]).date()
    response = client.get("/reports/sales", params={"created_from": day.isoformat(), "created_to": day.isoformat()})
    assert response.status_code == 200
    assert response.json()["order_count"] == 1
    assert float(response.json()["total_sales"]) == 301.0
    response = client.get("/reports/sales", params={"created_from": (day + timedelta(days=1)).isoformat()})
    assert response.json()["order_count"] == 0
    assert float(response.json()["total_sales"]) == 0


def test_sales_report_rejects_invalid_dates(client):
    assert client.get("/reports/sales", params={"created_from": "invalid"}).status_code == 422
    assert client.get("/reports/sales", params={
        "created_from": "2026-12-20", "created_to": "2026-12-19"
    }).status_code == 422
