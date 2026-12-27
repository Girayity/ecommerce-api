import test from "node:test";
import assert from "node:assert/strict";
import { listOrders, getOrder, statusLabel } from "./orderApi.js";

test("lists orders with pagination and optional status", async () => {
  let url;
  const orders = await listOrders({ page: 2, limit: 10, status: "delivered" }, async (path) => {
    url = path;
    return { ok: true, json: async () => [{ id: 4 }] };
  });
  const parsed = new URL(url, "http://localhost");
  assert.equal(parsed.pathname, "/api/orders");
  assert.equal(parsed.searchParams.get("page"), "2");
  assert.equal(parsed.searchParams.get("status"), "delivered");
  assert.deepEqual(orders, [{ id: 4 }]);
});

test("loads order details and translates statuses", async () => {
  const order = await getOrder(4, async (url) => {
    assert.equal(url, "/api/orders/4");
    return { ok: true, json: async () => ({ id: 4 }) };
  });
  assert.equal(order.id, 4);
  assert.equal(statusLabel("delivered"), "Teslim edildi");
  assert.equal(statusLabel("unknown"), "Bilinmiyor");
});
