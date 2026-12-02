from datetime import date, timedelta

def test_simulated_payment_success_and_receipt(client, sample_vehicle, customer_token):
    start = (date.today() + timedelta(days=25)).isoformat()
    end = (date.today() + timedelta(days=28)).isoformat()

    # 1. Create booking
    res_b = client.post(
        "/api/bookings/",
        json={
            "vehicle_id": sample_vehicle.id,
            "start_date": start,
            "end_date": end,
            "include_insurance": True
        },
        headers={"Authorization": f"Bearer {customer_token}"}
    )
    assert res_b.status_code == 201
    booking_id = res_b.json()["id"]

    # 2. Process checkout with test card
    res_pay = client.post(
        "/api/payments/checkout",
        json={
            "booking_id": booking_id,
            "payment_method": "Credit Card",
            "card_number": "4242 4242 4242 4242",
            "card_holder": "Alex Morgan",
            "expiry_month": "12",
            "expiry_year": "28",
            "cvv": "123"
        },
        headers={"Authorization": f"Bearer {customer_token}"}
    )
    assert res_pay.status_code == 200
    pay_data = res_pay.json()
    assert pay_data["payment_status"] == "completed"
    assert pay_data["card_last4"] == "4242"
    assert pay_data["card_brand"] == "Visa"

    # 3. Verify booking is now confirmed
    res_verify = client.get(
        f"/api/bookings/{booking_id}",
        headers={"Authorization": f"Bearer {customer_token}"}
    )
    assert res_verify.json()["status"] == "confirmed"

    # 4. Fetch printable receipt
    res_rec = client.get(
        f"/api/payments/receipt/{booking_id}",
        headers={"Authorization": f"Bearer {customer_token}"}
    )
    assert res_rec.status_code == 200
    receipt = res_rec.json()
    assert receipt["customer_name"] == "Customer Test User"
    assert receipt["total_paid"] == res_b.json()["total_price"]
    assert receipt["license_plate"] == "TEST-EV-01"

def test_simulated_payment_declined_card(client, sample_vehicle, customer_token):
    start = (date.today() + timedelta(days=30)).isoformat()
    end = (date.today() + timedelta(days=32)).isoformat()

    res_b = client.post(
        "/api/bookings/",
        json={
            "vehicle_id": sample_vehicle.id,
            "start_date": start,
            "end_date": end
        },
        headers={"Authorization": f"Bearer {customer_token}"}
    )
    booking_id = res_b.json()["id"]

    # Process checkout with test card ending in 0000 (simulated decline)
    res_pay = client.post(
        "/api/payments/checkout",
        json={
            "booking_id": booking_id,
            "payment_method": "Credit Card",
            "card_number": "4000 0000 0000 0000",
            "card_holder": "Declined User",
            "expiry_month": "12",
            "expiry_year": "28",
            "cvv": "123"
        },
        headers={"Authorization": f"Bearer {customer_token}"}
    )
    assert res_pay.status_code == 400
    assert "Declined" in res_pay.json()["detail"]
