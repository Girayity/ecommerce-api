from decimal import Decimal
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query, Response
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Category, Product
from app.schemas import ProductCreate, ProductRead, ProductUpdate

router = APIRouter(tags=["products"])

@router.post("/products", response_model=ProductRead, status_code=201)
def create_product(
    data: ProductCreate,
    db: Session = Depends(get_db)
):
    category = db.get(Category, data.category_id)

    if category is None:
        raise HTTPException(
            status_code=404,
            detail="Kategori bulunamadı"
        )

    product = Product(**data.model_dump())

    db.add(product)
    db.commit()
    db.refresh(product)

    return product

@router.get("/products", response_model=list[ProductRead])
def list_products(
    category_id: int | None = Query(default=None, gt=0),
    search: str | None = Query(default=None, max_length=200),
    sort: Literal["id", "price_asc", "price_desc", "name_asc", "name_desc"] = "id",
    min_price: Decimal | None = Query(default=None, ge=0),
    max_price: Decimal | None = Query(default=None, ge=0),
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    if min_price is not None and max_price is not None and min_price > max_price:
        raise HTTPException(status_code=422, detail="min_price, max_price değerini aşamaz")

    query = select(Product)
    if category_id is not None:
        query = query.where(Product.category_id == category_id)
    if search and search.strip():
        query = query.where(Product.name.icontains(search.strip(), autoescape=True))
    if min_price is not None:
        query = query.where(Product.price >= min_price)
    if max_price is not None:
        query = query.where(Product.price <= max_price)

    ordering = {
        "id": Product.id.asc(),
        "price_asc": Product.price.asc(),
        "price_desc": Product.price.desc(),
        "name_asc": Product.name.asc(),
        "name_desc": Product.name.desc(),
    }
    return db.scalars(
        query.order_by(ordering[sort], Product.id.asc()).offset((page - 1) * limit).limit(limit)
    ).all()

@router.get("/products/{product_id}", response_model=ProductRead)
def get_product(product_id: int, db: Session = Depends(get_db)):
    product = db.get(Product, product_id)

    if product is None:
        raise HTTPException(status_code=404, detail="Ürün bulunamadı")

    return product

@router.patch("/products/{product_id}", response_model=ProductRead)
def update_product(
    product_id: int,
    data: ProductUpdate,
    db: Session = Depends(get_db)
):
    product = db.get(Product, product_id)
    if product is None:
        raise HTTPException(status_code=404, detail="Ürün bulunamadı")

    changes = data.model_dump(exclude_unset=True)
    if any(value is None for key, value in changes.items() if key != "description"):
        raise HTTPException(status_code=422, detail="Ürün alanları null olamaz")

    if "category_id" in changes and db.get(Category, changes["category_id"]) is None:
        raise HTTPException(status_code=404, detail="Kategori bulunamadı")

    for key, value in changes.items():
        setattr(product, key, value)

    db.commit()
    db.refresh(product)
    return product

@router.delete("/products/{product_id}", status_code=204)
def delete_product(product_id: int, db: Session = Depends(get_db)):
    product = db.get(Product, product_id)
    if product is None:
        raise HTTPException(status_code=404, detail="Ürün bulunamadı")

    db.delete(product)
    db.commit()
    return Response(status_code=204)
