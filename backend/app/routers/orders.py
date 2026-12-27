from datetime import date

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas import CheckoutRequest, OrderRead, OrderStatus, OrderStatusUpdate
from app.services import order_service

router = APIRouter(tags=["orders"])


@router.post("/carts/{cart_id}/checkout", response_model=OrderRead, status_code=201)
def checkout(cart_id: int, data: CheckoutRequest | None = None, db: Session = Depends(get_db)):
    return order_service.checkout(cart_id, db, data.payment_method if data else None)


@router.get("/orders", response_model=list[OrderRead])
def list_orders(
    status: OrderStatus | None = None,
    created_from: date | None = None,
    created_to: date | None = None,
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    return order_service.list_orders(
        db, status=status, page=page, limit=limit,
        created_from=created_from, created_to=created_to,
    )


@router.get("/orders/{order_id}", response_model=OrderRead)
def get_order(order_id: int, db: Session = Depends(get_db)):
    return order_service.get_order(order_id, db)


@router.patch("/orders/{order_id}/status", response_model=OrderRead)
def update_order_status(order_id: int, data: OrderStatusUpdate, db: Session = Depends(get_db)):
    return order_service.update_status(order_id, data.status, db)
