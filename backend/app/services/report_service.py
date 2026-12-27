from datetime import date
from decimal import Decimal

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import Order, Product
from app.schemas import LowStockItem, SalesReport
from app.services.date_ranges import utc_date_bounds


def sales_report(
    db: Session, created_from: date | None = None, created_to: date | None = None,
) -> SalesReport:
    start, end = utc_date_bounds(created_from, created_to)
    query = select(func.count(Order.id), func.sum(Order.total)).where(Order.status == "delivered")
    if start is not None:
        query = query.where(Order.created_at >= start)
    if end is not None:
        query = query.where(Order.created_at <= end)
    count, total = db.execute(query).one()
    return SalesReport(order_count=count, total_sales=total if total is not None else Decimal("0.00"))


def low_stock_report(db: Session, threshold: int) -> list[LowStockItem]:
    products = db.scalars(
        select(Product).where(Product.stock <= threshold).order_by(Product.stock, Product.id)
    ).all()
    return [LowStockItem.model_validate(product) for product in products]
