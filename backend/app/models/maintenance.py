import uuid
from datetime import datetime
from sqlalchemy import Column, String, Float, Text, DateTime, Date, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base

class Maintenance(Base):
    __tablename__ = "maintenance"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    vehicle_id = Column(String(36), ForeignKey("vehicles.id", ondelete="CASCADE"), nullable=False)
    service_type = Column(String(100), nullable=False)  # Oil Change, Brake Inspection, Tire Replacement, Engine Diagnostic, Routine Service
    description = Column(Text, nullable=False)
    cost = Column(Float, default=0.0, nullable=False)
    service_date = Column(Date, nullable=False)
    completed_date = Column(Date, nullable=True)
    status = Column(String(50), default="scheduled", nullable=False)  # scheduled, in_progress, completed
    technician_notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    vehicle = relationship("Vehicle", back_populates="maintenance_records")
