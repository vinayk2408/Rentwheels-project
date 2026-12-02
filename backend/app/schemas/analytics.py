from pydantic import BaseModel
from typing import List, Dict

class MetricSummary(BaseModel):
    total_revenue: float
    total_bookings: int
    active_rentals: int
    fleet_utilization_rate: float  # e.g., 68.5%
    total_vehicles: int
    available_vehicles: int
    maintenance_vehicles: int
    overdue_rentals_count: int
    total_customers: int

class MonthlyRevenuePoint(BaseModel):
    month: str  # "Jan", "Feb", etc. or "2026-01"
    revenue: float
    bookings_count: int

class CategoryRevenuePoint(BaseModel):
    category: str
    revenue: float
    percentage: float

class FleetStatusBreakdown(BaseModel):
    available: int
    rented: int
    maintenance: int
    inactive: int

class AnalyticsDashboard(BaseModel):
    metrics: MetricSummary
    monthly_revenue: List[MonthlyRevenuePoint]
    category_revenue: List[CategoryRevenuePoint]
    fleet_breakdown: FleetStatusBreakdown
