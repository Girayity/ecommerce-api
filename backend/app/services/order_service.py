from decimal import Decimal
from datetime import date
from collections import defaultdict

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Cart, CartItem, Product, Order, OrderItem
from app.schemas import OrderItemRead, OrderRead, OrderStatus, PaymentMethod
from app.services.date_ranges import utc_date_bounds

def order_view(order: Order, db: Session, items: list[OrderItem] | None = None) -> OrderRead:
    if items is None:
        items = db.scalars(
            select(OrderItem).where(OrderItem.order_id == order.id).order_by(OrderItem.id)
        ).all()
    return OrderRead(
        id=order.id, total=order.total, created_at=order.created_at, status=order.status,
        payment_method=order.payment_method,
        items=[OrderItemRead(
            product_id=item.product_id, product_name=item.product_name,
            unit_price=item.unit_price, quantity=item.quantity,
        ) for item in items],
    )

def checkout(cart_id: int, db: Session, payment_method: PaymentMethod | None = None):
    cart = db.get(Cart, cart_id, with_for_update=True)
    if cart is None:
        raise HTTPException(status_code=404, detail="Sepet bulunamadı")
    items = db.scalars(select(CartItem).where(CartItem.cart_id == cart_id)).all()
    if not items:
        raise HTTPException(status_code=409, detail="Sepet boş")

    product_ids = [item.product_id for item in items]
    products = db.scalars(
        select(Product).where(Product.id.in_(product_ids))
        .order_by(Product.id).with_for_update()
    ).all()
    by_id = {product.id: product for product in products}
    for item in items:
        product = by_id.get(item.product_id)
        if product is None or product.stock < item.quantity:
            raise HTTPException(status_code=409, detail="Ürün bulunamadı veya stok yetersiz")

    total = sum((by_id[item.product_id].price * item.quantity for item in items), Decimal("0.00"))
    order = Order(total=total, payment_method=payment_method)
    db.add(order)
    db.flush()
    for item in items:
        product = by_id[item.product_id]
        product.stock -= item.quantity
        db.add(OrderItem(
            order_id=order.id, product_id=product.id, product_name=product.name,
            unit_price=product.price, quantity=item.quantity,
        ))
        db.delete(item)
    db.commit()
    db.refresh(order)
    return order_view(order, db)

def list_orders(
    db: Session, status: OrderStatus | None = None, page: int = 1, limit: int = 20,
    created_from: date | None = None, created_to: date | None = None,
):
    start, end = utc_date_bounds(created_from, created_to)
    query = select(Order)
    if status is not None:
        query = query.where(Order.status == status)
    if start is not None:
        query = query.where(Order.created_at >= start)
    if end is not None:
        query = query.where(Order.created_at <= end)
    orders = db.scalars(
        query.order_by(Order.id.desc()).offset((page - 1) * limit).limit(limit)
    ).all()
    if not orders:
        return []
    items = db.scalars(
        select(OrderItem).where(OrderItem.order_id.in_([order.id for order in orders]))
        .order_by(OrderItem.id)
    ).all()
    items_by_order = defaultdict(list)
    for item in items:
        items_by_order[item.order_id].append(item)
    return [order_view(order, db, items_by_order[order.id]) for order in orders]

def get_order(order_id: int, db: Session):
    order = db.get(Order, order_id)
    if order is None:
        raise HTTPException(status_code=404, detail="Sipariş bulunamadı")
    return order_view(order, db)


STATUS_TRANSITIONS = {
    "pending": {"processing", "cancelled"},
    "processing": {"shipped", "cancelled"},
    "shipped": {"delivered"},
    "delivered": set(),
    "cancelled": set(),
}


def update_status(order_id: int, status: OrderStatus, db: Session):
    order = db.get(Order, order_id, with_for_update=True)
    if order is None:
        raise HTTPException(status_code=404, detail="Sipariş bulunamadı")
    if status not in STATUS_TRANSITIONS[order.status]:
        raise HTTPException(status_code=409, detail="Geçersiz sipariş durumu geçişi")

    if status == "cancelled":
        items = db.scalars(select(OrderItem).where(OrderItem.order_id == order.id)).all()
        product_ids = [item.product_id for item in items if item.product_id is not None]
        products = db.scalars(
            select(Product).where(Product.id.in_(product_ids))
            .order_by(Product.id).with_for_update()
        ).all()
        by_id = {product.id: product for product in products}
        for item in items:
            if item.product_id in by_id:
                by_id[item.product_id].stock += item.quantity

    order.status = status
    db.commit()
    db.refresh(order)
    return order_view(order, db)
