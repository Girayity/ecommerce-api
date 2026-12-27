# E-Ticaret API

FastAPI, SQLAlchemy ve PostgreSQL ile ürün, kategori ve sepet yönetimi.

## Proje yapısı

- `app/main.py` FastAPI uygulamasını oluşturur ve router'ları bağlar.
- `app/routers/` kategori, ürün, sepet ve sipariş HTTP endpoint'lerini içerir.
- `app/services/cart_service.py` sepet işlemlerini yönetir.
- `app/services/order_service.py` sipariş oluşturma ve stok işlemlerini yönetir.
- `app/models.py` veritabanı modellerini, `app/schemas.py` API veri biçimlerini tanımlar.
- `app/database.py` veritabanı bağlantısını ve oturumları yönetir.

## Çalıştırma (Windows)

Kök README içindeki kurulumu tamamla. Aşağıdaki komutları `backend` klasöründe çalıştır. PostgreSQL bağlantı bilgileri `backend/.env` içindedir.

```powershell
..\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
```

Yeni, boş bir veritabanında tabloları oluşturmak için `python -m app.init_db` çalıştır. Önceden `create_all()` ile oluşturulmuş bir veritabanı kullanıyorsan önce aşağıdaki geçiş adımını izle.

```powershell
..\.venv\Scripts\python.exe -m app.init_db
..\.venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

Swagger ekranı `http://127.0.0.1:8000/docs` adresindedir. `init_db` Alembic migration'larını `head` sürümüne uygular.

## Alembic geçişi

Mevcut veritabanının yedeğini aldıktan sonra, yalnızca eski `create_all()` şemasını sürümlemeye bağlamak için bir kez çalıştır.

```powershell
..\.venv\Scripts\python.exe -m app.adopt_migrations
..\.venv\Scripts\python.exe -m alembic upgrade head
```

Geçiş aracı tablo yapısı modellerle uyuşmuyorsa sürüm işaretlemez. Böyle bir durumda şemayı inceleyip farkları çözmeden `stamp` çalıştırma.

Model değişikliklerinde yeni migration oluşturup içeriğini incele.

```powershell
..\.venv\Scripts\python.exe -m alembic revision --autogenerate -m "add product field"
..\.venv\Scripts\python.exe -m alembic upgrade head
..\.venv\Scripts\python.exe -m alembic current
```

`0002_product_description` migration'ı `products` tablosuna isteğe bağlı `description` alanı ekler. Eski ürünlerin açıklaması `NULL` kalır. Uygulamak için `python -m alembic upgrade head` çalıştır. API alanı `POST /products` ve `PATCH /products/{product_id}` üzerinden kabul eder.

Migration geri alma işlemleri veri silebilir. `downgrade` öncesinde yedek al ve ilgili migration dosyasını incele.

## Testler

GitHub Actions akışı `.github/workflows/ci.yml` dosyasındadır. Proje GitHub deposunun kökünde bulunuyorsa her push ve pull request sırasında testler çalışır. Akış geçici PostgreSQL servisini başlatır ve E2E testlerini ayrı çalıştırır. Sonuçları GitHub'daki **Actions** sekmesinde görebilirsin.

```powershell
..\.venv\Scripts\python.exe -m pytest -q
```

Testler geçici SQLite veritabanı kullanır ve gerçek PostgreSQL kayıtlarına dokunmaz. PostgreSQL'e özgü kilit davranışını bu testler doğrulamaz.

Gerçek HTTP ve PostgreSQL kullanan E2E senaryosunu çalıştırmak için `.env` içindeki PostgreSQL hesabının veritabanı oluşturma yetkisi olmalı. Test benzersiz adlı geçici bir veritabanı oluşturur ve bitince onu siler.

```powershell
$env:RUN_E2E = "1"
try { ..\.venv\Scripts\python.exe -m pytest tests/e2e -q } finally { Remove-Item Env:RUN_E2E }
```

Yeni özelliklerde önce beklenen davranış için başarısız bir test yaz, ardından özelliği uygula ve testleri yeniden çalıştır. Son olarak kodu düzenleyip testleri tekrar çalıştır.

