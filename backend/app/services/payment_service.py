import uuid
from datetime import datetime
from sqlalchemy.orm import Session
from fastapi import HTTPException, status

from app.models.booking import Booking
from app.models.payment import Payment
from app.models.vehicle import Vehicle
from app.schemas.payment import PaymentSimulateRequest, ReceiptOut

def process_simulated_payment(
    db: Session,
    user_id: str,
    payment_data: PaymentSimulateRequest
) -> Payment:
    # 1. Fetch booking and verify ownership/permissions
    booking = db.query(Booking).filter(Booking.id == payment_data.booking_id).first()
    if not booking:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Booking record not found."
        )

    if booking.user_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to make payments for this booking."
        )

    if booking.status in ["confirmed", "picked_up", "returned"]:
        # Check if already paid
        existing_payment = db.query(Payment).filter(Payment.booking_id == booking.id).first()
        if existing_payment and existing_payment.payment_status == "completed":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="This booking has already been settled and confirmed."
            )

    if booking.status == "cancelled":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot process payment for a cancelled booking."
        )

    # 2. Simulated payment checks (Card validation simulation)
    # Check if test card is intended to simulate failure
    card_num = (payment_data.card_number or "").replace(" ", "").replace("-", "")
    if card_num.endswith("0000"):
        # Simulated decline
        payment = Payment(
            id=str(uuid.uuid4()),
            transaction_id=f"TXN-FAIL-{str(uuid.uuid4())[:8].upper()}",
            booking_id=booking.id,
            user_id=user_id,
            amount=booking.total_price,
            currency="USD",
            payment_method=payment_data.payment_method,
            payment_status="failed",
            card_last4=card_num[-4:] if len(card_num) >= 4 else "0000",
            card_brand="Test Card",
            paid_at=datetime.utcnow()
        )
        db.add(payment)
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Simulated Payment Declined: Test card was declined by simulated issuing bank."
        )

    # Determine card brand
    brand = "Visa"
    if card_num.startswith("5"):
        brand = "MasterCard"
    elif card_num.startswith("3"):
        brand = "American Express"
    elif not card_num:
        brand = payment_data.payment_method

    last4 = card_num[-4:] if len(card_num) >= 4 else "4242"
    txn_id = f"TXN-{datetime.utcnow().year}{str(uuid.uuid4())[:10].upper()}"

    payment = Payment(
        id=str(uuid.uuid4()),
        transaction_id=txn_id,
        booking_id=booking.id,
        user_id=user_id,
        amount=booking.total_price,
        currency="USD",
        payment_method=payment_data.payment_method,
        payment_status="completed",
        card_last4=last4,
        card_brand=brand,
        paid_at=datetime.utcnow()
    )

    # Confirm booking
    booking.status = "confirmed"
    booking.updated_at = datetime.utcnow()

    db.add(payment)
    db.commit()
    db.refresh(payment)
    return payment

def get_booking_receipt(db: Session, booking_id: str, user_id: str, is_admin: bool = False) -> ReceiptOut:
    booking = db.query(Booking).filter(Booking.id == booking_id).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found.")

    if not is_admin and booking.user_id != user_id:
        raise HTTPException(status_code=403, detail="Unauthorized to view this receipt.")

    payment = db.query(Payment).filter(Payment.booking_id == booking_id).first()
    if not payment:
        raise HTTPException(status_code=404, detail="Payment record for this booking not found.")

    vehicle = booking.vehicle
    user = booking.user

    return ReceiptOut(
        receipt_number=f"REC-{booking.booking_reference}",
        transaction_id=payment.transaction_id,
        payment_date=payment.paid_at,
        customer_name=user.full_name,
        customer_email=user.email,
        customer_phone=user.phone,
        vehicle_name=f"{vehicle.year} {vehicle.make} {vehicle.model}",
        license_plate=vehicle.license_plate,
        pickup_date=booking.start_date.isoformat(),
        return_date=booking.end_date.isoformat(),
        total_days=booking.total_days,
        daily_rate=booking.daily_rate,
        subtotal=booking.subtotal,
        insurance_fee=booking.insurance_fee,
        roadside_assistance_fee=booking.roadside_assistance_fee,
        service_fee=booking.service_fee,
        tax_amount=booking.tax_amount,
        total_paid=payment.amount,
        payment_method=payment.payment_method,
        card_last4=payment.card_last4,
        card_brand=payment.card_brand,
        status=payment.payment_status
    )
