from decimal import Decimal

from sqlalchemy import create_engine, event
from sqlalchemy.orm import Session

from app.models import Base, Order, OrderItem
from app.services.order_service import list_orders


def test_list_orders_loads_items_in_two_queries():
    engine = create_engine("sqlite://")
    try:
        Base.metadata.create_all(engine)
        with Session(engine) as db:
            for _ in range(5):
                order = Order(total=Decimal("10.00"))
                db.add(order)
                db.flush()
                db.add(OrderItem(
                    order_id=order.id, product_id=None, product_name="Kalem",
                    unit_price=Decimal("10.00"), quantity=1,
                ))
            db.commit()

        selects = []

        @event.listens_for(engine, "before_cursor_execute")
        def count_selects(connection, cursor, statement, parameters, context, executemany):
            if statement.lstrip().upper().startswith("SELECT"):
                selects.append(statement)

        with Session(engine) as db:
            orders = list_orders(db)
        assert len(orders) == 5
        assert all(len(order.items) == 1 for order in orders)
        assert len(selects) == 2
    finally:
        engine.dispose()
