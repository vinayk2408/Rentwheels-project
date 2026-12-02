from pydantic import BaseModel, Field
from typing import Optional
from datetime import date, datetime
from app.schemas.vehicle import VehicleOut
from app.schemas.user import UserOut

class BookingQuoteRequest(BaseModel):
    vehicle_id: str
    start_date: date
    end_date: date
    include_insurance: bool = True
    include_roadside: bool = False

class BookingQuoteResponse(BaseModel):
    vehicle_id: str
    start_date: date
    end_date: date
    total_days: int
    daily_rate: float
    subtotal: float
    insurance_fee: float
    roadside_assistance_fee: float
    service_fee: float
    tax_amount: float
    total_price: float
    is_available: bool = True
    availability_message: str = "Vehicle is available for the selected dates."

class BookingCreate(BaseModel):
    vehicle_id: str
    start_date: date
    end_date: date
    include_insurance: bool = True
    include_roadside: bool = False
    notes: Optional[str] = None

class BookingStatusUpdate(BaseModel):
    status: str  # confirmed, picked_up, returned, cancelled

class BookingOut(BaseModel):
    id: str
    booking_reference: str
    user_id: str
    vehicle_id: str
    start_date: date
    end_date: date
    total_days: int
    daily_rate: float
    subtotal: float
    insurance_fee: float
    roadside_assistance_fee: float
    service_fee: float
    tax_amount: float
    total_price: float
    status: str
    notes: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    
    vehicle: Optional[VehicleOut] = None
    user: Optional[UserOut] = None

    class Config:
        from_attributes = True

class AvailabilityCheckRequest(BaseModel):
    vehicle_id: str
    start_date: date
    end_date: date
    exclude_booking_id: Optional[str] = None

class AvailabilityCheckResponse(BaseModel):
    is_available: bool
    message: str
    conflicting_dates: Optional[str] = None
