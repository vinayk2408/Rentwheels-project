from datetime import date, timedelta

def test_booking_quote(client, sample_vehicle):
    start = (date.today() + timedelta(days=2)).isoformat()
    end = (date.today() + timedelta(days=5)).isoformat()

    res = client.post("/api/bookings/quote", json={
        "vehicle_id": sample_vehicle.id,
        "start_date": start,
        "end_date": end,
        "include_insurance": True,
        "include_roadside": False
    })
    assert res.status_code == 200
    data = res.json()
    assert data["total_days"] == 3
    assert data["daily_rate"] == 100.0
    assert data["subtotal"] == 300.0
    assert data["insurance_fee"] == 75.0
    assert data["is_available"] is True

def test_booking_creation_and_overlap_rejection(client, sample_vehicle, customer_token):
    start = (date.today() + timedelta(days=10)).isoformat()
    end = (date.today() + timedelta(days=14)).isoformat()

    # 1. Create first valid booking
    res1 = client.post(
        "/api/bookings/",
        json={
            "vehicle_id": sample_vehicle.id,
            "start_date": start,
            "end_date": end,
            "include_insurance": True
        },
        headers={"Authorization": f"Bearer {customer_token}"}
    )
    assert res1.status_code == 201
    booking1 = res1.json()
    assert booking1["status"] == "pending"
    assert booking1["total_days"] == 4

    # 2. Attempt to create an overlapping booking for the exact same vehicle
    # Overlap starts within the existing range
    overlap_start = (date.today() + timedelta(days=12)).isoformat()
    overlap_end = (date.today() + timedelta(days=16)).isoformat()

    res2 = client.post(
        "/api/bookings/",
        json={
            "vehicle_id": sample_vehicle.id,
            "start_date": overlap_start,
            "end_date": overlap_end,
            "include_insurance": True
        },
        headers={"Authorization": f"Bearer {customer_token}"}
    )
    assert res2.status_code == 409
    assert "already reserved" in res2.json()["detail"]

def test_booking_invalid_date_range(client, sample_vehicle, customer_token):
    # End date before start date
    start = (date.today() + timedelta(days=5)).isoformat()
    end = (date.today() + timedelta(days=3)).isoformat()

    res = client.post(
        "/api/bookings/",
        json={
            "vehicle_id": sample_vehicle.id,
            "start_date": start,
            "end_date": end
        },
        headers={"Authorization": f"Bearer {customer_token}"}
    )
    assert res.status_code == 400

def test_cancel_booking(client, sample_vehicle, customer_token):
    start = (date.today() + timedelta(days=20)).isoformat()
    end = (date.today() + timedelta(days=23)).isoformat()

    res_create = client.post(
        "/api/bookings/",
        json={
            "vehicle_id": sample_vehicle.id,
            "start_date": start,
            "end_date": end
        },
        headers={"Authorization": f"Bearer {customer_token}"}
    )
    booking_id = res_create.json()["id"]

    # Cancel
    res_cancel = client.post(
        f"/api/bookings/{booking_id}/cancel",
        headers={"Authorization": f"Bearer {customer_token}"}
    )
    assert res_cancel.status_code == 200
    assert res_cancel.json()["status"] == "cancelled"
