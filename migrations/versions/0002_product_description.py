"""Add optional product description."""
from alembic import op
import sqlalchemy as sa

revision = "0002"
down_revision = "0001"
branch_labels = None
depends_on = None


def upgrade():
    op.add_column("products", sa.Column("description", sa.String(500), nullable=True))


def downgrade():
    op.drop_column("products", "description")
