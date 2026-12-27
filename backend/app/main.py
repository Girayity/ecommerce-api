from fastapi import FastAPI

from app.routers import categories, products, carts, orders, reports, support

app = FastAPI()

app.include_router(categories.router)
app.include_router(products.router)
app.include_router(carts.router)
app.include_router(orders.router)
app.include_router(reports.router)
app.include_router(support.router)


@app.get("/")
def home():
    return {"message": "E-Ticaret API çalışıyor"}
