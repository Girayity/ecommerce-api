def test_support_conversation_round_trip(client):
    created = client.post("/support/threads", json={"name": "Giray"})
    assert created.status_code == 201
    thread_id = created.json()["id"]
    assert created.json()["messages"] == []

    customer = client.post(f"/support/threads/{thread_id}/messages", json={"body": "Siparişim nerede?"})
    assert customer.status_code == 201
    assert customer.json()["messages"][0]["sender"] == "customer"
    reply = client.post(f"/support/threads/{thread_id}/replies", json={"body": "Hazırlanıyor."})
    assert reply.status_code == 201
    assert [message["sender"] for message in reply.json()["messages"]] == ["customer", "agent"]
    assert client.get(f"/support/threads/{thread_id}").json()["messages"][1]["body"] == "Hazırlanıyor."
    assert client.get("/support/threads").json()[0]["id"] == thread_id


def test_support_rejects_empty_messages_and_missing_threads(client):
    thread_id = client.post("/support/threads", json={"name": "Misafir"}).json()["id"]
    assert client.post(f"/support/threads/{thread_id}/messages", json={"body": "  "}).status_code == 422
    assert client.get("/support/threads/999").status_code == 404
    assert client.post("/support/threads/999/replies", json={"body": "Merhaba"}).status_code == 404
