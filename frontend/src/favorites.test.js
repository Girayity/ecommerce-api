import test from "node:test";
import assert from "node:assert/strict";
import { readFavorites, toggleFavorite } from "./favorites.js";

test("favorites are saved per demo profile and can be removed", () => {
  const data = new Map();
  const storage = { getItem: (key) => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
  assert.deepEqual(toggleFavorite(2, "Giray", storage), [2]);
  assert.deepEqual(toggleFavorite(4, "Giray", storage), [4, 2]);
  assert.deepEqual(readFavorites("Deniz", storage), []);
  assert.deepEqual(toggleFavorite(2, "Giray", storage), [4]);
  assert.deepEqual(readFavorites("Giray", storage), [4]);
});

test("invalid storage and product ids are handled", () => {
  const storage = { getItem: () => '[1,1,-2,"3"]', setItem() {} };
  assert.deepEqual(readFavorites("", storage), [1]);
  assert.deepEqual(toggleFavorite(-1, "", storage), [1]);
  const unavailable = { getItem() { throw new Error(); }, setItem() { throw new Error(); } };
  assert.deepEqual(readFavorites("", unavailable), []);
  assert.deepEqual(toggleFavorite(5, "", unavailable), [5]);
});
