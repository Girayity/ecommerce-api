from decimal import Decimal

from sqlalchemy import create_engine, func, select
from sqlalchemy.orm import Session

from app.models import Base, Category, Product
from app.seed_demo import seed_demo


def test_demo_catalog_has_varied_categories_and_products():
    from app.seed_demo import DEMO_CATALOG

    assert len(DEMO_CATALOG) >= 7
    products = [product for group in DEMO_CATALOG.values() for product in group]
    assert len(products) >= 30
    assert len({name for name, _, _, _ in products}) == len(products)
    assert all(description and Decimal(price) > 0 and stock >= 0 for _, description, price, stock in products)


def test_seed_demo_is_repeatable_and_preserves_existing_products():
    engine = create_engine("sqlite://")
    try:
        Base.metadata.create_all(engine)
        with Session(engine) as db:
            category = Category(name="Klavye ve Fare")
            db.add(category)
            db.flush()
            db.add(Product(name="Mekanik Klavye", price=123, stock=2, category_id=category.id))
            db.commit()
            seed_demo(db)
            counts = tuple(db.scalar(select(func.count(model.id))) for model in (Category, Product))
            seed_demo(db)
            assert tuple(db.scalar(select(func.count(model.id))) for model in (Category, Product)) == counts
            product = db.scalar(select(Product).where(Product.name == "Mekanik Klavye"))
            assert product.price == 123
            assert product.stock == 2
            assert counts[0] > 1 and counts[1] > 1
    finally:
        engine.dispose()
