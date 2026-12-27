from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Cart, CartItem, Product
from app.schemas import CartItemSet, CartItemRead, CartRead

def cart_view(cart: Cart, db: Session) -> CartRead:
    rows = db.execute(
        select(CartItem, Product)
        .join(Product, Product.id == CartItem.product_id)
        .where(CartItem.cart_id == cart.id)
        .order_by(CartItem.product_id)
    ).all()
    items = [
        CartItemRead(
            product_id=product.id,
            quantity=item.quantity,
            unit_price=product.price,
            line_total=product.price * item.quantity,
        )
        for item, product in rows
    ]
    return CartRead(id=cart.id, items=items, total=sum(item.line_total for item in items))

def create_cart(db: Session):
    cart = Cart()
    db.add(cart)
    db.commit()
    db.refresh(cart)
    return cart_view(cart, db)

def get_cart(cart_id: int, db: Session):
    cart = db.get(Cart, cart_id)
    if cart is None:
        raise HTTPException(status_code=404, detail="Sepet bulunamadı")
    return cart_view(cart, db)

def set_cart_item(
    cart_id: int, product_id: int, data: CartItemSet, db: Session
):
    cart = db.get(Cart, cart_id, with_for_update=True)
    if cart is None:
        raise HTTPException(status_code=404, detail="Sepet bulunamadı")
    product = db.get(Product, product_id)
    if product is None:
        raise HTTPException(status_code=404, detail="Ürün bulunamadı")
    if data.quantity > product.stock:
        raise HTTPException(status_code=409, detail="Yetersiz stok")

    item = db.get(CartItem, (cart_id, product_id))
    if item is None:
        db.add(CartItem(cart_id=cart_id, product_id=product_id, quantity=data.quantity))
    else:
        item.quantity = data.quantity
    db.commit()
    return cart_view(cart, db)

def delete_cart_item(cart_id: int, product_id: int, db: Session):
    cart = db.get(Cart, cart_id, with_for_update=True)
    if cart is None:
        raise HTTPException(status_code=404, detail="Sepet bulunamadı")
    item = db.get(CartItem, (cart_id, product_id))
    if item is None:
        raise HTTPException(status_code=404, detail="Sepet kalemi bulunamadı")
    db.delete(item)
    db.commit()
    return None
