from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime

class VehicleBase(BaseModel):
    make: str
    model: str
    year: int = Field(..., ge=1990, le=2030)
    license_plate: str
    category: str
    transmission: str = "Automatic"
    fuel_type: str = "Petrol"
    seats: int = Field(..., ge=1, le=15)
    mileage: int = Field(default=0, ge=0)
    daily_rate: float = Field(..., gt=0)
    image_url: str
    features: List[str] = []
    status: str = "available"

class VehicleCreate(VehicleBase):
    pass

class VehicleUpdate(BaseModel):
    make: Optional[str] = None
    model: Optional[str] = None
    year: Optional[int] = None
    license_plate: Optional[str] = None
    category: Optional[str] = None
    transmission: Optional[str] = None
    fuel_type: Optional[str] = None
    seats: Optional[int] = None
    mileage: Optional[int] = None
    daily_rate: Optional[float] = None
    image_url: Optional[str] = None
    features: Optional[List[str]] = None
    status: Optional[str] = None

class VehicleStatusUpdate(BaseModel):
    status: str

class VehicleOut(BaseModel):
    id: str
    make: str
    model: str
    year: int
    license_plate: str
    category: str
    transmission: str
    fuel_type: str
    seats: int
    mileage: int
    daily_rate: float
    image_url: str
    features: List[str] = []
    status: str
    created_at: datetime

    class Config:
        from_attributes = True
