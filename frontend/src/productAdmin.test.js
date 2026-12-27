import test from "node:test";
import assert from "node:assert/strict";
import { productFormData, saveProduct } from "./productAdmin.js";

test("product form validates and converts numeric fields", () => {
  assert.deepEqual(productFormData({ name: " Klavye ", description: " Test ", price: "125.50", stock: "0", category_id: "2" }),
    { name: "Klavye", description: "Test", price: "125.50", stock: 0, category_id: 2 });
  assert.throws(() => productFormData({ name: "", price: "1", stock: "0", category_id: "2" }));
  assert.throws(() => productFormData({ name: "A", price: "0", stock: "-1", category_id: "2" }));
  assert.throws(() => productFormData({ name: "A", price: "2", stock: "1.5", category_id: "2" }));
});

test("product saves use POST for create and PATCH for updates", async () => {
  const calls = [];
  const fetcher = async (url, options) => {
    calls.push([url, options.method, JSON.parse(options.body)]);
    return { ok: true, json: async () => ({ id: 7 }) };
  };
  const data = { name: "Mouse", price: "10", stock: 2, category_id: 1, description: "" };
  await saveProduct(data, null, fetcher);
  await saveProduct(data, 7, fetcher);
  assert.deepEqual(calls.map(([url, method]) => [url, method]), [["/api/products", "POST"], ["/api/products/7", "PATCH"]]);
});
