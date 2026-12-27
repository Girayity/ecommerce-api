from decimal import Decimal

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Cart, CartItem, Product, Order, OrderItem
from app.schemas import OrderItemRead, OrderRead

def order_view(order: Order, db: Session) -> OrderRead:
    items = db.scalars(
        select(OrderItem).where(OrderItem.order_id == order.id).order_by(OrderItem.id)
    ).all()
    return OrderRead(
        id=order.id, total=order.total, created_at=order.created_at,
        items=[OrderItemRead(
            product_id=item.product_id, product_name=item.product_name,
            unit_price=item.unit_price, quantity=item.quantity,
        ) for item in items],
    )

def checkout(cart_id: int, db: Session):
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
    order = Order(total=total)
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

def list_orders(db: Session):
    orders = db.scalars(select(Order).order_by(Order.id.desc())).all()
    return [order_view(order, db) for order in orders]

def get_order(order_id: int, db: Session):
    order = db.get(Order, order_id)
    if order is None:
        raise HTTPException(status_code=404, detail="Sipariş bulunamadı")
    return order_view(order, db)
