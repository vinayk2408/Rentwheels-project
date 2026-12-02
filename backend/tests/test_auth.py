def test_register_success(client):
    res = client.post("/api/auth/register", json={
        "email": "newuser@test.com",
        "password": "Password123!",
        "full_name": "New Test User",
        "phone": "+1999888777",
        "driving_license_number": "DL-9999",
        "license_expiry": "2029-01-01"
    })
    assert res.status_code == 201
    data = res.json()
    assert "access_token" in data
    assert data["user"]["email"] == "newuser@test.com"
    assert data["user"]["role"] == "customer"

def test_register_duplicate_email(client, customer_user):
    res = client.post("/api/auth/register", json={
        "email": customer_user.email,
        "password": "Password123!",
        "full_name": "Another User"
    })
    assert res.status_code == 400
    assert "already exists" in res.json()["detail"]

def test_login_success(client, customer_user):
    res = client.post("/api/auth/login", json={
        "email": "test_customer@rentwheels.com",
        "password": "CustPass123!"
    })
    assert res.status_code == 200
    data = res.json()
    assert "access_token" in data
    assert data["user"]["email"] == "test_customer@rentwheels.com"

def test_login_invalid_password(client, customer_user):
    res = client.post("/api/auth/login", json={
        "email": "test_customer@rentwheels.com",
        "password": "WrongPassword!"
    })
    assert res.status_code == 401

def test_get_current_user_profile(client, customer_token):
    res = client.get(
        "/api/auth/me",
        headers={"Authorization": f"Bearer {customer_token}"}
    )
    assert res.status_code == 200
    assert res.json()["email"] == "test_customer@rentwheels.com"

def test_update_profile(client, customer_token):
    res = client.put(
        "/api/auth/profile",
        json={"full_name": "Alex Updated", "phone": "+1000111222"},
        headers={"Authorization": f"Bearer {customer_token}"}
    )
    assert res.status_code == 200
    assert res.json()["full_name"] == "Alex Updated"
    assert res.json()["phone"] == "+1000111222"

def test_change_password(client, customer_token):
    res = client.put(
        "/api/auth/change-password",
        json={"current_password": "CustPass123!", "new_password": "BrandNewPassword123!"},
        headers={"Authorization": f"Bearer {customer_token}"}
    )
    assert res.status_code == 200
    assert "Password updated" in res.json()["message"]
