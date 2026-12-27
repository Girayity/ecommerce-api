import { apiRequest } from "./cartApi.js";

export function getSalesReport({ from = "", to = "" } = {}, fetcher = fetch) {
  const params = new URLSearchParams();
  if (from) params.set("created_from", from);
  if (to) params.set("created_to", to);
  const query = params.toString();
  return apiRequest("/api/reports/sales" + (query ? "?" + query : ""), {}, fetcher);
}

export function getLowStockReport(threshold = 5, fetcher = fetch) {
  return apiRequest("/api/reports/low-stock?" + new URLSearchParams({ threshold: String(threshold) }), {}, fetcher);
}
