from pathlib import Path

from alembic import command
from alembic.autogenerate import compare_metadata
from alembic.config import Config
from alembic.migration import MigrationContext
from sqlalchemy import create_engine, inspect, text

from app.models import Base
from app.adopt_migrations import adopt_existing
import pytest

ROOT = Path(__file__).resolve().parents[1]


def migration_config(connection):
    config = Config(str(ROOT / "alembic.ini"))
    config.attributes["connection"] = connection
    return config


def legacy_schema(connection):
    command.upgrade(migration_config(connection), "0001")
    connection.execute(text("DROP TABLE alembic_version"))


def test_upgrade_matches_models_and_downgrade_removes_tables():
    engine = create_engine("sqlite://")
    try:
        with engine.begin() as connection:
            config = migration_config(connection)
            command.upgrade(config, "head")
            assert set(inspect(connection).get_table_names()) == {
                "alembic_version", "categories", "products", "carts", "cart_items",
                "orders", "order_items",
                "support_threads", "support_messages",
            }
            context = MigrationContext.configure(connection)
            assert compare_metadata(context, Base.metadata) == []
            command.downgrade(config, "base")
            assert inspect(connection).get_table_names() == ["alembic_version"]
    finally:
        engine.dispose()


def test_adopt_existing_schema_without_recreating_tables():
    engine = create_engine("sqlite://")
    try:
        with engine.begin() as connection:
            legacy_schema(connection)
            config = migration_config(connection)
            adopt_existing(connection, config)
            context = MigrationContext.configure(connection)
            assert context.get_current_revision() == "0001"
            command.upgrade(config, "head")
            assert "products" in inspect(connection).get_table_names()
    finally:
        engine.dispose()


def test_adopt_rejects_incomplete_schema():
    engine = create_engine("sqlite://")
    try:
        with engine.begin() as connection:
            with pytest.raises(ValueError, match="uyuşmuyor"):
                adopt_existing(connection, migration_config(connection))
            assert "alembic_version" not in inspect(connection).get_table_names()
    finally:
        engine.dispose()


def test_initialize_refuses_unversioned_existing_tables():
    from app.init_db import initialize_database

    engine = create_engine("sqlite://")
    try:
        with engine.begin() as connection:
            legacy_schema(connection)
            with pytest.raises(ValueError, match="adopt_migrations"):
                initialize_database(connection, migration_config(connection))
            assert "alembic_version" not in inspect(connection).get_table_names()
    finally:
        engine.dispose()


def test_description_migration_preserves_existing_products():
    engine = create_engine("sqlite://")
    try:
        with engine.begin() as connection:
            config = migration_config(connection)
            command.upgrade(config, "0001")
            connection.execute(text("INSERT INTO categories (id, name) VALUES (1, 'Elektronik')"))
            connection.execute(text(
                "INSERT INTO products (id, name, price, stock, category_id) "
                "VALUES (1, 'Klavye', 150, 5, 1)"
            ))
            command.upgrade(config, "head")
            row = connection.execute(text("SELECT name, description FROM products WHERE id = 1")).one()
            assert row == ("Klavye", None)
            command.downgrade(config, "0001")
            assert connection.execute(text("SELECT name FROM products WHERE id = 1")).scalar_one() == "Klavye"
    finally:
        engine.dispose()
