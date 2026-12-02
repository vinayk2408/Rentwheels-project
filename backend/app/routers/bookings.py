from typing import List, Optional
from datetime import date
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.booking import Booking
from app.models.vehicle import Vehicle
from app.models.user import User
from app.schemas.booking import (
    BookingQuoteRequest, BookingQuoteResponse, BookingCreate,
    BookingOut, AvailabilityCheckRequest, AvailabilityCheckResponse
)
from app.services.booking_service import (
    calculate_rental_quote, check_vehicle_availability, create_booking_atomic
)
from app.utils.deps import get_current_user
from app.routers.vehicles import format_vehicle_out

router = APIRouter(prefix="/bookings", tags=["Bookings"])

def format_booking_out(booking: Booking) -> dict:
    return {
        "id": booking.id,
        "booking_reference": booking.booking_reference,
        "user_id": booking.user_id,
        "vehicle_id": booking.vehicle_id,
        "start_date": booking.start_date,
        "end_date": booking.end_date,
        "total_days": booking.total_days,
        "daily_rate": booking.daily_rate,
        "subtotal": booking.subtotal,
        "insurance_fee": booking.insurance_fee,
        "roadside_assistance_fee": booking.roadside_assistance_fee,
        "service_fee": booking.service_fee,
        "tax_amount": booking.tax_amount,
        "total_price": booking.total_price,
        "status": booking.status,
        "notes": booking.notes,
        "created_at": booking.created_at,
        "updated_at": booking.updated_at,
        "vehicle": format_vehicle_out(booking.vehicle) if booking.vehicle else None,
        "user": booking.user
    }

@router.post("/quote", response_model=BookingQuoteResponse)
def get_booking_quote(req: BookingQuoteRequest, db: Session = Depends(get_db)):
    vehicle = db.query(Vehicle).filter(Vehicle.id == req.vehicle_id).first()
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found.")

    is_available, message = check_vehicle_availability(
        db, req.vehicle_id, req.start_date, req.end_date
    )

    quote = calculate_rental_quote(
        daily_rate=vehicle.daily_rate,
        start_date=req.start_date,
        end_date=req.end_date,
        include_insurance=req.include_insurance,
        include_roadside=req.include_roadside
    )

    return {
        "vehicle_id": req.vehicle_id,
        "start_date": req.start_date,
        "end_date": req.end_date,
        "total_days": quote["total_days"],
        "daily_rate": quote["daily_rate"],
        "subtotal": quote["subtotal"],
        "insurance_fee": quote["insurance_fee"],
        "roadside_assistance_fee": quote["roadside_assistance_fee"],
        "service_fee": quote["service_fee"],
        "tax_amount": quote["tax_amount"],
        "total_price": quote["total_price"],
        "is_available": is_available,
        "availability_message": message
    }

@router.post("/check-availability", response_model=AvailabilityCheckResponse)
def check_availability(req: AvailabilityCheckRequest, db: Session = Depends(get_db)):
    is_available, message = check_vehicle_availability(
        db, req.vehicle_id, req.start_date, req.end_date, req.exclude_booking_id
    )
    return {
        "is_available": is_available,
        "message": message,
        "conflicting_dates": None if is_available else message
    }

@router.post("/", response_model=BookingOut, status_code=status.HTTP_201_CREATED)
def create_booking(
    req: BookingCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    booking = create_booking_atomic(
        db=db,
        user_id=current_user.id,
        vehicle_id=req.vehicle_id,
        start_date=req.start_date,
        end_date=req.end_date,
        include_insurance=req.include_insurance,
        include_roadside=req.include_roadside,
        notes=req.notes
    )
    return format_booking_out(booking)

@router.get("/my-bookings", response_model=List[BookingOut])
def get_user_bookings(
    status_filter: Optional[str] = Query(None, alias="status"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(Booking).filter(Booking.user_id == current_user.id)
    if status_filter and status_filter != "all":
        query = query.filter(Booking.status == status_filter)

    bookings = query.order_by(Booking.created_at.desc()).all()
    return [format_booking_out(b) for b in bookings]

@router.get("/{id}", response_model=BookingOut)
def get_booking_by_id(
    id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    booking = db.query(Booking).filter(Booking.id == id).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found.")

    if current_user.role != "admin" and booking.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Unauthorized access to this booking.")

    return format_booking_out(booking)

@router.post("/{id}/cancel", response_model=BookingOut)
def cancel_booking(
    id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    booking = db.query(Booking).filter(Booking.id == id).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found.")

    if current_user.role != "admin" and booking.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Unauthorized to cancel this booking.")

    if booking.status in ["returned", "cancelled"]:
        raise HTTPException(
            status_code=400, 
            detail=f"Booking is already in '{booking.status}' status."
        )

    if booking.status == "picked_up":
        raise HTTPException(
            status_code=400,
            detail="Cannot cancel a trip that is currently picked up / ongoing. Please complete return with staff."
        )

    booking.status = "cancelled"
    db.commit()
    db.refresh(booking)
    return format_booking_out(booking)
