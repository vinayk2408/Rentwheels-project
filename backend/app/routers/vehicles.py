import json
from typing import List, Optional
from datetime import date
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import func, or_

from app.database import get_db
from app.models.vehicle import Vehicle
from app.models.booking import Booking
from app.schemas.vehicle import VehicleOut

router = APIRouter(prefix="/vehicles", tags=["Vehicles"])

def format_vehicle_out(vehicle: Vehicle) -> dict:
    features_list = []
    if vehicle.features:
        try:
            features_list = json.loads(vehicle.features)
        except Exception:
            features_list = [f.strip() for f in vehicle.features.split(",") if f.strip()]

    return {
        "id": vehicle.id,
        "make": vehicle.make,
        "model": vehicle.model,
        "year": vehicle.year,
        "license_plate": vehicle.license_plate,
        "category": vehicle.category,
        "transmission": vehicle.transmission,
        "fuel_type": vehicle.fuel_type,
        "seats": vehicle.seats,
        "mileage": vehicle.mileage,
        "daily_rate": vehicle.daily_rate,
        "image_url": vehicle.image_url,
        "features": features_list,
        "status": vehicle.status,
        "created_at": vehicle.created_at
    }

@router.get("/", response_model=List[VehicleOut])
def list_vehicles(
    category: Optional[str] = None,
    transmission: Optional[str] = None,
    fuel_type: Optional[str] = None,
    min_seats: Optional[int] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    search: Optional[str] = None,
    pickup_date: Optional[date] = None,
    return_date: Optional[date] = None,
    include_all_statuses: bool = False,
    db: Session = Depends(get_db)
):
    query = db.query(Vehicle)

    if not include_all_statuses:
        query = query.filter(Vehicle.status == "available")

    if category and category != "All":
        query = query.filter(Vehicle.category.ilike(category))

    if transmission and transmission != "All":
        query = query.filter(Vehicle.transmission.ilike(transmission))

    if fuel_type and fuel_type != "All":
        query = query.filter(Vehicle.fuel_type.ilike(fuel_type))

    if min_seats:
        query = query.filter(Vehicle.seats >= min_seats)

    if min_price is not None:
        query = query.filter(Vehicle.daily_rate >= min_price)

    if max_price is not None:
        query = query.filter(Vehicle.daily_rate <= max_price)

    if search:
        search_filter = f"%{search}%"
        query = query.filter(
            or_(
                Vehicle.make.ilike(search_filter),
                Vehicle.model.ilike(search_filter),
                Vehicle.category.ilike(search_filter),
                Vehicle.license_plate.ilike(search_filter)
            )
        )

    # Date range availability filter
    if pickup_date and return_date:
        if return_date <= pickup_date:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Return date must be strictly after pickup date."
            )
            
        # Find all vehicle IDs that have conflicting active bookings
        conflicting_vehicle_ids = db.query(Booking.vehicle_id).filter(
            Booking.status.in_(["pending", "confirmed", "picked_up"]),
            Booking.start_date <= return_date,
            Booking.end_date >= pickup_date
        ).distinct().all()

        conflicting_ids = [vid[0] for vid in conflicting_vehicle_ids]
        if conflicting_ids:
            query = query.filter(Vehicle.id.not_in(conflicting_ids))

    vehicles = query.order_by(Vehicle.daily_rate.asc()).all()
    return [format_vehicle_out(v) for v in vehicles]

@router.get("/categories/summary")
def get_categories_summary(db: Session = Depends(get_db)):
    categories = db.query(
        Vehicle.category,
        func.count(Vehicle.id).label("count"),
        func.min(Vehicle.daily_rate).label("min_rate")
    ).filter(Vehicle.status != "inactive").group_by(Vehicle.category).all()

    return [
        {
            "category": cat[0],
            "vehicle_count": cat[1],
            "min_rate": float(cat[2]) if cat[2] is not None else 0.0
        }
        for cat in categories
    ]

@router.get("/{id}", response_model=VehicleOut)
def get_vehicle_details(id: str, db: Session = Depends(get_db)):
    vehicle = db.query(Vehicle).filter(Vehicle.id == id).first()
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found.")
    return format_vehicle_out(vehicle)
