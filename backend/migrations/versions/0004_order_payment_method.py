"""Record the selected checkout payment method."""
from alembic import op
import sqlalchemy as sa

revision = "0004"
down_revision = "0003"
branch_labels = None
depends_on = None


def upgrade():
    op.add_column("orders", sa.Column("payment_method", sa.String(30), nullable=True))


def downgrade():
    op.drop_column("orders", "payment_method")
