from datetime import date, timedelta

def test_admin_rbac_forbidden_for_customer(client, customer_token):
    # Customer tries to access admin analytics
    res = client.get(
        "/api/admin/analytics/dashboard",
        headers={"Authorization": f"Bearer {customer_token}"}
    )
    assert res.status_code == 403

def test_admin_vehicle_crud(client, admin_token):
    # 1. Create vehicle
    res_create = client.post(
        "/api/admin/vehicles",
        json={
            "make": "Audi",
            "model": "RS6 Avant",
            "year": 2024,
            "license_plate": "RS6-FAST",
            "category": "Sports",
            "transmission": "Automatic",
            "fuel_type": "Petrol",
            "seats": 5,
            "mileage": 1200,
            "daily_rate": 220.0,
            "image_url": "https://example.com/rs6.jpg",
            "features": ["Twin-Turbo V8", "Quattro"]
        },
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert res_create.status_code == 201
    veh_id = res_create.json()["id"]

    # 2. Update vehicle
    res_update = client.put(
        f"/api/admin/vehicles/{veh_id}",
        json={"daily_rate": 240.0, "mileage": 1500},
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert res_update.status_code == 200
    assert res_update.json()["daily_rate"] == 240.0

    # 3. Change status
    res_status = client.patch(
        f"/api/admin/vehicles/{veh_id}/status",
        json={"status": "maintenance"},
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert res_status.status_code == 200
    assert res_status.json()["status"] == "maintenance"

    # 4. Delete vehicle
    res_del = client.delete(
        f"/api/admin/vehicles/{veh_id}",
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert res_del.status_code == 200

def test_admin_maintenance_workflow(client, admin_token, sample_vehicle):
    # Log maintenance
    res = client.post(
        "/api/admin/maintenance",
        json={
            "vehicle_id": sample_vehicle.id,
            "service_type": "Oil Change",
            "description": "Routine synthetic oil replacement",
            "cost": 120.0,
            "service_date": date.today().isoformat(),
            "status": "in_progress"
        },
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert res.status_code == 201
    m_id = res.json()["id"]

    # Verify vehicle status switched to maintenance
    res_v = client.get(f"/api/vehicles/{sample_vehicle.id}")
    assert res_v.json()["status"] == "maintenance"

    # Complete maintenance
    res_comp = client.patch(
        f"/api/admin/maintenance/{m_id}",
        json={"status": "completed"},
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert res_comp.status_code == 200

    # Verify vehicle status reverted to available
    res_v2 = client.get(f"/api/vehicles/{sample_vehicle.id}")
    assert res_v2.json()["status"] == "available"

def test_admin_analytics_dashboard(client, admin_token, sample_vehicle, customer_user, customer_token):
    # Book & pay to generate revenue
    start = (date.today() + timedelta(days=5)).isoformat()
    end = (date.today() + timedelta(days=7)).isoformat()

    res_b = client.post(
        "/api/bookings/",
        json={
            "vehicle_id": sample_vehicle.id,
            "start_date": start,
            "end_date": end
        },
        headers={"Authorization": f"Bearer {customer_token}"}
    )
    b_id = res_b.json()["id"]

    client.post(
        "/api/payments/checkout",
        json={
            "booking_id": b_id,
            "payment_method": "Credit Card",
            "card_number": "4242 4242 4242 4242"
        },
        headers={"Authorization": f"Bearer {customer_token}"}
    )

    # Fetch admin analytics dashboard
    res_dash = client.get(
        "/api/admin/analytics/dashboard",
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert res_dash.status_code == 200
    data = res_dash.json()
    metrics = data["metrics"]
    assert metrics["total_revenue"] > 0
    assert metrics["total_bookings"] >= 1
    assert metrics["total_vehicles"] >= 1
    assert "monthly_revenue" in data
    assert "category_revenue" in data
    assert "fleet_breakdown" in data

def test_admin_export_csv(client, admin_token):
    for r_type in ["bookings", "fleet", "revenue", "maintenance"]:
        res = client.get(
            f"/api/admin/analytics/export/csv?report_type={r_type}",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert res.status_code == 200
        assert "text/csv" in res.headers["content-type"]
