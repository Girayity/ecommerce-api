from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Category, Product
from app.schemas import CategoryCreate, CategoryRead, CategoryUpdate

router = APIRouter(tags=["categories"])

@router.post("/categories", response_model=CategoryRead, status_code=201)
def create_category(
    data: CategoryCreate,
    db: Session = Depends(get_db)
):
    category = Category(**data.model_dump())

    db.add(category)
    db.commit()
    db.refresh(category)

    return category

@router.get("/categories", response_model=list[CategoryRead])
def list_categories(db: Session = Depends(get_db)):
    return db.scalars(select(Category)).all()

@router.get("/categories/{category_id}", response_model=CategoryRead)
def get_category(category_id: int, db: Session = Depends(get_db)):
    category = db.get(Category, category_id)

    if category is None:
        raise HTTPException(
            status_code=404,
            detail="Kategori bulunamadı"
        )

    return category

@router.patch("/categories/{category_id}", response_model=CategoryRead)
def update_category(
    category_id: int,
    data: CategoryUpdate,
    db: Session = Depends(get_db)
):
    category = db.get(Category, category_id)

    if category is None:
        raise HTTPException(
            status_code=404,
            detail="Kategori bulunamadı"
        )

    category.name = data.name

    db.commit()
    db.refresh(category)

    return category

@router.delete("/categories/{category_id}", status_code=204)
def delete_category(
    category_id: int,
    db: Session = Depends(get_db)
):
    category = db.get(Category, category_id)

    if category is None:
        raise HTTPException(
            status_code=404,
            detail="Kategori bulunamadı"
        )

    product = db.scalars(
        select(Product).where(Product.category_id == category_id)
    ).first()

    if product is not None:
        raise HTTPException(
            status_code=409,
            detail="Kategoriye bağlı ürünler var"
        )

    try:
        db.delete(category)
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Kategoriye bağlı kayıtlar nedeniyle silinemedi"
        )

    return Response(status_code=204)
