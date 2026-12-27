import test from "node:test";
import assert from "node:assert/strict";
import { getSalesReport, getLowStockReport } from "./reportApi.js";

test("requests sales for the selected dates", async () => {
  const result = await getSalesReport({ from: "2026-12-01", to: "2026-12-31" }, async (url) => {
    const parsed = new URL(url, "http://localhost");
    assert.equal(parsed.pathname, "/api/reports/sales");
    assert.equal(parsed.searchParams.get("created_from"), "2026-12-01");
    assert.equal(parsed.searchParams.get("created_to"), "2026-12-31");
    return { ok: true, json: async () => ({ order_count: 2 }) };
  });
  assert.equal(result.order_count, 2);
});

test("requests low stock with a zero threshold", async () => {
  await getLowStockReport(0, async (url) => {
    assert.equal(url, "/api/reports/low-stock?threshold=0");
    return { ok: true, json: async () => [] };
  });
});
