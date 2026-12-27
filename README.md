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

Proje klasöründe sanal ortamı oluşturup bağımlılıkları yükle. PostgreSQL bağlantı bilgilerini `.env` dosyasında tanımla.

```powershell
py -3 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
```

Yeni, boş bir veritabanında tabloları oluşturmak için `python -m app.init_db` çalıştır. Önceden `create_all()` ile oluşturulmuş bir veritabanı kullanıyorsan önce aşağıdaki geçiş adımını izle.

```powershell
.\.venv\Scripts\python.exe -m app.init_db
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

Swagger ekranı `http://127.0.0.1:8000/docs` adresindedir. `init_db` Alembic migration'larını `head` sürümüne uygular.

## Alembic geçişi

Mevcut veritabanının yedeğini aldıktan sonra, yalnızca eski `create_all()` şemasını sürümlemeye bağlamak için bir kez çalıştır.

```powershell
.\.venv\Scripts\python.exe -m app.adopt_migrations
.\.venv\Scripts\python.exe -m alembic upgrade head
```

Geçiş aracı tablo yapısı modellerle uyuşmuyorsa sürüm işaretlemez. Böyle bir durumda şemayı inceleyip farkları çözmeden `stamp` çalıştırma.

Model değişikliklerinde yeni migration oluşturup içeriğini incele.

```powershell
.\.venv\Scripts\python.exe -m alembic revision --autogenerate -m "add product field"
.\.venv\Scripts\python.exe -m alembic upgrade head
.\.venv\Scripts\python.exe -m alembic current
```

`0002_product_description` migration'ı `products` tablosuna isteğe bağlı `description` alanı ekler. Eski ürünlerin açıklaması `NULL` kalır. Uygulamak için `python -m alembic upgrade head` çalıştır. API alanı `POST /products` ve `PATCH /products/{product_id}` üzerinden kabul eder.

Migration geri alma işlemleri veri silebilir. `downgrade` öncesinde yedek al ve ilgili migration dosyasını incele.

## Testler

GitHub Actions akışı `.github/workflows/ci.yml` dosyasındadır. Proje GitHub deposunun kökünde bulunuyorsa her push ve pull request sırasında testler çalışır. Akış geçici PostgreSQL servisini başlatır ve E2E testlerini ayrı çalıştırır. Sonuçları GitHub'daki **Actions** sekmesinde görebilirsin.

```powershell
.\.venv\Scripts\python.exe -m pytest -q
```

Testler geçici SQLite veritabanı kullanır ve gerçek PostgreSQL kayıtlarına dokunmaz. PostgreSQL'e özgü kilit davranışını bu testler doğrulamaz.

Gerçek HTTP ve PostgreSQL kullanan E2E senaryosunu çalıştırmak için `.env` içindeki PostgreSQL hesabının veritabanı oluşturma yetkisi olmalı. Test benzersiz adlı geçici bir veritabanı oluşturur ve bitince onu siler.

```powershell
$env:RUN_E2E = "1"
try { .\.venv\Scripts\python.exe -m pytest tests/e2e -q } finally { Remove-Item Env:RUN_E2E }
```

Yeni özelliklerde önce beklenen davranış için başarısız bir test yaz, ardından özelliği uygula ve testleri yeniden çalıştır. Son olarak kodu düzenleyip testleri tekrar çalıştır.

Sepette miktar, `PUT /carts/{cart_id}/items/{product_id}` ile belirlenir. Sepete ekleme stok ayırmaz. Sipariş oluşturma aşamasında stok yeniden kontrol edilmelidir.

## Ürün listeleme

`GET /products` isteği `category_id`, `min_price`, `max_price`, `page` ve `limit` parametrelerini kabul eder. Fiyat sınırları dahildir. Varsayılan sayfa 1, sayfa boyutu 20'dir. `limit` en fazla 100 olabilir. Örnek istek `GET /products?category_id=1&min_price=200&max_price=800&page=2&limit=10` şeklindedir.

`search` ürün adında büyük küçük harf ayrımı olmadan arar. `sort` için `id`, `price_asc`, `price_desc`, `name_asc` ve `name_desc` değerleri kullanılabilir. Örnek istek `GET /products?search=klavye&sort=price_desc` şeklindedir.

## Sipariş oluşturma

`POST /carts/{cart_id}/checkout` sepeti kontrol eder, sipariş oluşturur, stoğu azaltır ve sepeti boşaltır. Bu işlemler tek veritabanı işlemi içinde kaydedilir. Sipariş anındaki ürün adı ve fiyatı ayrıca saklanır.

Siparişleri `GET /orders` ve `GET /orders/{order_id}` ile görüntüleyebilirsin.
