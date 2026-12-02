import uuid
import json
from datetime import date, datetime
from typing import Tuple, Optional
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_
from fastapi import HTTPException, status

from app.models.vehicle import Vehicle
from app.models.booking import Booking
from app.config import settings

def calculate_rental_quote(
    daily_rate: float,
    start_date: date,
    end_date: date,
    include_insurance: bool = True,
    include_roadside: bool = False
) -> dict:
    if end_date <= start_date:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Return date must be strictly after the pickup date (minimum 1 day rental)."
        )
    
    total_days = (end_date - start_date).days
    if total_days < 1:
        total_days = 1
        
    subtotal = round(daily_rate * total_days, 2)
    insurance_fee = round(settings.INSURANCE_RATE_PER_DAY * total_days, 2) if include_insurance else 0.0
    roadside_fee = round(settings.ROADSIDE_ASSISTANCE_PER_DAY * total_days, 2) if include_roadside else 0.0
    service_fee = round(settings.PLATFORM_SERVICE_FEE, 2)
    
    taxable_amount = subtotal + insurance_fee + roadside_fee + service_fee
    tax_amount = round(taxable_amount * settings.TAX_RATE, 2)
    total_price = round(taxable_amount + tax_amount, 2)

    return {
        "total_days": total_days,
        "daily_rate": daily_rate,
        "subtotal": subtotal,
        "insurance_fee": insurance_fee,
        "roadside_assistance_fee": roadside_fee,
        "service_fee": service_fee,
        "tax_amount": tax_amount,
        "total_price": total_price
    }

def check_vehicle_availability(
    db: Session,
    vehicle_id: str,
    start_date: date,
    end_date: date,
    exclude_booking_id: Optional[str] = None
) -> Tuple[bool, str]:
    # 1. Check if vehicle exists and is operational
    vehicle = db.query(Vehicle).filter(Vehicle.id == vehicle_id).first()
    if not vehicle:
        return False, "Vehicle not found."
    
    if vehicle.status == "inactive":
        return False, "Vehicle is currently deactivated from the fleet."
    
    if vehicle.status == "maintenance":
        return False, "Vehicle is currently scheduled or undergoing fleet maintenance."

    # 2. Check for overlapping active bookings:
    # Overlap occurs when start_date <= existing.end_date AND end_date >= existing.start_date
    query = db.query(Booking).filter(
        Booking.vehicle_id == vehicle_id,
        Booking.status.in_(["pending", "confirmed", "picked_up"]),
        Booking.start_date <= end_date,
        Booking.end_date >= start_date
    )
    
    if exclude_booking_id:
        query = query.filter(Booking.id != exclude_booking_id)
        
    conflicting_booking = query.first()
    if conflicting_booking:
        return False, (
            f"Vehicle is already reserved from {conflicting_booking.start_date} to {conflicting_booking.end_date}."
        )

    return True, "Vehicle is available for the selected dates."

def create_booking_atomic(
    db: Session,
    user_id: str,
    vehicle_id: str,
    start_date: date,
    end_date: date,
    include_insurance: bool = True,
    include_roadside: bool = False,
    notes: Optional[str] = None
) -> Booking:
    if end_date <= start_date:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Return date must be strictly after the pickup date."
        )
        
    if start_date < date.today():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Pickup date cannot be in the past."
        )

    # Concurrency safe check:
    # Lock the vehicle record if DB dialect supports it (e.g. Postgres SELECT ... FOR UPDATE)
    try:
        vehicle = db.query(Vehicle).filter(Vehicle.id == vehicle_id).with_for_update().first()
    except Exception:
        # SQLite doesn't support with_for_update, fallback to standard query
        vehicle = db.query(Vehicle).filter(Vehicle.id == vehicle_id).first()
        
    if not vehicle:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Vehicle not found")

    is_available, message = check_vehicle_availability(db, vehicle_id, start_date, end_date)
    if not is_available:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Cannot book vehicle: {message}"
        )

    quote = calculate_rental_quote(
        daily_rate=vehicle.daily_rate,
        start_date=start_date,
        end_date=end_date,
        include_insurance=include_insurance,
        include_roadside=include_roadside
    )

    reference = f"RW-{datetime.utcnow().year}-{str(uuid.uuid4())[:8].upper()}"

    booking = Booking(
        id=str(uuid.uuid4()),
        booking_reference=reference,
        user_id=user_id,
        vehicle_id=vehicle_id,
        start_date=start_date,
        end_date=end_date,
        total_days=quote["total_days"],
        daily_rate=quote["daily_rate"],
        subtotal=quote["subtotal"],
        insurance_fee=quote["insurance_fee"],
        roadside_assistance_fee=quote["roadside_assistance_fee"],
        service_fee=quote["service_fee"],
        tax_amount=quote["tax_amount"],
        total_price=quote["total_price"],
        status="pending",
        notes=notes
    )

    db.add(booking)
    db.commit()
    db.refresh(booking)
    return booking
