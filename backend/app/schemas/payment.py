from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from app.schemas.booking import BookingOut

class PaymentSimulateRequest(BaseModel):
    booking_id: str
    payment_method: str = "Credit Card"  # Credit Card, Debit Card, Apple Pay, PayPal
    card_number: Optional[str] = None
    card_holder: Optional[str] = None
    expiry_month: Optional[str] = None
    expiry_year: Optional[str] = None
    cvv: Optional[str] = None

class PaymentOut(BaseModel):
    id: str
    transaction_id: str
    booking_id: str
    user_id: str
    amount: float
    currency: str
    payment_method: str
    payment_status: str
    card_last4: Optional[str] = None
    card_brand: Optional[str] = None
    paid_at: datetime

    class Config:
        from_attributes = True

class ReceiptOut(BaseModel):
    receipt_number: str
    transaction_id: str
    payment_date: datetime
    customer_name: str
    customer_email: str
    customer_phone: Optional[str] = None
    vehicle_name: str
    license_plate: str
    pickup_date: str
    return_date: str
    total_days: int
    daily_rate: float
    subtotal: float
    insurance_fee: float
    roadside_assistance_fee: float
    service_fee: float
    tax_amount: float
    total_paid: float
    payment_method: str
    card_last4: Optional[str] = None
    card_brand: Optional[str] = None
    status: str
