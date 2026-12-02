import io
import csv
import json
import uuid
from typing import List, Optional
from datetime import date, datetime
from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session
from sqlalchemy import func, or_, desc

from app.database import get_db
from app.models.user import User
from app.models.vehicle import Vehicle
from app.models.booking import Booking
from app.models.payment import Payment
from app.models.maintenance import Maintenance
from app.schemas.vehicle import (
    VehicleCreate, VehicleUpdate, VehicleStatusUpdate, VehicleOut
)
from app.schemas.booking import BookingOut, BookingStatusUpdate
from app.schemas.maintenance import (
    MaintenanceCreate, MaintenanceUpdate, MaintenanceOut
)
from app.schemas.analytics import (
    AnalyticsDashboard, MetricSummary, MonthlyRevenuePoint,
    CategoryRevenuePoint, FleetStatusBreakdown
)
from app.utils.deps import require_admin
from app.routers.vehicles import format_vehicle_out
from app.routers.bookings import format_booking_out

router = APIRouter(prefix="/admin", tags=["Fleet Administration & Analytics"])

# ==========================================
# 1. VEHICLE MANAGEMENT
# ==========================================

@router.post("/vehicles", response_model=VehicleOut, status_code=status.HTTP_201_CREATED)
def admin_create_vehicle(
    v_in: VehicleCreate,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    existing = db.query(Vehicle).filter(Vehicle.license_plate == v_in.license_plate.upper().strip()).first()
    if existing:
        raise HTTPException(
            status_code=400,
            detail=f"Vehicle with license plate '{v_in.license_plate}' already exists in fleet."
        )

    features_json = json.dumps(v_in.features or [])
    new_vehicle = Vehicle(
        id=str(uuid.uuid4()),
        make=v_in.make,
        model=v_in.model,
        year=v_in.year,
        license_plate=v_in.license_plate.upper().strip(),
        category=v_in.category,
        transmission=v_in.transmission,
        fuel_type=v_in.fuel_type,
        seats=v_in.seats,
        mileage=v_in.mileage,
        daily_rate=v_in.daily_rate,
        image_url=v_in.image_url,
        features=features_json,
        status=v_in.status or "available",
        created_at=datetime.utcnow()
    )
    db.add(new_vehicle)
    db.commit()
    db.refresh(new_vehicle)
    return format_vehicle_out(new_vehicle)

@router.put("/vehicles/{id}", response_model=VehicleOut)
def admin_update_vehicle(
    id: str,
    v_in: VehicleUpdate,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    vehicle = db.query(Vehicle).filter(Vehicle.id == id).first()
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found.")

    update_data = v_in.dict(exclude_unset=True)
    if "features" in update_data and update_data["features"] is not None:
        vehicle.features = json.dumps(update_data["features"])
        del update_data["features"]

    if "license_plate" in update_data and update_data["license_plate"]:
        plate = update_data["license_plate"].upper().strip()
        existing = db.query(Vehicle).filter(Vehicle.license_plate == plate, Vehicle.id != id).first()
        if existing:
            raise HTTPException(status_code=400, detail="License plate is already in use by another vehicle.")
        vehicle.license_plate = plate
        del update_data["license_plate"]

    for key, value in update_data.items():
        setattr(vehicle, key, value)

    db.commit()
    db.refresh(vehicle)
    return format_vehicle_out(vehicle)

@router.patch("/vehicles/{id}/status", response_model=VehicleOut)
def admin_set_vehicle_status(
    id: str,
    status_in: VehicleStatusUpdate,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    valid_statuses = ["available", "rented", "maintenance", "inactive"]
    if status_in.status not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of {valid_statuses}")

    vehicle = db.query(Vehicle).filter(Vehicle.id == id).first()
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found.")

    vehicle.status = status_in.status
    db.commit()
    db.refresh(vehicle)
    return format_vehicle_out(vehicle)

@router.delete("/vehicles/{id}")
def admin_delete_vehicle(
    id: str,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    vehicle = db.query(Vehicle).filter(Vehicle.id == id).first()
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found.")

    # Check if vehicle has active bookings
    active_bookings = db.query(Booking).filter(
        Booking.vehicle_id == id,
        Booking.status.in_(["pending", "confirmed", "picked_up"])
    ).count()

    if active_bookings > 0:
        raise HTTPException(
            status_code=400,
            detail=f"Cannot delete vehicle: there are {active_bookings} active or pending bookings. Set status to 'inactive' instead."
        )

    db.delete(vehicle)
    db.commit()
    return {"message": "Vehicle successfully removed from fleet."}

# ==========================================
# 2. BOOKINGS MANAGEMENT
# ==========================================

@router.get("/bookings", response_model=List[BookingOut])
def admin_list_bookings(
    status_filter: Optional[str] = Query(None, alias="status"),
    search: Optional[str] = None,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    query = db.query(Booking).join(Vehicle).join(User)

    if status_filter and status_filter != "all":
        query = query.filter(Booking.status == status_filter)

    if search:
        search_filter = f"%{search}%"
        query = query.filter(
            or_(
                Booking.booking_reference.ilike(search_filter),
                User.full_name.ilike(search_filter),
                User.email.ilike(search_filter),
                Vehicle.make.ilike(search_filter),
                Vehicle.model.ilike(search_filter),
                Vehicle.license_plate.ilike(search_filter)
            )
        )

    bookings = query.order_by(Booking.created_at.desc()).all()
    return [format_booking_out(b) for b in bookings]

@router.patch("/bookings/{id}/status", response_model=BookingOut)
def admin_update_booking_status(
    id: str,
    status_in: BookingStatusUpdate,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    valid_statuses = ["pending", "confirmed", "picked_up", "returned", "cancelled"]
    if status_in.status not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"Status must be one of {valid_statuses}")

    booking = db.query(Booking).filter(Booking.id == id).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found.")

    booking.status = status_in.status
    booking.updated_at = datetime.utcnow()

    # Synchronize vehicle fleet status automatically
    vehicle = booking.vehicle
    if vehicle:
        if status_in.status == "picked_up":
            vehicle.status = "rented"
        elif status_in.status in ["returned", "cancelled"]:
            # Check if there are other current rentals for this vehicle
            other_active = db.query(Booking).filter(
                Booking.vehicle_id == vehicle.id,
                Booking.id != booking.id,
                Booking.status == "picked_up"
            ).count()
            if other_active == 0 and vehicle.status == "rented":
                vehicle.status = "available"

    db.commit()
    db.refresh(booking)
    return format_booking_out(booking)

# ==========================================
# 3. CUSTOMER MANAGEMENT
# ==========================================

@router.get("/customers")
def admin_list_customers(
    search: Optional[str] = None,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    query = db.query(User).filter(User.role == "customer")
    if search:
        search_filter = f"%{search}%"
        query = query.filter(
            or_(
                User.full_name.ilike(search_filter),
                User.email.ilike(search_filter),
                User.phone.ilike(search_filter),
                User.driving_license_number.ilike(search_filter)
            )
        )

    users = query.order_by(User.created_at.desc()).all()
    results = []

    for u in users:
        # Real-time statistics aggregation for customer
        bookings_count = db.query(Booking).filter(Booking.user_id == u.id).count()
        active_trips = db.query(Booking).filter(
            Booking.user_id == u.id, 
            Booking.status.in_(["confirmed", "picked_up"])
        ).count()
        total_spent = db.query(func.coalesce(func.sum(Payment.amount), 0.0)).filter(
            Payment.user_id == u.id,
            Payment.payment_status == "completed"
        ).scalar()

        results.append({
            "id": u.id,
            "email": u.email,
            "full_name": u.full_name,
            "phone": u.phone,
            "address": u.address,
            "driving_license_number": u.driving_license_number,
            "license_expiry": u.license_expiry.isoformat() if u.license_expiry else None,
            "is_active": u.is_active,
            "created_at": u.created_at,
            "total_bookings": bookings_count,
            "active_trips": active_trips,
            "total_spent": round(float(total_spent), 2)
        })

    return results

@router.patch("/customers/{id}/status")
def admin_toggle_customer_status(
    id: str,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(User.id == id, User.role == "customer").first()
    if not user:
        raise HTTPException(status_code=404, detail="Customer not found.")

    user.is_active = not user.is_active
    db.commit()
    db.refresh(user)
    return {
        "id": user.id,
        "is_active": user.is_active,
        "message": f"Customer account has been {'activated' if user.is_active else 'suspended'}."
    }

# ==========================================
# 4. FLEET MAINTENANCE MANAGEMENT
# ==========================================

@router.get("/maintenance", response_model=List[MaintenanceOut])
def admin_list_maintenance(
    status_filter: Optional[str] = None,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    query = db.query(Maintenance)
    if status_filter and status_filter != "all":
        query = query.filter(Maintenance.status == status_filter)

    records = query.order_by(Maintenance.service_date.desc()).all()
    results = []
    for r in records:
        results.append({
            "id": r.id,
            "vehicle_id": r.vehicle_id,
            "service_type": r.service_type,
            "description": r.description,
            "cost": r.cost,
            "service_date": r.service_date,
            "completed_date": r.completed_date,
            "status": r.status,
            "technician_notes": r.technician_notes,
            "created_at": r.created_at,
            "vehicle": format_vehicle_out(r.vehicle) if r.vehicle else None
        })
    return results

@router.post("/maintenance", response_model=MaintenanceOut, status_code=status.HTTP_201_CREATED)
def admin_create_maintenance(
    m_in: MaintenanceCreate,
    set_vehicle_maintenance: bool = True,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    vehicle = db.query(Vehicle).filter(Vehicle.id == m_in.vehicle_id).first()
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found.")

    new_record = Maintenance(
        id=str(uuid.uuid4()),
        vehicle_id=m_in.vehicle_id,
        service_type=m_in.service_type,
        description=m_in.description,
        cost=m_in.cost,
        service_date=m_in.service_date,
        completed_date=m_in.completed_date,
        status=m_in.status,
        technician_notes=m_in.technician_notes,
        created_at=datetime.utcnow()
    )
    db.add(new_record)

    if set_vehicle_maintenance and m_in.status in ["scheduled", "in_progress"]:
        vehicle.status = "maintenance"

    db.commit()
    db.refresh(new_record)
    return {
        "id": new_record.id,
        "vehicle_id": new_record.vehicle_id,
        "service_type": new_record.service_type,
        "description": new_record.description,
        "cost": new_record.cost,
        "service_date": new_record.service_date,
        "completed_date": new_record.completed_date,
        "status": new_record.status,
        "technician_notes": new_record.technician_notes,
        "created_at": new_record.created_at,
        "vehicle": format_vehicle_out(vehicle)
    }

@router.patch("/maintenance/{id}", response_model=MaintenanceOut)
def admin_update_maintenance(
    id: str,
    m_in: MaintenanceUpdate,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    record = db.query(Maintenance).filter(Maintenance.id == id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Maintenance log not found.")

    update_dict = m_in.dict(exclude_unset=True)
    for k, v in update_dict.items():
        setattr(record, k, v)

    # If completed, revert vehicle status to available if currently under maintenance
    if m_in.status == "completed":
        if not record.completed_date:
            record.completed_date = date.today()
        vehicle = record.vehicle
        if vehicle and vehicle.status == "maintenance":
            vehicle.status = "available"

    db.commit()
    db.refresh(record)
    return {
        "id": record.id,
        "vehicle_id": record.vehicle_id,
        "service_type": record.service_type,
        "description": record.description,
        "cost": record.cost,
        "service_date": record.service_date,
        "completed_date": record.completed_date,
        "status": record.status,
        "technician_notes": record.technician_notes,
        "created_at": record.created_at,
        "vehicle": format_vehicle_out(record.vehicle) if record.vehicle else None
    }

# ==========================================
# 5. REAL-TIME ANALYTICS (NO HARDCODING)
# ==========================================

@router.get("/analytics/dashboard", response_model=AnalyticsDashboard)
def get_analytics_dashboard(
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    today = date.today()

    # 1. Total revenue (sum of completed payments)
    total_rev = db.query(func.coalesce(func.sum(Payment.amount), 0.0)).filter(
        Payment.payment_status == "completed"
    ).scalar()

    # 2. Total bookings
    total_bookings = db.query(Booking).count()

    # 3. Active rentals (picked_up)
    active_rentals = db.query(Booking).filter(Booking.status == "picked_up").count()

    # 4. Overdue rentals: picked_up and end_date < today
    overdue_count = db.query(Booking).filter(
        Booking.status == "picked_up",
        Booking.end_date < today
    ).count()

    # 5. Fleet counts
    total_vehicles = db.query(Vehicle).count()
    available_vehicles = db.query(Vehicle).filter(Vehicle.status == "available").count()
    rented_vehicles = db.query(Vehicle).filter(Vehicle.status == "rented").count()
    maintenance_vehicles = db.query(Vehicle).filter(Vehicle.status == "maintenance").count()
    inactive_vehicles = db.query(Vehicle).filter(Vehicle.status == "inactive").count()

    operational_fleet = total_vehicles - inactive_vehicles
    utilization_rate = 0.0
    if operational_fleet > 0:
        utilization_rate = round((rented_vehicles / operational_fleet) * 100, 1)

    # 6. Customers count
    total_customers = db.query(User).filter(User.role == "customer").count()

    metrics = MetricSummary(
        total_revenue=round(float(total_rev), 2),
        total_bookings=total_bookings,
        active_rentals=active_rentals,
        fleet_utilization_rate=utilization_rate,
        total_vehicles=total_vehicles,
        available_vehicles=available_vehicles,
        maintenance_vehicles=maintenance_vehicles,
        overdue_rentals_count=overdue_count,
        total_customers=total_customers
    )

    # 7. Monthly Revenue aggregation
    # Group payments by month
    monthly_payments = db.query(
        func.strftime("%Y-%m", Payment.paid_at).label("month") if db.bind.dialect.name == "sqlite"
        else func.to_char(Payment.paid_at, "YYYY-MM").label("month"),
        func.sum(Payment.amount).label("revenue"),
        func.count(Payment.id).label("count")
    ).filter(
        Payment.payment_status == "completed"
    ).group_by("month").order_by("month").limit(12).all()

    monthly_revenue_list = [
        MonthlyRevenuePoint(
            month=str(row[0]),
            revenue=round(float(row[1]), 2),
            bookings_count=int(row[2])
        )
        for row in monthly_payments
    ]

    # If no payments yet, provide empty or current month with 0
    if not monthly_revenue_list:
        monthly_revenue_list = [
            MonthlyRevenuePoint(month=today.strftime("%Y-%m"), revenue=0.0, bookings_count=0)
        ]

    # 8. Category Revenue breakdown
    cat_query = db.query(
        Vehicle.category,
        func.coalesce(func.sum(Payment.amount), 0.0).label("cat_revenue")
    ).join(Booking, Booking.vehicle_id == Vehicle.id).join(Payment, Payment.booking_id == Booking.id).filter(
        Payment.payment_status == "completed"
    ).group_by(Vehicle.category).all()

    total_cat_rev = sum(float(c[1]) for c in cat_query)
    category_revenue_list = []
    for cat_name, rev in cat_query:
        rev_val = round(float(rev), 2)
        pct = round((rev_val / total_cat_rev * 100), 1) if total_cat_rev > 0 else 0.0
        category_revenue_list.append(CategoryRevenuePoint(
            category=cat_name,
            revenue=rev_val,
            percentage=pct
        ))

    # 9. Fleet status breakdown
    fleet_breakdown = FleetStatusBreakdown(
        available=available_vehicles,
        rented=rented_vehicles,
        maintenance=maintenance_vehicles,
        inactive=inactive_vehicles
    )

    return AnalyticsDashboard(
        metrics=metrics,
        monthly_revenue=monthly_revenue_list,
        category_revenue=category_revenue_list,
        fleet_breakdown=fleet_breakdown
    )

@router.get("/analytics/export/csv")
def export_csv_report(
    report_type: str = Query("bookings", pattern="^(bookings|fleet|revenue|maintenance)$"),
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    output = io.StringIO()
    writer = csv.writer(output)

    if report_type == "bookings":
        writer.writerow([
            "Booking Reference", "Customer Name", "Customer Email", "Vehicle", 
            "License Plate", "Pickup Date", "Return Date", "Days", "Total Price", "Status", "Created At"
        ])
        bookings = db.query(Booking).join(User).join(Vehicle).order_by(desc(Booking.created_at)).all()
        for b in bookings:
            writer.writerow([
                b.booking_reference, b.user.full_name, b.user.email,
                f"{b.vehicle.year} {b.vehicle.make} {b.vehicle.model}",
                b.vehicle.license_plate, b.start_date.isoformat(), b.end_date.isoformat(),
                b.total_days, f"${b.total_price:.2f}", b.status, b.created_at.isoformat()
            ])

    elif report_type == "fleet":
        writer.writerow([
            "License Plate", "Make", "Model", "Year", "Category", 
            "Transmission", "Fuel", "Seats", "Daily Rate", "Mileage", "Status"
        ])
        vehicles = db.query(Vehicle).order_by(Vehicle.make.asc()).all()
        for v in vehicles:
            writer.writerow([
                v.license_plate, v.make, v.model, v.year, v.category,
                v.transmission, v.fuel_type, v.seats, f"${v.daily_rate:.2f}", v.mileage, v.status
            ])

    elif report_type == "revenue":
        writer.writerow([
            "Transaction ID", "Booking Reference", "Customer", "Amount", 
            "Currency", "Payment Method", "Status", "Date"
        ])
        payments = db.query(Payment).join(Booking).join(User).order_by(desc(Payment.paid_at)).all()
        for p in payments:
            writer.writerow([
                p.transaction_id, p.booking.booking_reference, p.user.full_name,
                f"${p.amount:.2f}", p.currency, p.payment_method, p.payment_status, p.paid_at.isoformat()
            ])

    elif report_type == "maintenance":
        writer.writerow([
            "Vehicle", "License Plate", "Service Type", "Description", 
            "Cost", "Service Date", "Completed Date", "Status", "Technician Notes"
        ])
        records = db.query(Maintenance).join(Vehicle).order_by(desc(Maintenance.service_date)).all()
        for m in records:
            writer.writerow([
                f"{m.vehicle.year} {m.vehicle.make} {m.vehicle.model}",
                m.vehicle.license_plate, m.service_type, m.description,
                f"${m.cost:.2f}", m.service_date.isoformat(),
                m.completed_date.isoformat() if m.completed_date else "N/A",
                m.status, m.technician_notes or "N/A"
            ])

    output.seek(0)
    filename = f"rentwheels_{report_type}_report_{date.today().isoformat()}.csv"
    return Response(
        content=output.getvalue(),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )
