from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas import OrderRead
from app.services import order_service

router = APIRouter(tags=["orders"])


@router.post("/carts/{cart_id}/checkout", response_model=OrderRead, status_code=201)
def checkout(cart_id: int, db: Session = Depends(get_db)):
    return order_service.checkout(cart_id, db)


@router.get("/orders", response_model=list[OrderRead])
def list_orders(db: Session = Depends(get_db)):
    return order_service.list_orders(db)


@router.get("/orders/{order_id}", response_model=OrderRead)
def get_order(order_id: int, db: Session = Depends(get_db)):
    return order_service.get_order(order_id, db)
