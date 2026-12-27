from datetime import datetime, timedelta

from test_order_status import create_order


def test_orders_filter_by_inclusive_dates(client, product_id):
    order_id = create_order(client, product_id)
    created = datetime.fromisoformat(client.get(f"/orders/{order_id}").json()["created_at"]).date()
    before = (created - timedelta(days=1)).isoformat()
    after = (created + timedelta(days=1)).isoformat()
    same = created.isoformat()
    for params in ({"created_from": same}, {"created_to": same},
                   {"created_from": same, "created_to": same}):
        response = client.get("/orders", params=params)
        assert response.status_code == 200
        assert [order["id"] for order in response.json()] == [order_id]
    assert client.get("/orders", params={"created_to": before}).json() == []
    assert client.get("/orders", params={"created_from": after}).json() == []


def test_orders_reject_invalid_date_range(client):
    assert client.get("/orders", params={"created_from": "not-a-date"}).status_code == 422
    assert client.get("/orders", params={
        "created_from": "2026-12-20", "created_to": "2026-12-19"
    }).status_code == 422
