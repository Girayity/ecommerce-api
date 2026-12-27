from pathlib import Path

from alembic import command
from alembic.config import Config
from sqlalchemy import inspect

from app.models import Base

ROOT = Path(__file__).resolve().parents[1]


def initialize_database(connection, config):
    tables = set(inspect(connection).get_table_names())
    if "alembic_version" not in tables and tables.intersection(Base.metadata.tables):
        raise ValueError("Mevcut tablolar için önce python -m app.adopt_migrations çalıştırın.")
    previous = config.attributes.get("connection")
    config.attributes["connection"] = connection
    try:
        command.upgrade(config, "head")
    finally:
        if previous is None:
            config.attributes.pop("connection", None)
        else:
            config.attributes["connection"] = previous


if __name__ == "__main__":
    from app.database import engine

    with engine.begin() as connection:
        initialize_database(connection, Config(str(ROOT / "alembic.ini")))
    print("Migration'lar güncellendi.")
