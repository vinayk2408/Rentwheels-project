import uuid
from datetime import datetime
from sqlalchemy import Column, String, Integer, Float, Text, DateTime
from sqlalchemy.orm import relationship
from app.database import Base

class Vehicle(Base):
    __tablename__ = "vehicles"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    make = Column(String(100), nullable=False)
    model = Column(String(100), nullable=False)
    year = Column(Integer, nullable=False)
    license_plate = Column(String(50), unique=True, index=True, nullable=False)
    category = Column(String(50), nullable=False)  # Sedan, SUV, Luxury, Electric, Sports, Van
    transmission = Column(String(50), default="Automatic", nullable=False)  # Automatic, Manual
    fuel_type = Column(String(50), default="Petrol", nullable=False)  # Petrol, Diesel, Electric, Hybrid
    seats = Column(Integer, default=5, nullable=False)
    mileage = Column(Integer, default=0, nullable=False)
    daily_rate = Column(Float, nullable=False)
    image_url = Column(String(500), nullable=False)
    features = Column(Text, default="[]", nullable=False)  # JSON-encoded array of feature strings
    status = Column(String(50), default="available", nullable=False)  # available, rented, maintenance, inactive
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    bookings = relationship("Booking", back_populates="vehicle", cascade="all, delete-orphan")
    maintenance_records = relationship("Maintenance", back_populates="vehicle", cascade="all, delete-orphan")
