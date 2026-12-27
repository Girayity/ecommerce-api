import test from "node:test";
import assert from "node:assert/strict";
import { copyGuestOrders, readOrderHistory, rememberOrder } from "./orderHistory.js";

function storage(initial = null) {
  let value = initial;
  return { getItem: () => value, setItem: (_, next) => { value = next; } };
}

test("completed orders are stored newest first without duplicates", () => {
  const local = storage();
  rememberOrder(2, local);
  rememberOrder(5, local);
  rememberOrder(2, local);
  assert.deepEqual(readOrderHistory(local), [2, 5]);
});

test("invalid or unavailable storage gives an empty history", () => {
  assert.deepEqual(readOrderHistory(storage("broken")), []);
  assert.deepEqual(readOrderHistory(storage('[2,-1,"3",2]')), [2]);
  const unavailable = { getItem() { throw new Error(); }, setItem() { throw new Error(); } };
  assert.deepEqual(readOrderHistory(unavailable), []);
  assert.doesNotThrow(() => rememberOrder(1, unavailable));
});

test("demo names keep separate histories and can copy guest orders", () => {
  const data = new Map();
  const local = { getItem: (key) => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
  rememberOrder(1, local);
  rememberOrder(2, local, "Giray");
  rememberOrder(3, local, "Deniz");
  copyGuestOrders("Giray", local);
  assert.deepEqual(readOrderHistory(local, "Giray"), [2, 1]);
  assert.deepEqual(readOrderHistory(local, "Deniz"), [3]);
  assert.deepEqual(readOrderHistory(local), [1]);
});
