from fastapi import APIRouter, Depends, Response
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas import CartItemSet, CartRead
from app.services import cart_service

router = APIRouter(tags=["carts"])


@router.post("/carts", response_model=CartRead, status_code=201)
def create_cart(db: Session = Depends(get_db)):
    return cart_service.create_cart(db)


@router.get("/carts/{cart_id}", response_model=CartRead)
def get_cart(cart_id: int, db: Session = Depends(get_db)):
    return cart_service.get_cart(cart_id, db)


@router.put("/carts/{cart_id}/items/{product_id}", response_model=CartRead)
def set_cart_item(cart_id: int, product_id: int, data: CartItemSet, db: Session = Depends(get_db)):
    return cart_service.set_cart_item(cart_id, product_id, data, db)


@router.delete("/carts/{cart_id}/items/{product_id}", status_code=204)
def delete_cart_item(cart_id: int, product_id: int, db: Session = Depends(get_db)):
    cart_service.delete_cart_item(cart_id, product_id, db)
    return Response(status_code=204)
