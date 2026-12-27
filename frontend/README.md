# Mercek Store

React ve Vite ile hazırlanmış ürün kataloğu. Ürünleri ve kategorileri
`ecommerce-api` FastAPI uygulamasından alır.

## Windows üzerinde çalıştırma

Önce PostgreSQL'i ve API'yi hazırla. İlk terminalde `ecommerce-api`
klasöründen çalıştır.

```powershell
.\.venv\Scripts\python.exe -m alembic upgrade head
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

İkinci terminalde `ecommerce-web` klasöründen çalıştır.

```powershell
npm.cmd install
npm.cmd run dev
```

Terminalde gösterilen adresi aç. Varsayılan adres `http://localhost:5173`.
API'nin `http://127.0.0.1:8000` üzerinde çalışması beklenir. Vite geliştirme
sunucusu `/api` isteklerini bu adrese yönlendirir.

## Dosyalar

- `src/App.jsx` katalog ekranını ve API isteklerini içerir.
- `src/productQuery.js` filtrelerden URL parametreleri oluşturur.
- `src/styles.css` ekranın görünümünü ve mobil düzenini tanımlar.
- `vite.config.js` geliştirme sunucusunun yönlendirmesini ayarlar.

## Test ve derleme

```powershell
npm.cmd test
npm.cmd run build
```

Tarayıcı E2E testleri için Docker Desktop çalışıyor olmalı. İlk kurulumda
Chromium'u indir, ardından testi çalıştır.

```powershell
npx.cmd playwright install chromium
npm.cmd run test:e2e
```

Test komutu ayrı ve geçici bir Compose projesi oluşturur. Test sonunda
yalnızca bu projeye ait container, volume ve yerel imajları kaldırır.
Varsayılan test portları 15173 ve 18000'dir. Gerekirse `E2E_WEB_PORT` ve
`E2E_API_PORT` ortam değişkenleriyle değiştirebilirsin.

Testler katalogdan sepete, sipariş oluşturmaya ve sipariş detayına kadar
olan akışı ve sepetten ürün kaldırmayı doğrular. Başarısız testlerin
izleri `test-results/` altında tutulur.

Katalog, arama, kategori filtresi, sıralama ve sayfalama bulunuyor.
Ürün görselleri için temsili simgeler kullanılıyor.

Ürünleri sepete ekleyebilir, miktarları değiştirebilir ve sipariş
oluşturabilirsin. Sepet numarası tarayıcıda saklanır. Sepet işlemleri
FastAPI'ye gönderilir ve stok sınırı sunucuda kontrol edilir.

`src/cartApi.js` sepet isteklerini, `src/useCart.js` sepet durumunu,
`src/CartPanel.jsx` sepet ekranını yönetir.

Siparişler ekranında tüm siparişler listelenir. Duruma göre filtreleme,
sayfalama ve sipariş kalemlerinin detayları bulunur. Sipariş oluşturduktan
sonra onay mesajından detay ekranına geçebilirsin.

`src/orderApi.js` sipariş isteklerini ve durum adlarını,
`src/OrdersPanel.jsx` liste ve detay görünümünü yönetir.

Raporlar ekranı teslim edilen siparişlerin satış toplamını ve sayısını
gösterir. Tarih aralığı siparişin oluşturulma gününe göre UTC bazında
uygulanır. Düşük stok listesinde eşik değiştirilebilir.

`src/reportApi.js` rapor isteklerini, `src/ReportsPanel.jsx` ekranı yönetir.
