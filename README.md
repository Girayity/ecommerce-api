# E-Ticaret Platformu

FastAPI, PostgreSQL ve React ile geliştirilen e-ticaret uygulaması.
Ürün kataloğu, sepet, sipariş yönetimi ve raporlama içerir.

## Proje yapısı

```text
backend/    Python, FastAPI, SQLAlchemy ve Alembic
frontend/   React ve Vite
.github/    GitHub Actions test akışı
```

## Docker Compose ile çalıştırma

Docker ve Compose çalışır durumda olmalı. Proje kökünde

```powershell
docker compose up --build
```

Arayüz [http://localhost:5173](http://localhost:5173), Swagger
[http://localhost:8000/docs](http://localhost:8000/docs) adresindedir.
Yönetim görünümü [http://localhost:5173/admin](http://localhost:5173/admin)
adresindedir. Yönetim görünümü bu demo sürümde erişim denetimi içermez.
Ödeme adımı seçilen yöntemi siparişe kaydeder. Gerçek para tahsil edilmez
ve kart bilgisi toplanmaz.
Compose ayrı bir PostgreSQL veritabanı oluşturur ve backend başlarken
migration'ları uygular. Yerel `backend/.env` dosyası Docker imajına alınmaz.
Veriler `postgres_data` adlı volume içinde tutulur.

Yerel geliştirme sunucuları aynı portları kullanıyorsa önce onları durdur
veya farklı portlar seç

```powershell
$env:API_PORT = "8001"
$env:WEB_PORT = "5174"
docker compose up --build
```

Bu durumda arayüz `http://localhost:5174` adresindedir.
Servisleri durdurmak için `Ctrl+C`, ardından `docker compose down` kullan.
Normal `down` işlemi veritabanı volume'unu korur. Compose içindeki
veritabanı bilgileri yerel geliştirme içindir.

Boş kataloğa örnek ürünler eklemek için

```powershell
docker compose exec backend python -m app.seed_demo
```

Komut mevcut örnek ürünleri değiştirmez ve tekrar çalıştırıldığında
aynı kayıtları yeniden eklemez.

## Windows üzerinde çalıştırma

Python, Node.js ve PostgreSQL kurulu olmalı. Proje kökünde PowerShell aç.

```powershell
py -3 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend\requirements-dev.txt
Copy-Item backend\.env.example backend\.env
```

`backend/.env` içindeki PostgreSQL bilgilerini kendi ortamına göre düzenle.
Veritabanını PostgreSQL'de önceden oluştur. Mevcut verilerin varsa migration
uygulamadan önce yedek al ve `backend/README.md` içindeki geçiş bölümünü incele.

İlk terminalde proje kökünden

```powershell
Set-Location backend
..\.venv\Scripts\python.exe -m alembic upgrade head
..\.venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

İkinci terminalde proje kökünden

```powershell
Set-Location frontend
npm.cmd ci
npm.cmd run dev
```

Arayüz [http://localhost:5173](http://localhost:5173) adresinde, Swagger
[http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs) adresindedir.
Vite geliştirme sunucusu `/api` isteklerini FastAPI'ye yönlendirir.

## Testler

Backend klasöründe

```powershell
..\.venv\Scripts\python.exe -m pytest -q
```

Frontend klasöründe

```powershell
npm.cmd test
npm.cmd run build
```

GitHub Actions her push ve pull request için backend testlerini, PostgreSQL E2E
testlerini ve frontend testleriyle derlemeyi çalıştırır.

Playwright tarayıcı testleri de ayrı bir Compose ortamında çalışır.
Kurulum ve çalıştırma adımları `frontend/README.md` içindedir.

Backend ayrıntıları ve migration açıklamaları `backend/README.md` içinde,
arayüz ayrıntıları `frontend/README.md` içindedir.
