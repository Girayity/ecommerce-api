import test from "node:test";
import assert from "node:assert/strict";
import { setItemQuantity, removeCartItem, checkoutCart } from "./cartApi.js";

test("sets an absolute quantity using PUT", async () => {
  let request;
  const result = await setItemQuantity(3, 7, 2, async (url, options) => {
    request = { url, options };
    return { ok: true, json: async () => ({ id: 3 }) };
  });
  assert.equal(request.url, "/api/carts/3/items/7");
  assert.equal(request.options.method, "PUT");
  assert.deepEqual(JSON.parse(request.options.body), { quantity: 2 });
  assert.equal(result.id, 3);
});

test("removes an item and checks out a cart", async () => {
  const calls = [];
  const fetcher = async (url, options) => {
    calls.push([url, options.method]);
    return { ok: true, status: options.method === "DELETE" ? 204 : 201, json: async () => ({ id: 9 }) };
  };
  await removeCartItem(3, 7, fetcher);
  assert.equal((await checkoutCart(3, fetcher)).id, 9);
  assert.deepEqual(calls, [["/api/carts/3/items/7", "DELETE"], ["/api/carts/3/checkout", "POST"]]);
});

test("exposes API errors", async () => {
  await assert.rejects(
    setItemQuantity(3, 7, 99, async () => ({ ok: false, status: 409, json: async () => ({ detail: "Yetersiz stok" }) })),
    /Yetersiz stok/
  );
});
