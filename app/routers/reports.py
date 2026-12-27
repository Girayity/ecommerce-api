from datetime import date

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas import LowStockItem, SalesReport
from app.services import report_service

router = APIRouter(prefix="/reports", tags=["reports"])


@router.get("/sales", response_model=SalesReport)
def sales_report(
    created_from: date | None = None, created_to: date | None = None,
    db: Session = Depends(get_db),
):
    return report_service.sales_report(db, created_from, created_to)


@router.get("/low-stock", response_model=list[LowStockItem])
def low_stock_report(threshold: int = Query(default=5, ge=0), db: Session = Depends(get_db)):
    return report_service.low_stock_report(db, threshold)

