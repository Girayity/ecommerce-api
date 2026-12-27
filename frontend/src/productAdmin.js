import { apiRequest } from "./cartApi.js";

export function productFormData(form) {
  const name = (form.name || "").trim();
  const description = (form.description || "").trim();
  const price = String(form.price ?? "").trim().replace(",", ".");
  const stock = Number(form.stock);
  const category = Number(form.category_id);
  if (!name || name.length > 200 || description.length > 500) throw new Error("Ürün adı veya açıklama geçersiz.");
  if (!/^\d{1,10}(\.\d{1,2})?$/.test(price) || Number(price) <= 0) throw new Error("Geçerli bir fiyat gir.");
  if (String(form.stock ?? "").trim() === "" || !Number.isSafeInteger(stock) || stock < 0 || stock > 2147483647) {
    throw new Error("Stok sıfır veya pozitif bir tam sayı olmalı.");
  }
  if (!Number.isSafeInteger(category) || category < 1) throw new Error("Bir kategori seç.");
  return { name, description, price, stock, category_id: category };
}

export function saveProduct(data, id, fetcher = fetch) {
  return apiRequest(id ? "/api/products/" + id : "/api/products", {
    method: id ? "PATCH" : "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  }, fetcher);
}
