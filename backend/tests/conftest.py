import pytest
from datetime import date, datetime, timedelta
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database import Base, get_db
from app.main import app
from app.models.user import User
from app.models.vehicle import Vehicle
from app.models.booking import Booking
from app.models.payment import Payment
from app.models.maintenance import Maintenance
from app.utils.security import get_password_hash, create_access_token

# Use an in-memory SQLite database with StaticPool for testing
SQLALCHEMY_DATABASE_URL = "sqlite:///:memory:"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

@pytest.fixture(scope="function")
def db_session():
    Base.metadata.create_all(bind=engine)
    session = TestingSessionLocal()
    try:
        yield session
    finally:
        session.close()
        Base.metadata.drop_all(bind=engine)

@pytest.fixture(scope="function")
def client(db_session):
    def override_get_db():
        try:
            yield db_session
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()

@pytest.fixture(scope="function")
def admin_user(db_session):
    admin = User(
        id="admin-uuid-1",
        email="test_admin@rentwheels.com",
        hashed_password=get_password_hash("AdminPass123!"),
        full_name="Admin Test User",
        role="admin",
        is_active=True,
        created_at=datetime.utcnow()
    )
    db_session.add(admin)
    db_session.commit()
    db_session.refresh(admin)
    return admin

@pytest.fixture(scope="function")
def customer_user(db_session):
    cust = User(
        id="cust-uuid-1",
        email="test_customer@rentwheels.com",
        hashed_password=get_password_hash("CustPass123!"),
        full_name="Customer Test User",
        role="customer",
        is_active=True,
        phone="+1234567890",
        driving_license_number="DL-TEST-1234",
        license_expiry=date(2028, 1, 1),
        created_at=datetime.utcnow()
    )
    db_session.add(cust)
    db_session.commit()
    db_session.refresh(cust)
    return cust

@pytest.fixture(scope="function")
def admin_token(admin_user):
    return create_access_token({"sub": admin_user.id, "role": admin_user.role})

@pytest.fixture(scope="function")
def customer_token(customer_user):
    return create_access_token({"sub": customer_user.id, "role": customer_user.role})

@pytest.fixture(scope="function")
def sample_vehicle(db_session):
    veh = Vehicle(
        id="veh-uuid-1",
        make="Tesla",
        model="Model 3",
        year=2024,
        license_plate="TEST-EV-01",
        category="Electric",
        transmission="Automatic",
        fuel_type="Electric",
        seats=5,
        mileage=5000,
        daily_rate=100.0,
        image_url="https://images.unsplash.com/photo-1560958089-b8a1929cea89",
        features='["Autopilot", "Long Range"]',
        status="available",
        created_at=datetime.utcnow()
    )
    db_session.add(veh)
    db_session.commit()
    db_session.refresh(veh)
    return veh
