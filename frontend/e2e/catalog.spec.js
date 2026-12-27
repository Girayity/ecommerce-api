import { randomUUID } from "node:crypto";
import { test, expect } from "@playwright/test";

async function createProduct(request) {
  const suffix = randomUUID().slice(0, 8);
  const category = await request.post("/api/categories", { data: { name: "E2E kategori " + suffix } });
  expect(category.ok()).toBeTruthy();
  const product = await request.post("/api/products", {
    data: {
      name: "E2E Klavye " + suffix,
      price: "100.00",
      stock: 5,
      category_id: (await category.json()).id,
    },
  });
  expect(product.ok()).toBeTruthy();
  return product.json();
}

test("catalog to cart, checkout and order details", async ({ page, request }) => {
  const product = await createProduct(request);
  await page.goto("/");
  await page.getByRole("textbox", { name: "Ürün ara" }).fill(product.name);
  const card = page.getByRole("article").filter({ hasText: product.name });
  await expect(card).toBeVisible();
  await card.getByRole("button", { name: "Sepete ekle" }).click();
  await page.getByRole("button", { name: "Sepetim (1)" }).click();
  await expect(page.getByRole("heading", { name: product.name })).toBeVisible();
  await page.getByRole("button", { name: "Miktarı artır" }).click();
  await expect(page.locator(".quantity-controls span")).toHaveText("2");
  await page.getByRole("button", { name: "Sipariş oluştur" }).click();
  await expect(page.getByRole("status")).toContainText("Sipariş oluşturuldu");
  await page.getByRole("button", { name: "Siparişi gör" }).click();
  await expect(page.getByRole("heading", { name: /Sipariş #\d+ detayı/ })).toBeVisible();
  await expect(page.locator(".order-detail")).toContainText(product.name + " · 2 adet");
  const updated = await request.get("/api/products/" + product.id);
  expect((await updated.json()).stock).toBe(3);
});

test("removing an item leaves the cart empty", async ({ page, request }) => {
  const product = await createProduct(request);
  await page.goto("/");
  await page.getByRole("textbox", { name: "Ürün ara" }).fill(product.name);
  await page.getByRole("article").filter({ hasText: product.name })
    .getByRole("button", { name: "Sepete ekle" }).click();
  await page.getByRole("button", { name: "Sepetim (1)" }).click();
  await page.getByRole("button", { name: "Kaldır" }).click();
  await expect(page.getByRole("heading", { name: "Sepetin boş" })).toBeVisible();
});
