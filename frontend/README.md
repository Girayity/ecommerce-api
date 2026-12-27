# Mercek Store

React ve Vite mağaza arayüzü. Katalog, sepet, demo ödeme ve sipariş
onayı FastAPI ile çalışır.

## Görünümler

- `/` mağaza kataloğu, sepet ve ödeme adımlarını içerir.
- `/admin` sipariş listesi ve raporları gösterir.

Yönetim görünümü ayrı bir sayfadır. Bu demo sürümde kullanıcı hesabı ve
erişim denetimi bulunmaz. Ödeme seçenekleri örnek amaçlıdır, para tahsil edilmez
ve kart bilgisi toplanmaz.

## Yerel geliştirme

Proje kökünden backend'i başlattıktan sonra frontend klasöründe

```powershell
npm.cmd ci
npm.cmd run dev
```

Arayüz `http://localhost:5173` adresindedir. Vite, `/api` isteklerini
varsayılan olarak `http://127.0.0.1:8000` adresine yönlendirir.
Compose içinde hedef `API_PROXY_TARGET` ile belirlenir.

## Testler

```powershell
npm.cmd test
npm.cmd run build
```

Playwright için Docker Desktop çalışıyor olmalı. İlk kurulumda Chromium'u indir.

```powershell
npx.cmd playwright install chromium
npm.cmd run test:e2e
```

E2E komutu ayrı ve geçici bir Compose projesi oluşturur. Sonunda yalnızca
bu projeye ait container, volume ve yerel imajları kaldırır. Varsayılan test
portları 15173 ve 18000'dir. Gerekirse `E2E_WEB_PORT` ve `E2E_API_PORT`
ortam değişkenleriyle değiştirebilirsin.

Testler katalogdan demo ödemeye ve sipariş onayına kadar olan akışı,
sepetten ürün kaldırmayı ve mağaza ile yönetim menülerini doğrular.
Başarısız testlerin izleri `test-results/` altında tutulur.

## Dosyalar

- `src/App.jsx` mağaza ve yönetim görünümlerini bağlar.
- `src/StoreHero.jsx` ve `src/ProductArt.jsx` mağaza çizimlerini içerir.
- `src/useCart.js`, `src/cartApi.js` ve `src/CartPanel.jsx` sepeti yönetir.
- `src/CheckoutPanel.jsx` ve `src/OrderConfirmation.jsx` ödeme ve onayı gösterir.
- `src/OrdersPanel.jsx` ve `src/ReportsPanel.jsx` yönetim ekranlarını içerir.
- `src/styles.css` mobil ve masaüstü görünümünü tanımlar.
