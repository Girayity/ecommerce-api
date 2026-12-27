"""Existing create_all databases can adopt the initial revision after comparison."""
from pathlib import Path

from alembic import command
from alembic.autogenerate import compare_metadata
from alembic.config import Config
from alembic.migration import MigrationContext
from alembic.script import ScriptDirectory
from sqlalchemy import Column, DateTime, ForeignKey, Integer, MetaData, Numeric, String, Table

from app.models import Base

ROOT = Path(__file__).resolve().parents[1]


def initial_metadata():
    metadata = MetaData()
    for table in Base.metadata.tables.values():
        if table.name not in {"products", "orders", "support_threads", "support_messages"}:
            table.to_metadata(metadata)
    Table("orders", metadata,
        Column("id", Integer, primary_key=True),
        Column("total", Numeric(18, 2), nullable=False),
        Column("created_at", DateTime(timezone=True), nullable=False),
    )
    Table("products", metadata,
        Column("id", Integer, primary_key=True),
        Column("name", String(200), nullable=False),
        Column("price", Numeric(12, 2), nullable=False),
        Column("stock", Integer, nullable=False),
        Column("category_id", Integer, ForeignKey("categories.id"), nullable=False),
    )
    return metadata


def adopt_existing(connection, config):
    if ScriptDirectory.from_config(config).get_current_head() not in {"0001", "0002", "0003", "0004", "0005"}:
        raise ValueError("Bu sürüm için otomatik başlangıç geçişi desteklenmiyor.")
    context = MigrationContext.configure(connection, opts={"compare_type": True})
    if context.get_current_revision() is not None:
        raise ValueError("Veritabanı zaten bir migration sürümüne bağlı.")
    if compare_metadata(context, initial_metadata()):
        raise ValueError("Mevcut tablolar modellerle uyuşmuyor; sürüm işaretlenmedi.")
    previous = config.attributes.get("connection")
    config.attributes["connection"] = connection
    try:
        command.stamp(config, "0001")
    finally:
        if previous is None:
            config.attributes.pop("connection", None)
        else:
            config.attributes["connection"] = previous


if __name__ == "__main__":
    from app.database import engine

    with engine.begin() as connection:
        adopt_existing(connection, Config(str(ROOT / "alembic.ini")))
    print("Mevcut şema 0001 migration sürümüne bağlandı.")
