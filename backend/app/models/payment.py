import uuid
from datetime import datetime
from sqlalchemy import Column, String, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base

class Payment(Base):
    __tablename__ = "payments"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    transaction_id = Column(String(100), unique=True, index=True, nullable=False)
    booking_id = Column(String(36), ForeignKey("bookings.id", ondelete="CASCADE"), nullable=False)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    
    amount = Column(Float, nullable=False)
    currency = Column(String(10), default="USD", nullable=False)
    payment_method = Column(String(50), default="Credit Card", nullable=False)  # Credit Card, Debit Card, Apple Pay, PayPal
    payment_status = Column(String(50), default="completed", nullable=False)  # completed, pending, refunded, failed
    card_last4 = Column(String(4), nullable=True)
    card_brand = Column(String(50), nullable=True)  # Visa, MasterCard, Amex, etc.
    paid_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    booking = relationship("Booking", back_populates="payment")
    user = relationship("User", back_populates="payments")
