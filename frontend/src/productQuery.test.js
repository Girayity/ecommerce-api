import test from "node:test";
import assert from "node:assert/strict";
import { productQuery } from "./productQuery.js";

test("builds product query with selected filters", () => {
  const query = new URLSearchParams(productQuery({ search: " klavye ", category: "2", sort: "price_asc", page: 2 }));
  assert.equal(query.get("search"), "klavye");
  assert.equal(query.get("category_id"), "2");
  assert.equal(query.get("sort"), "price_asc");
  assert.equal(query.get("page"), "2");
});

test("omits empty filters", () => {
  const query = new URLSearchParams(productQuery({ search: " ", category: "", sort: "id", page: 1 }));
  assert.equal(query.has("search"), false);
  assert.equal(query.has("category_id"), false);
});
