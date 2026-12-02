from pydantic import BaseModel, Field
from typing import Optional
from datetime import date, datetime
from app.schemas.vehicle import VehicleOut

class MaintenanceCreate(BaseModel):
    vehicle_id: str
    service_type: str
    description: str
    cost: float = Field(default=0.0, ge=0)
    service_date: date
    completed_date: Optional[date] = None
    status: str = "scheduled"  # scheduled, in_progress, completed
    technician_notes: Optional[str] = None

class MaintenanceUpdate(BaseModel):
    service_type: Optional[str] = None
    description: Optional[str] = None
    cost: Optional[float] = None
    service_date: Optional[date] = None
    completed_date: Optional[date] = None
    status: Optional[str] = None
    technician_notes: Optional[str] = None

class MaintenanceOut(BaseModel):
    id: str
    vehicle_id: str
    service_type: str
    description: str
    cost: float
    service_date: date
    completed_date: Optional[date] = None
    status: str
    technician_notes: Optional[str] = None
    created_at: datetime
    
    vehicle: Optional[VehicleOut] = None

    class Config:
        from_attributes = True
