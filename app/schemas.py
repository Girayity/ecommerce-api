from decimal import Decimal
from datetime import datetime
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field

class CategoryCreate(BaseModel):
    name: str = Field(min_length=1, max_length=200)

class CategoryRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str

class CategoryUpdate(BaseModel):
    name: str = Field(min_length=1, max_length=200)

class ProductCreate(BaseModel):
    name: str = Field(min_length=1, max_length=200)
    description: str | None = Field(default=None, max_length=500)
    price: Decimal = Field(gt=0)
    stock: int = Field(ge=0)
    category_id: int = Field(gt=0)


class ProductRead(ProductCreate):
    model_config = ConfigDict(from_attributes=True)

    id: int


class ProductUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=200)
    description: str | None = Field(default=None, max_length=500)
    price: Decimal | None = Field(default=None, gt=0)
    stock: int | None = Field(default=None, ge=0)
    category_id: int | None = Field(default=None, gt=0)


class CartItemSet(BaseModel):
    quantity: int = Field(ge=1)


class CartItemRead(BaseModel):
    product_id: int
    quantity: int
    unit_price: Decimal
    line_total: Decimal


class CartRead(BaseModel):
    id: int
    items: list[CartItemRead]
    total: Decimal


class OrderItemRead(BaseModel):
    product_id: int | None
    product_name: str
    unit_price: Decimal
    quantity: int


OrderStatus = Literal["pending", "processing", "shipped", "delivered", "cancelled"]


class OrderStatusUpdate(BaseModel):
    status: OrderStatus


class OrderRead(BaseModel):
    id: int
    total: Decimal
    status: OrderStatus
    created_at: datetime
    items: list[OrderItemRead]


class SalesReport(BaseModel):
    order_count: int
    total_sales: Decimal


class LowStockItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    stock: int
    category_id: int
