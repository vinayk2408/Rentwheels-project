# RentWheels: Cloud-Based Vehicle Rental & Fleet Management System

[![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-009688.svg?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-18.3+-61DAFB.svg?logo=react&logoColor=black)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-5.2+-646CFF.svg?logo=vite&logoColor=white)](https://vitejs.dev/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4+-38B2AC.svg?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791.svg?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![SQLAlchemy](https://img.shields.io/badge/SQLAlchemy-2.0+-D71F00.svg)](https://www.sqlalchemy.org/)
[![Docker Compose](https://img.shields.io/badge/Docker-Compose-2496ED.svg?logo=docker&logoColor=white)](https://www.docker.com/)
[![Pytest](https://img.shields.io/badge/Tests-23%20Passed-brightgreen.svg?logo=pytest&logoColor=white)](https://pytest.org/)

---

## 1. Executive Summary & Architecture

**RentWheels** is an enterprise-grade automotive SaaS platform engineered to manage cloud vehicle rentals, transactional reservations, real-time availability validation, telematics fleet statuses, and administrative operational analytics.

Designed with an automotive SaaS aesthetic utilizing **Navy (`#0A192F` / `#0F172A`)**, **Electric Blue (`#2563EB`)**, crisp **White/Slate**, and subtle **Teal accents (`#0D9488`)**.

```mermaid
graph TD
    Client[React + Vite Frontend\nTailwind CSS + Lucide Icons]
    API[Python FastAPI REST API\nPydantic v2 + JWT Auth + RBAC]
    DB[(PostgreSQL / SQLite Database\nSQLAlchemy 2.0 ORM + Alembic)]
    SimulatedGateway[Simulated Payment Gateway\nMock Card Verification & 3D Secure]
    
    Client -->|REST Requests + Bearer Token| API
    API -->|SessionLocal + SELECT FOR UPDATE| DB
    API -->|Atomic Settlement Flow| SimulatedGateway
    SimulatedGateway -->|Confirm Transaction & Issue Receipt| API
```

---

## 2. Core Integrated Modules

### Module 1: User Authentication & Vehicle Management
- **Role-Based Access Control (RBAC)**: Distinguishes between `customer` and `admin` roles, enforcing route guards in frontend and dependency injection guards in FastAPI (`require_admin`, `get_current_user`).
- **Secure Credentials**: Passwords salted and hashed with `bcrypt`. Session state secured with signed JSON Web Tokens (JWT).
- **Driver Profile Management**: Customers manage legal full name, phone, residential address, verified driving license number, and expiration date.
- **Fleet Inventory CRUD**: Administrators create, edit, deactivate, or delete vehicles with rich attributes (make, model, year, category, transmission, fuel/powertrain, seats, mileage, daily rate, image, and tech feature tags).

### Module 2: Vehicle Booking & Payment Lifecycle
- **Real-Time Date Filtering**: Users select pickup and return dates; backend dynamically filters out any vehicle with an active or pending conflict.
- **Atomic Concurrency Protection**: Eliminates overlapping reservations via database transaction locking (`SELECT FOR UPDATE`), preventing double-bookings even under concurrent checkouts.
- **Transparent Financial Breakdown**: Base rate $\times$ days, optional Collision Damage Waiver ($+\$25/\text{day}$), Roadside Assistance ($+\$10/\text{day}$), platform service fee ($\$20.00$), and $10\%$ municipal tax.
- **Simulated Payment Gateway**: Safe sandbox checkout with instant test card provision (Visa, Mastercard, Decline test card), simulated banking delay, and instant reservation confirmation.
- **Downloadable & Printable Tax Receipts**: Generates itemized official digital receipts with printable stylesheet (`window.print()`).

### Module 3: Fleet Administration & Analytics Dashboard
- **No Hardcoded Stats**: Every metric on the dashboard is aggregated directly from database tables (`bookings`, `payments`, `vehicles`, `maintenance`).
- **Fleet Utilization Rate**: Dynamically calculated as:
  $$\text{Utilization} = \frac{\text{Rented Vehicles}}{\text{Operational Fleet}} \times 100\%$$
- **Overdue Rentals Tracking**: Proactively flags any active rental where `return_date < current_date` and `status == 'picked_up'`.
- **Maintenance Lifecycle**: Schedule repairs, assign technician notes and costs, automatically switch vehicle status to `maintenance`, and restore it to `available` upon job completion.
- **CSV Data Export**: One-click downloadable CSV reports for Bookings, Fleet, Revenue, and Maintenance.

---

## 3. Demo Credentials

The platform includes convenient 1-click **Demo Account** buttons in the navigation bar and on the login page:

| Role | Email | Password | Full Name | Access Level |
|---|---|---|---|---|
| **Admin** | `admin@rentwheels.com` | `AdminPassword123!` | Elena Rostova | Full Fleet Command Center, Maintenance, Bookings, Analytics |
| **Customer** | `customer@rentwheels.com` | `CustomerPassword123!` | Alex Morgan | Booking Checkout, Trips History, Profile, Receipts |

---

## 4. Quick Start & Run Instructions

### Option A: Docker Compose (Production Multi-Container)

Ensure Docker and Docker Compose are installed:

```bash
# 1. Clone or navigate to the project directory
cd rentwheels

# 2. Copy the environment variables template
cp .env.example .env

# 3. Start PostgreSQL, Backend, and Frontend containers
docker compose up --build -d

# 4. Open the application:
# Frontend: http://localhost:3000
# Backend API Docs: http://localhost:8000/api/docs
```

---

### Option B: Local Development (FastAPI + Vite)

#### 1. Backend Setup (FastAPI + SQLite/Postgres)
```bash
cd backend

# Create and activate virtual environment (optional)
python -m venv venv
# On Windows:
.\venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run migrations and seed database
alembic upgrade head
python -m app.seed_data

# Start backend server
uvicorn app.main:app --reload --port 8000
```
Backend will be available at `http://127.0.0.1:8000` with Swagger docs at `/api/docs`.

#### 2. Frontend Setup (React + Vite)
```bash
cd frontend

# Install node dependencies
npm install

# Start Vite dev server
npm run dev
```
Frontend will be available at `http://localhost:5173`.

---

## 5. Automated Testing Suite

### Backend Pytest Suite (23 Passing Tests)
Covers authentication, customer profiles, vehicle filters, quote formulas, overlapping booking rejection, simulated payment failures, admin RBAC guards, maintenance workflows, and CSV export:

```bash
cd backend
pytest -v
```

### Frontend Playwright End-to-End Tests
```bash
cd frontend
npx playwright test
```

---

## 6. REST API Reference

| Method | Endpoint | Description | Protected |
|---|---|---|---|
| `POST` | `/api/auth/register` | Register new customer account | No |
| `POST` | `/api/auth/login` | Authenticate and issue JWT token | No |
| `GET` | `/api/auth/me` | Fetch authenticated user profile | Yes |
| `PUT` | `/api/auth/profile` | Update contact & license details | Yes |
| `PUT` | `/api/auth/change-password` | Update account password | Yes |
| `GET` | `/api/vehicles/` | Search & filter fleet inventory | No |
| `GET` | `/api/vehicles/{id}` | Retrieve single vehicle specs | No |
| `POST` | `/api/bookings/quote` | Calculate real-time rental quote | No |
| `POST` | `/api/bookings/` | Create reservation (atomic concurrency lock) | Yes |
| `GET` | `/api/bookings/my-bookings` | List user's rental reservations | Yes |
| `POST` | `/api/bookings/{id}/cancel` | Cancel customer reservation | Yes |
| `POST` | `/api/payments/checkout` | Process simulated payment & confirm | Yes |
| `GET` | `/api/payments/receipt/{id}` | Retrieve printable tax receipt | Yes |
| `GET` | `/api/admin/analytics/dashboard`| Aggregate real-time fleet analytics | Admin |
| `POST` | `/api/admin/vehicles` | Add new vehicle to fleet | Admin |
| `PATCH`| `/api/admin/vehicles/{id}/status`| Toggle vehicle status | Admin |
| `GET` | `/api/admin/bookings` | Dispatch & filter all bookings | Admin |
| `PATCH`| `/api/admin/bookings/{id}/status`| Mark Picked Up / Returned | Admin |
| `GET` | `/api/admin/customers` | Directory of registered drivers | Admin |
| `GET` | `/api/admin/maintenance` | Fleet maintenance schedule | Admin |
| `POST` | `/api/admin/maintenance` | Log new technical repair job | Admin |
| `GET` | `/api/admin/analytics/export/csv` | Download CSV reports | Admin |

---

## 7. License & Compliance
Built as an educational automotive mobility SaaS system. Development and test transactions operate inside a simulated sandbox without real financial settlement.
