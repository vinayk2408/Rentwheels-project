"""Initial RentWheels Schema

Revision ID: 001_init_tables
Revises: 
Create Date: 2026-01-01 00:00:00.000000

"""
from alembic import op
import sqlalchemy as sa

revision = '001_init_tables'
down_revision = None
branch_labels = None
depends_on = None

def upgrade() -> None:
    # 1. users
    op.create_table(
        'users',
        sa.Column('id', sa.String(36), primary_key=True),
        sa.Column('email', sa.String(255), nullable=False, unique=True),
        sa.Column('hashed_password', sa.String(255), nullable=False),
        sa.Column('full_name', sa.String(255), nullable=False),
        sa.Column('role', sa.String(50), nullable=False, server_default='customer'),
        sa.Column('phone', sa.String(50), nullable=True),
        sa.Column('address', sa.String(255), nullable=True),
        sa.Column('driving_license_number', sa.String(100), nullable=True),
        sa.Column('license_expiry', sa.Date(), nullable=True),
        sa.Column('is_active', sa.Boolean(), nullable=False, server_default='1'),
        sa.Column('created_at', sa.DateTime(), nullable=False)
    )
    op.create_index('ix_users_email', 'users', ['email'])

    # 2. vehicles
    op.create_table(
        'vehicles',
        sa.Column('id', sa.String(36), primary_key=True),
        sa.Column('make', sa.String(100), nullable=False),
        sa.Column('model', sa.String(100), nullable=False),
        sa.Column('year', sa.Integer(), nullable=False),
        sa.Column('license_plate', sa.String(50), nullable=False, unique=True),
        sa.Column('category', sa.String(50), nullable=False),
        sa.Column('transmission', sa.String(50), nullable=False, server_default='Automatic'),
        sa.Column('fuel_type', sa.String(50), nullable=False, server_default='Petrol'),
        sa.Column('seats', sa.Integer(), nullable=False, server_default='5'),
        sa.Column('mileage', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('daily_rate', sa.Float(), nullable=False),
        sa.Column('image_url', sa.String(500), nullable=False),
        sa.Column('features', sa.Text(), nullable=False, server_default='[]'),
        sa.Column('status', sa.String(50), nullable=False, server_default='available'),
        sa.Column('created_at', sa.DateTime(), nullable=False)
    )
    op.create_index('ix_vehicles_license_plate', 'vehicles', ['license_plate'])

    # 3. bookings
    op.create_table(
        'bookings',
        sa.Column('id', sa.String(36), primary_key=True),
        sa.Column('booking_reference', sa.String(50), nullable=False, unique=True),
        sa.Column('user_id', sa.String(36), sa.ForeignKey('users.id', ondelete='CASCADE'), nullable=False),
        sa.Column('vehicle_id', sa.String(36), sa.ForeignKey('vehicles.id', ondelete='CASCADE'), nullable=False),
        sa.Column('start_date', sa.Date(), nullable=False),
        sa.Column('end_date', sa.Date(), nullable=False),
        sa.Column('total_days', sa.Integer(), nullable=False),
        sa.Column('daily_rate', sa.Float(), nullable=False),
        sa.Column('subtotal', sa.Float(), nullable=False),
        sa.Column('insurance_fee', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('roadside_assistance_fee', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('service_fee', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('tax_amount', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('total_price', sa.Float(), nullable=False),
        sa.Column('status', sa.String(50), nullable=False, server_default='pending'),
        sa.Column('notes', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False)
    )
    op.create_index('ix_bookings_booking_reference', 'bookings', ['booking_reference'])
    op.create_index('ix_bookings_start_date', 'bookings', ['start_date'])
    op.create_index('ix_bookings_end_date', 'bookings', ['end_date'])
    op.create_index('ix_bookings_status', 'bookings', ['status'])

    # 4. payments
    op.create_table(
        'payments',
        sa.Column('id', sa.String(36), primary_key=True),
        sa.Column('transaction_id', sa.String(100), nullable=False, unique=True),
        sa.Column('booking_id', sa.String(36), sa.ForeignKey('bookings.id', ondelete='CASCADE'), nullable=False),
        sa.Column('user_id', sa.String(36), sa.ForeignKey('users.id', ondelete='CASCADE'), nullable=False),
        sa.Column('amount', sa.Float(), nullable=False),
        sa.Column('currency', sa.String(10), nullable=False, server_default='USD'),
        sa.Column('payment_method', sa.String(50), nullable=False, server_default='Credit Card'),
        sa.Column('payment_status', sa.String(50), nullable=False, server_default='completed'),
        sa.Column('card_last4', sa.String(4), nullable=True),
        sa.Column('card_brand', sa.String(50), nullable=True),
        sa.Column('paid_at', sa.DateTime(), nullable=False)
    )
    op.create_index('ix_payments_transaction_id', 'payments', ['transaction_id'])

    # 5. maintenance
    op.create_table(
        'maintenance',
        sa.Column('id', sa.String(36), primary_key=True),
        sa.Column('vehicle_id', sa.String(36), sa.ForeignKey('vehicles.id', ondelete='CASCADE'), nullable=False),
        sa.Column('service_type', sa.String(100), nullable=False),
        sa.Column('description', sa.Text(), nullable=False),
        sa.Column('cost', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('service_date', sa.Date(), nullable=False),
        sa.Column('completed_date', sa.Date(), nullable=True),
        sa.Column('status', sa.String(50), nullable=False, server_default='scheduled'),
        sa.Column('technician_notes', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=False)
    )

def downgrade() -> None:
    op.drop_table('maintenance')
    op.drop_table('payments')
    op.drop_table('bookings')
    op.drop_table('vehicles')
    op.drop_table('users')
