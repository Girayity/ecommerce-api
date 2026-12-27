# E-Ticaret Platformu

FastAPI, PostgreSQL ve React ile geliştirilen e-ticaret uygulaması.
Ürün kataloğu, sepet, sipariş yönetimi ve raporlama içerir.

## Proje yapısı

```text
backend/    Python, FastAPI, SQLAlchemy ve Alembic
frontend/   React ve Vite
.github/    GitHub Actions test akışı
```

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

Backend ayrıntıları ve migration açıklamaları `backend/README.md` içinde,
arayüz ayrıntıları `frontend/README.md` içindedir.
