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

test("catalog to cart, checkout and order details", async ({ page, request, context }) => {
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
  await page.getByRole("button", { name: "Ödemeye geç" }).click();
  await expect(page.getByRole("heading", { name: "Ödeme adımı" })).toBeVisible();
  await page.getByRole("radio", { name: /Kapıda ödeme/ }).check();
  await page.getByRole("button", { name: "Siparişi onayla" }).click();
  await expect(page.getByRole("heading", { name: "Siparişin oluşturuldu." })).toBeVisible();
  await expect(page.getByRole("heading", { name: /Sipariş #\d+ detayı/ })).toBeVisible();
  await expect(page.locator(".checkout-card")).toContainText(product.name + " · 2 adet");
  await expect(page.locator(".checkout-card")).toContainText("Kapıda ödeme");
  await page.getByRole("button", { name: "Siparişlerim" }).click();
  await expect(page.getByRole("heading", { name: "Siparişlerim" })).toBeVisible();
  await expect(page.locator(".customer-order-list")).toContainText(product.name + " · 2 adet");
  const orderTitle = await page.locator(".customer-order-list h2").first().innerText();
  const admin = await context.newPage();
  await admin.goto("/admin");
  await admin.getByRole("button", { name: "Siparişler" }).click();
  await admin.getByRole("article").filter({ has: admin.getByRole("heading", { name: orderTitle, exact: true }) })
    .getByRole("button", { name: "Detay" }).click();
  await admin.getByRole("button", { name: "Hazırlanıyor olarak güncelle" }).click();
  await expect(admin.getByRole("button", { name: "Kargoda olarak güncelle" })).toBeVisible();
  await page.getByRole("button", { name: "Durumları yenile" }).click();
  await expect(page.locator(".tracking-steps [aria-current='step']")).toContainText("Hazırlanıyor");
  await admin.close();
  await page.reload();
  await page.getByRole("button", { name: "Siparişlerim" }).click();
  await expect(page.locator(".customer-order-list")).toContainText(product.name + " · 2 adet");
  await page.getByRole("button", { name: "Hesabım" }).click();
  await page.getByRole("textbox", { name: "İsim" }).fill("Giray");
  await expect(page.getByRole("checkbox", { name: /Önceki tarayıcı/ })).toBeChecked();
  await page.getByRole("button", { name: "Devam et" }).click();
  await page.getByRole("button", { name: "Siparişlerimi görüntüle" }).click();
  await expect(page.locator(".customer-order-list")).toContainText(product.name + " · 2 adet");
  const updated = await request.get("/api/products/" + product.id);
  expect((await updated.json()).stock).toBe(3);
});

test("storefront and management have separate navigation", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("navigation", { name: "Mağaza menüsü" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Raporlar" })).toHaveCount(0);
  await page.goto("/admin");
  await expect(page.getByRole("navigation", { name: "Yönetim menüsü" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Raporlar" })).toBeVisible();
});

test("management creates a product and updates its stock", async ({ page, request }) => {
  const category = await request.post("/api/categories", { data: { name: "Yönetim kategori " + randomUUID().slice(0, 8) } });
  const categoryId = (await category.json()).id;
  const name = "Yönetim ürünü " + randomUUID().slice(0, 8);
  await page.goto("/admin");
  await page.getByRole("button", { name: "Ürünler", exact: true }).click();
  await page.getByRole("button", { name: "Yeni ürün ekle" }).click();
  await page.getByRole("textbox", { name: "Ürün adı" }).fill(name);
  await page.getByRole("textbox", { name: "Açıklama" }).fill("Demo açıklama");
  await page.getByRole("textbox", { name: "Fiyat (₺)" }).fill("250.50");
  await page.getByRole("spinbutton", { name: "Stok" }).fill("12");
  await page.getByRole("combobox", { name: "Kategori", exact: true }).selectOption(String(categoryId));
  await page.getByRole("button", { name: "Ürünü kaydet" }).click();
  await expect(page.getByText("Ürün kaydedildi.")).toBeVisible();
  const row = page.getByRole("article").filter({ hasText: name });
  await expect(row).toContainText("Stok 12");
  await row.getByRole("button", { name: "Düzenle" }).click();
  await page.getByRole("spinbutton", { name: "Stok" }).fill("4");
  await page.getByRole("button", { name: "Ürünü kaydet" }).click();
  await expect(row).toContainText("Stok 4");
});

test("footer links open information pages and return to the store", async ({ page }) => {
  await page.goto("/");
  const footer = page.getByRole("navigation", { name: "Alt bilgi bağlantıları" });
  await expect(footer).toBeVisible();
  await footer.getByRole("link", { name: "Teslimat bilgileri" }).click();
  await expect(page.getByRole("heading", { name: "Teslimat bilgileri" })).toBeVisible();
  await page.getByRole("navigation", { name: "Bilgi sayfaları" }).getByRole("link", { name: "İade süreci" }).click();
  await expect(page.getByRole("heading", { name: "İade süreci" })).toBeVisible();
  await page.getByRole("link", { name: "Mağazaya dön" }).click();
  await expect(page.getByRole("heading", { name: "Kataloğu keşfet" })).toBeVisible();
});

test("favorites persist and can be removed", async ({ page, request }) => {
  const product = await createProduct(request);
  await page.goto("/");
  await page.getByRole("textbox", { name: "Ürün ara" }).fill(product.name);
  await page.getByRole("button", { name: product.name + " favorilere ekle" }).click();
  await page.getByRole("button", { name: "Favorilerim (1)" }).click();
  await expect(page.getByRole("heading", { name: product.name })).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Favorilerim (1)" }).click();
  await page.getByRole("button", { name: product.name + " favorilerden çıkar" }).click();
  await expect(page.getByRole("heading", { name: "Henüz favorin yok" })).toBeVisible();
});

test("product detail has a shareable address and supports cart and favorites", async ({ page, request }) => {
  const product = await createProduct(request);
  await page.goto("/");
  await page.getByRole("textbox", { name: "Ürün ara" }).fill(product.name);
  await page.getByRole("link", { name: product.name, exact: true }).click();
  await expect(page).toHaveURL(new RegExp("/urun/" + product.id + "$"));
  await expect(page.getByRole("heading", { name: product.name, level: 1 })).toBeVisible();
  await expect(page.getByText("Stokta 5 adet")).toBeVisible();
  await page.getByRole("button", { name: "Favoriye ekle" }).click();
  await expect(page.getByRole("button", { name: "Favoriden çıkar" })).toBeVisible();
  await page.getByRole("button", { name: "Sepete ekle" }).click();
  await expect(page.getByRole("button", { name: "Sepetim (1)" })).toBeVisible();
  await page.getByRole("button", { name: "Kataloğa dön" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { name: "Kataloğu keşfet" })).toBeVisible();
});

test("customer and support desk exchange messages", async ({ page, context }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Canlı destek" }).click();
  const message = "Destek sorusu " + randomUUID().slice(0, 8);
  await page.getByRole("textbox", { name: "Mesajın" }).fill(message);
  await page.getByRole("button", { name: "Gönder" }).click();
  await expect(page.getByText(message, { exact: true })).toBeVisible();
  const admin = await context.newPage();
  await admin.goto("/admin");
  await admin.getByRole("button", { name: "Destek", exact: true }).click();
  await admin.getByRole("button", { name: new RegExp(message) }).click();
  await admin.getByRole("textbox", { name: "Destek yanıtı" }).fill("Siparişini kontrol ediyoruz.");
  await admin.getByRole("button", { name: "Yanıtla" }).click();
  await expect(page.getByText("Siparişini kontrol ediyoruz.", { exact: true })).toBeVisible({ timeout: 10000 });
  await admin.close();
});

test("demo profile persists and opens its order history", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Hesabım" }).click();
  await expect(page.getByRole("button", { name: "Devam et" })).toBeDisabled();
  await page.getByRole("textbox", { name: "İsim" }).fill("Giray");
  await page.getByRole("button", { name: "Devam et" }).click();
  await expect(page.getByRole("heading", { name: "Merhaba, Giray" })).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Hesabım" }).click();
  await expect(page.getByRole("heading", { name: "Merhaba, Giray" })).toBeVisible();
  await page.getByRole("button", { name: "Siparişlerimi görüntüle" }).click();
  await expect(page.getByRole("heading", { name: "Siparişlerim" })).toBeVisible();
  await page.getByRole("button", { name: "Hesabım" }).click();
  await page.getByRole("button", { name: "Profilden çık" }).click();
  await expect(page.getByRole("heading", { name: "Demo profiline gir" })).toBeVisible();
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
