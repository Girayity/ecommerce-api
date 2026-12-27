export async function apiRequest(url, options = {}, fetcher = fetch) {
  const response = await fetcher(url, options);
  if (!response.ok) {
    let detail;
    try { detail = (await response.json()).detail; } catch { /* Response may be empty. */ }
    const error = new Error(typeof detail === "string" ? detail : "İstek başarısız oldu.");
    error.status = response.status;
    throw error;
  }
  return response.status === 204 ? null : response.json();
}

export function createCart(fetcher = fetch) {
  return apiRequest("/api/carts", { method: "POST" }, fetcher);
}

export function getCart(id, fetcher = fetch) {
  return apiRequest("/api/carts/" + id, {}, fetcher);
}

export function setItemQuantity(cartId, productId, quantity, fetcher = fetch) {
  return apiRequest(`/api/carts/${cartId}/items/${productId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ quantity }),
  }, fetcher);
}

export function removeCartItem(cartId, productId, fetcher = fetch) {
  return apiRequest(`/api/carts/${cartId}/items/${productId}`, { method: "DELETE" }, fetcher);
}

export function checkoutCart(cartId, fetcher = fetch, paymentMethod = null) {
  const options = paymentMethod ? {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ payment_method: paymentMethod }),
  } : { method: "POST" };
  return apiRequest(`/api/carts/${cartId}/checkout`, options, fetcher);
}
