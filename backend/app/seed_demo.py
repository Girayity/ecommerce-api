"""Add example catalog records without changing existing products."""
from decimal import Decimal

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Category, Product

DEMO_CATALOG = {
    "Klavye ve Fare": [
        ("Mekanik Klavye", "Türkçe Q dizilimli mekanik klavye.", "2499.00", 12),
        ("Kablosuz Mouse", "USB alıcılı, ergonomik kablosuz fare.", "899.90", 4),
        ("Kompakt Klavye", "Masaüstü için kompakt klavye.", "1599.00", 3),
    ],
    "Görüntü": [
        ("27 İnç Monitör", "QHD çözünürlüklü masaüstü monitörü.", "8499.00", 7),
        ("USB-C Görüntü Kablosu", "İki metre USB-C görüntü kablosu.", "349.90", 15),
    ],
    "Ses": [
        ("Kablosuz Kulaklık", "Bluetooth bağlantılı kulak üstü kulaklık.", "2199.00", 5),
        ("Masaüstü Mikrofon", "USB bağlantılı masaüstü mikrofonu.", "1299.00", 2),
    ],
    "Aksesuar": [
        ("Laptop Standı", "Ayarlanabilir alüminyum dizüstü standı.", "749.00", 9),
    ],
}


def seed_demo(db: Session) -> tuple[int, int]:
    categories_added = 0
    products_added = 0
    for name, products in DEMO_CATALOG.items():
        category = db.scalar(select(Category).where(Category.name == name).order_by(Category.id).limit(1))
        if category is None:
            category = Category(name=name)
            db.add(category)
            db.flush()
            categories_added += 1
        for title, description, price, stock in products:
            existing = db.scalar(select(Product.id).where(
                Product.name == title, Product.category_id == category.id,
            ).limit(1))
            if existing is None:
                db.add(Product(
                    name=title, description=description, price=Decimal(price),
                    stock=stock, category_id=category.id,
                ))
                products_added += 1
    db.commit()
    return categories_added, products_added


if __name__ == "__main__":
    from app.database import SessionLocal

    with SessionLocal() as session:
        categories, products = seed_demo(session)
    print(f"Eklenen kategori: {categories}, ürün: {products}")
