from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.schemas.payment import (
    PaymentSimulateRequest, PaymentOut, ReceiptOut
)
from app.services.payment_service import (
    process_simulated_payment, get_booking_receipt
)
from app.utils.deps import get_current_user

router = APIRouter(prefix="/payments", tags=["Payments"])

@router.post("/checkout", response_model=PaymentOut)
def process_checkout(
    req: PaymentSimulateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    payment = process_simulated_payment(
        db=db,
        user_id=current_user.id,
        payment_data=req
    )
    return payment

@router.get("/receipt/{booking_id}", response_model=ReceiptOut)
def get_receipt(
    booking_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    is_admin = current_user.role == "admin"
    return get_booking_receipt(
        db=db,
        booking_id=booking_id,
        user_id=current_user.id,
        is_admin=is_admin
    )
