import { apiRequest } from "./cartApi.js";

const labels = {
  pending: "Bekliyor",
  processing: "Hazırlanıyor",
  shipped: "Kargoda",
  delivered: "Teslim edildi",
  cancelled: "İptal edildi",
};

export function statusLabel(status) {
  return labels[status] || "Bilinmiyor";
}

export function listOrders({ page = 1, limit = 10, status = "" } = {}, fetcher = fetch) {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (status) params.set("status", status);
  return apiRequest("/api/orders?" + params.toString(), {}, fetcher);
}

export function getOrder(id, fetcher = fetch) {
  return apiRequest("/api/orders/" + id, {}, fetcher);
}