Sepette miktar, `PUT /carts/{cart_id}/items/{product_id}` ile belirlenir. Sepete ekleme stok ayırmaz. Sipariş oluşturma aşamasında stok yeniden kontrol edilmelidir.

## Ürün listeleme

`GET /products` isteği `category_id`, `min_price`, `max_price`, `page` ve `limit` parametrelerini kabul eder. Fiyat sınırları dahildir. Varsayılan sayfa 1, sayfa boyutu 20'dir. `limit` en fazla 100 olabilir. Örnek istek `GET /products?category_id=1&min_price=200&max_price=800&page=2&limit=10` şeklindedir.

`search` ürün adında büyük küçük harf ayrımı olmadan arar. `sort` için `id`, `price_asc`, `price_desc`, `name_asc` ve `name_desc` değerleri kullanılabilir. Örnek istek `GET /products?search=klavye&sort=price_desc` şeklindedir.

## Sipariş oluşturma

`POST /carts/{cart_id}/checkout` sepeti kontrol eder, sipariş oluşturur, stoğu azaltır ve sepeti boşaltır. Bu işlemler tek veritabanı işlemi içinde kaydedilir. Sipariş anındaki ürün adı ve fiyatı ayrıca saklanır.

Siparişleri `GET /orders` ve `GET /orders/{order_id}` ile görüntüleyebilirsin.

## Sipariş durumu

Yeni siparişler `pending` durumunda başlar. `PATCH /orders/{order_id}/status`
isteğinde örneğin `{"status": "processing"}` gönderilebilir.

İzin verilen akış `pending → processing → shipped → delivered` şeklindedir.
`pending` ve `processing` durumlarından `cancelled` durumuna geçilebilir.
İptalde mevcut ürünlerin stoğu geri eklenir. Geçersiz geçişler 409, bulunamayan
siparişler 404 döndürür. Tanımsız durum değerleri 422 döndürür.

Bu alanı eklemek için `python -m alembic upgrade head` çalıştır.
Migration mevcut siparişleri `pending` olarak işaretler. Gerçek sipariş geçmişi
olan bir veritabanında uygulamadan önce durumları ayrıca değerlendir.

## Sipariş listeleme

`GET /orders` en yeni siparişleri önce getirir. Varsayılan sayfa 1 ve
sayfa boyutu 20'dir. `limit` en fazla 100 olabilir. `status` ile duruma göre
filtreleyebilirsin.

`GET /orders?status=processing&page=1&limit=10` örnek bir istektir.
Geçersiz parametreler 422 döndürür. Son sayfadan sonraki istek boş liste döndürür.

Listeleme siparişleri ve ilgili kalemleri toplu olarak iki sorguda getirir.
Boş sayfada yalnızca sipariş sorgusu çalışır. Bu davranış
`tests/test_order_queries.py` ile sorgu sayısı üzerinden doğrulanır.

`created_from` ve `created_to` ile UTC tarihine göre filtreleyebilirsin.
Her iki gün de aralığa dahildir. Tarihleri `YYYY-MM-DD` biçiminde gönder.
Örneğin `GET /orders?created_from=2026-12-01&created_to=2026-12-31`.
Başlangıç tarihi bitişten sonraysa istek 422 döndürür.

## Satış raporu

`GET /reports/sales` teslim edilmiş siparişlerin sayısını ve toplam tutarını
döndürür. Örnek yanıt `{"order_count": 1, "total_sales": "301.00"}`.
Teslim edilmiş sipariş yoksa her iki değer de sıfırdır. Rapor tüm zamanları
kapsar ve ödeme tahsilatını doğrulamaz.

`GET /reports/sales?created_from=2026-12-01&created_to=2026-12-31`
ile siparişlerin oluşturulma tarihine göre UTC bazında filtreleme yapılabilir.
İki gün de aralığa dahildir. Ters tarih aralığı 422 döndürür.

## Düşük stok raporu

`GET /reports/low-stock?threshold=5` stok miktarı 5 veya daha az olan
ürünleri stok miktarına göre artan sırada getirir. Eşik varsayılan olarak 5'tir
ve negatif olamaz.
