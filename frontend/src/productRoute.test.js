import test from "node:test";
import assert from "node:assert/strict";
import { productPath, productIdFromPath } from "./productRoute.js";

test("product detail paths accept positive integer ids", () => {
  assert.equal(productPath(12), "/urun/12");
  assert.equal(productIdFromPath("/urun/12"), 12);
  assert.equal(productIdFromPath("/urun/12/"), 12);
  for (const path of ["/", "/urun/0", "/urun/abc", "/urun/1/extra"]) {
    assert.equal(productIdFromPath(path), null);
  }
});
