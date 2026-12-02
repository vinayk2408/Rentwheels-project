import json
import uuid
from datetime import date, datetime, timedelta
from app.database import SessionLocal, Base, engine
from app.models.user import User
from app.models.vehicle import Vehicle
from app.models.booking import Booking
from app.models.payment import Payment
from app.models.maintenance import Maintenance
from app.utils.security import get_password_hash

def seed_all():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        # Check if already seeded
        admin_exists = db.query(User).filter(User.email == "admin@rentwheels.com").first()
        if admin_exists:
            print("Database already contains seed data. Skipping...")
            return

        print("Seeding RentWheels database with realistic production-style data...")

        # 1. Users
        admin_user = User(
            id=str(uuid.uuid4()),
            email="admin@rentwheels.com",
            hashed_password=get_password_hash("AdminPassword123!"),
            full_name="Elena Rostova (Fleet Director)",
            role="admin",
            phone="+1 (555) 987-6543",
            address="742 Evergreen Terrace, New York, NY",
            driving_license_number="DL-NY-90214",
            license_expiry=date(2029, 5, 20),
            is_active=True,
            created_at=datetime.utcnow() - timedelta(days=60)
        )

        customer1 = User(
            id=str(uuid.uuid4()),
            email="customer@rentwheels.com",
            hashed_password=get_password_hash("CustomerPassword123!"),
            full_name="Alex Morgan",
            role="customer",
            phone="+1 (555) 234-5678",
            address="100 Silicon Way, San Francisco, CA",
            driving_license_number="DL-CA-449102",
            license_expiry=date(2028, 11, 15),
            is_active=True,
            created_at=datetime.utcnow() - timedelta(days=45)
        )

        customer2 = User(
            id=str(uuid.uuid4()),
            email="sarah.jenkins@example.com",
            hashed_password=get_password_hash("CustomerPassword123!"),
            full_name="Sarah Jenkins",
            role="customer",
            phone="+1 (555) 345-6789",
            address="45 Ocean Ave, Miami, FL",
            driving_license_number="DL-FL-882190",
            license_expiry=date(2027, 8, 10),
            is_active=True,
            created_at=datetime.utcnow() - timedelta(days=30)
        )

        customer3 = User(
            id=str(uuid.uuid4()),
            email="david.kim@example.com",
            hashed_password=get_password_hash("CustomerPassword123!"),
            full_name="David Kim",
            role="customer",
            phone="+1 (555) 876-5432",
            address="220 Lake Shore Dr, Chicago, IL",
            driving_license_number="DL-IL-339102",
            license_expiry=date(2028, 4, 18),
            is_active=True,
            created_at=datetime.utcnow() - timedelta(days=20)
        )

        db.add_all([admin_user, customer1, customer2, customer3])
        db.commit()

        # 2. Vehicles
        vehicles_data = [
            {
                "make": "Tesla",
                "model": "Model 3 Long Range",
                "year": 2024,
                "license_plate": "EV-902-TS",
                "category": "Electric",
                "transmission": "Automatic",
                "fuel_type": "Electric",
                "seats": 5,
                "mileage": 8200,
                "daily_rate": 95.0,
                "image_url": "https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&w=1200&q=80",
                "features": ["Autopilot", "Long Range 358mi", "15-inch Touchscreen", "Heated Seats", "Wireless Charging"],
                "status": "available"
            },
            {
                "make": "BMW",
                "model": "X5 xDrive40i",
                "year": 2024,
                "license_plate": "LUX-441-BM",
                "category": "Luxury",
                "transmission": "Automatic",
                "fuel_type": "Petrol",
                "seats": 5,
                "mileage": 14500,
                "daily_rate": 145.0,
                "image_url": "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1200&q=80",
                "features": ["Panoramic Sunroof", "Harman Kardon Audio", "Leather Interior", "Head-Up Display", "AWD"],
                "status": "rented"
            },
            {
                "make": "Porsche",
                "model": "911 Carrera S",
                "year": 2024,
                "license_plate": "SPD-911-PR",
                "category": "Sports",
                "transmission": "Automatic",
                "fuel_type": "Petrol",
                "seats": 4,
                "mileage": 5100,
                "daily_rate": 280.0,
                "image_url": "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80",
                "features": ["Sport Chrono Package", "443 HP Twin-Turbo", "PASM Suspension", "Bose Surround", "Launch Control"],
                "status": "available"
            },
            {
                "make": "Mercedes-Benz",
                "model": "S-Class S580",
                "year": 2024,
                "license_plate": "VIP-777-MB",
                "category": "Luxury",
                "transmission": "Automatic",
                "fuel_type": "Hybrid",
                "seats": 5,
                "mileage": 9400,
                "daily_rate": 260.0,
                "image_url": "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=1200&q=80",
                "features": ["Burmester 3D Audio", "Executive Rear Seating", "Air Balance Fragrance", "Night Vision", "MBUX"],
                "status": "available"
            },
            {
                "make": "Ford",
                "model": "Mustang GT Fastback",
                "year": 2023,
                "license_plate": "MUS-500-GT",
                "category": "Sports",
                "transmission": "Automatic",
                "fuel_type": "Petrol",
                "seats": 4,
                "mileage": 16200,
                "daily_rate": 115.0,
                "image_url": "https://images.unsplash.com/photo-1584345604476-8ec5e12e42dd?auto=format&fit=crop&w=1200&q=80",
                "features": ["5.0L V8 Coyote", "Active Valve Exhaust", "Brembo Brakes", "B&O Sound", "Track Apps"],
                "status": "available"
            },
            {
                "make": "Toyota",
                "model": "RAV4 Hybrid XSE",
                "year": 2024,
                "license_plate": "ECO-108-TY",
                "category": "SUV",
                "transmission": "Automatic",
                "fuel_type": "Hybrid",
                "seats": 5,
                "mileage": 12800,
                "daily_rate": 78.0,
                "image_url": "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?auto=format&fit=crop&w=1200&q=80",
                "features": ["40 MPG Hybrid", "All-Wheel Drive", "Apple CarPlay & Android Auto", "Blind Spot Monitor", "Roof Rails"],
                "status": "available"
            },
            {
                "make": "Audi",
                "model": "A4 Quattro Prestige",
                "year": 2023,
                "license_plate": "AUD-420-QT",
                "category": "Sedan",
                "transmission": "Automatic",
                "fuel_type": "Petrol",
                "seats": 5,
                "mileage": 19400,
                "daily_rate": 85.0,
                "image_url": "https://images.unsplash.com/photo-1606152421802-db97b9c7a11b?auto=format&fit=crop&w=1200&q=80",
                "features": ["Virtual Cockpit", "Bang & Olufsen 3D", "Quattro AWD", "Matrix LED Headlights", "Adaptive Cruise"],
                "status": "maintenance"
            },
            {
                "make": "Chevrolet",
                "model": "Tahoe Premier",
                "year": 2023,
                "license_plate": "SUV-880-CH",
                "category": "SUV",
                "transmission": "Automatic",
                "fuel_type": "Petrol",
                "seats": 7,
                "mileage": 24000,
                "daily_rate": 138.0,
                "image_url": "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80",
                "features": ["3rd Row Seating", "Rear Seat Entertainment", "Bose 10-Speaker", "Hands-Free Power Liftgate", "Towing Package"],
                "status": "available"
            },
            {
                "make": "Hyundai",
                "model": "Ioniq 5 Limited",
                "year": 2024,
                "license_plate": "ION-550-HY",
                "category": "Electric",
                "transmission": "Automatic",
                "fuel_type": "Electric",
                "seats": 5,
                "mileage": 7300,
                "daily_rate": 92.0,
                "image_url": "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=1200&q=80",
                "features": ["Ultra-Fast 350kW Charging", "Vehicle-to-Load (V2L)", "Vision Roof", "AR Head-Up Display", "AWD"],
                "status": "available"
            },
            {
                "make": "Honda",
                "model": "Civic Touring",
                "year": 2023,
                "license_plate": "SED-331-HD",
                "category": "Sedan",
                "transmission": "Automatic",
                "fuel_type": "Petrol",
                "seats": 5,
                "mileage": 21500,
                "daily_rate": 58.0,
                "image_url": "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=1200&q=80",
                "features": ["Honda Sensing Suite", "Wireless Apple CarPlay", "Bose Audio", "Leather Trimming", "38 MPG"],
                "status": "available"
            },
            {
                "make": "Ford",
                "model": "Transit 350 Passenger Van",
                "year": 2023,
                "license_plate": "VAN-990-FD",
                "category": "Van",
                "transmission": "Automatic",
                "fuel_type": "Diesel",
                "seats": 12,
                "mileage": 31000,
                "daily_rate": 115.0,
                "image_url": "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80",
                "features": ["12 Passenger Capacity", "High Roof Walk-In", "Dual A/C Zones", "Rear Camera", "Luggage Cargo Space"],
                "status": "available"
            },
            {
                "make": "Land Rover",
                "model": "Range Rover Sport Dynamic",
                "year": 2024,
                "license_plate": "RVR-808-LR",
                "category": "Luxury",
                "transmission": "Automatic",
                "fuel_type": "Hybrid",
                "seats": 5,
                "mileage": 10500,
                "daily_rate": 220.0,
                "image_url": "https://images.unsplash.com/photo-1508974239320-0a029497e820?auto=format&fit=crop&w=1200&q=80",
                "features": ["Dynamic Air Suspension", "Terrain Response 2", "Meridian 3D Sound", "Pixel LED Lights", "Pivi Pro"],
                "status": "available"
            }
        ]

        created_vehicles = []
        for v in vehicles_data:
            veh = Vehicle(
                id=str(uuid.uuid4()),
                make=v["make"],
                model=v["model"],
                year=v["year"],
                license_plate=v["license_plate"],
                category=v["category"],
                transmission=v["transmission"],
                fuel_type=v["fuel_type"],
                seats=v["seats"],
                mileage=v["mileage"],
                daily_rate=v["daily_rate"],
                image_url=v["image_url"],
                features=json.dumps(v["features"]),
                status=v["status"],
                created_at=datetime.utcnow() - timedelta(days=60)
            )
            db.add(veh)
            created_vehicles.append(veh)

        db.commit()

        # 3. Seed Bookings & Payments
        # Booking 1: Past completed booking for Alex Morgan
        b1_days = 4
        b1_rate = created_vehicles[0].daily_rate  # Tesla Model 3 ($95)
        b1_sub = b1_rate * b1_days
        b1_ins = 25.0 * b1_days
        b1_tax = round((b1_sub + b1_ins + 20.0) * 0.10, 2)
        b1_tot = b1_sub + b1_ins + 20.0 + b1_tax

        booking1 = Booking(
            id=str(uuid.uuid4()),
            booking_reference=f"RW-{datetime.utcnow().year}-9841A",
            user_id=customer1.id,
            vehicle_id=created_vehicles[0].id,
            start_date=date.today() - timedelta(days=20),
            end_date=date.today() - timedelta(days=16),
            total_days=b1_days,
            daily_rate=b1_rate,
            subtotal=b1_sub,
            insurance_fee=b1_ins,
            roadside_assistance_fee=0.0,
            service_fee=20.0,
            tax_amount=b1_tax,
            total_price=b1_tot,
            status="returned",
            notes="Business conference rental in Bay Area.",
            created_at=datetime.utcnow() - timedelta(days=25)
        )
        db.add(booking1)
        db.commit()

        p1 = Payment(
            id=str(uuid.uuid4()),
            transaction_id="TXN-2026-9841A-SETTLED",
            booking_id=booking1.id,
            user_id=customer1.id,
            amount=b1_tot,
            currency="USD",
            payment_method="Credit Card",
            payment_status="completed",
            card_last4="4242",
            card_brand="Visa",
            paid_at=datetime.utcnow() - timedelta(days=25)
        )
        db.add(p1)

        # Booking 2: Active rental (picked_up) for Sarah Jenkins (BMW X5)
        b2_days = 5
        b2_rate = created_vehicles[1].daily_rate  # BMW X5 ($145)
        b2_sub = b2_rate * b2_days
        b2_ins = 25.0 * b2_days
        b2_road = 10.0 * b2_days
        b2_tax = round((b2_sub + b2_ins + b2_road + 20.0) * 0.10, 2)
        b2_tot = b2_sub + b2_ins + b2_road + 20.0 + b2_tax

        booking2 = Booking(
            id=str(uuid.uuid4()),
            booking_reference=f"RW-{datetime.utcnow().year}-8822B",
            user_id=customer2.id,
            vehicle_id=created_vehicles[1].id,
            start_date=date.today() - timedelta(days=2),
            end_date=date.today() + timedelta(days=3),
            total_days=b2_days,
            daily_rate=b2_rate,
            subtotal=b2_sub,
            insurance_fee=b2_ins,
            roadside_assistance_fee=b2_road,
            service_fee=20.0,
            tax_amount=b2_tax,
            total_price=b2_tot,
            status="picked_up",
            notes="Family weekend getaway trip.",
            created_at=datetime.utcnow() - timedelta(days=5)
        )
        db.add(booking2)
        db.commit()

        p2 = Payment(
            id=str(uuid.uuid4()),
            transaction_id="TXN-2026-8822B-SETTLED",
            booking_id=booking2.id,
            user_id=customer2.id,
            amount=b2_tot,
            currency="USD",
            payment_method="Apple Pay",
            payment_status="completed",
            card_last4="8810",
            card_brand="MasterCard",
            paid_at=datetime.utcnow() - timedelta(days=5)
        )
        db.add(p2)

        # Booking 3: Upcoming confirmed booking for David Kim (Porsche 911)
        b3_days = 3
        b3_rate = created_vehicles[2].daily_rate  # Porsche 911 ($280)
        b3_sub = b3_rate * b3_days
        b3_ins = 25.0 * b3_days
        b3_tax = round((b3_sub + b3_ins + 20.0) * 0.10, 2)
        b3_tot = b3_sub + b3_ins + 20.0 + b3_tax

        booking3 = Booking(
            id=str(uuid.uuid4()),
            booking_reference=f"RW-{datetime.utcnow().year}-7711C",
            user_id=customer3.id,
            vehicle_id=created_vehicles[2].id,
            start_date=date.today() + timedelta(days=5),
            end_date=date.today() + timedelta(days=8),
            total_days=b3_days,
            daily_rate=b3_rate,
            subtotal=b3_sub,
            insurance_fee=b3_ins,
            roadside_assistance_fee=0.0,
            service_fee=20.0,
            tax_amount=b3_tax,
            total_price=b3_tot,
            status="confirmed",
            notes="Anniversary celebration coastal highway drive.",
            created_at=datetime.utcnow() - timedelta(days=2)
        )
        db.add(booking3)
        db.commit()

        p3 = Payment(
            id=str(uuid.uuid4()),
            transaction_id="TXN-2026-7711C-SETTLED",
            booking_id=booking3.id,
            user_id=customer3.id,
            amount=b3_tot,
            currency="USD",
            payment_method="Credit Card",
            payment_status="completed",
            card_last4="1092",
            card_brand="American Express",
            paid_at=datetime.utcnow() - timedelta(days=2)
        )
        db.add(p3)

        # 4. Fleet Maintenance Records
        m1 = Maintenance(
            id=str(uuid.uuid4()),
            vehicle_id=created_vehicles[6].id,  # Audi A4 (currently in maintenance)
            service_type="Brake Inspection & Pad Replacement",
            description="Front brake pads worn below 3mm threshold. Replacing with OEM ceramic rotors and pads.",
            cost=420.00,
            service_date=date.today() - timedelta(days=1),
            completed_date=None,
            status="in_progress",
            technician_notes="Pads ordered from distributor; installation in progress at bay 3.",
            created_at=datetime.utcnow() - timedelta(days=1)
        )

        m2 = Maintenance(
            id=str(uuid.uuid4()),
            vehicle_id=created_vehicles[0].id,  # Tesla Model 3
            service_type="Routine Inspection & Cabin Filter",
            description="Annual 20-point EV safety inspection, tire rotation and HEPA filter replacement.",
            cost=145.00,
            service_date=date.today() - timedelta(days=40),
            completed_date=date.today() - timedelta(days=39),
            status="completed",
            technician_notes="Battery health measured at 98.4%. All systems nominal.",
            created_at=datetime.utcnow() - timedelta(days=40)
        )

        m3 = Maintenance(
            id=str(uuid.uuid4()),
            vehicle_id=created_vehicles[7].id,  # Chevrolet Tahoe
            service_type="Oil Change & Fluid Top-Up",
            description="Synthetic motor oil change (8 quarts 0W-20), new oil filter, washer fluid and coolant top up.",
            cost=98.50,
            service_date=date.today() - timedelta(days=15),
            completed_date=date.today() - timedelta(days=15),
            status="completed",
            technician_notes="Engine running smoothly. Next service due at 30,000 miles.",
            created_at=datetime.utcnow() - timedelta(days=15)
        )

        db.add_all([m1, m2, m3])
        db.commit()

        print("Database successfully seeded with realistic fleet, users, bookings, payments and maintenance records!")

    finally:
        db.close()

if __name__ == "__main__":
    seed_all()
