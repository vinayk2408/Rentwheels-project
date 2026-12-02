def test_list_vehicles(client, sample_vehicle):
    res = client.get("/api/vehicles/")
    assert res.status_code == 200
    vehicles = res.json()
    assert len(vehicles) >= 1
    assert vehicles[0]["make"] == "Tesla"
    assert "Autopilot" in vehicles[0]["features"]

def test_list_vehicles_filter_category(client, sample_vehicle):
    # Match
    res = client.get("/api/vehicles/?category=Electric")
    assert res.status_code == 200
    assert len(res.json()) >= 1

    # No match
    res_none = client.get("/api/vehicles/?category=Sports")
    assert res_none.status_code == 200
    assert len(res_none.json()) == 0

def test_get_vehicle_by_id(client, sample_vehicle):
    res = client.get(f"/api/vehicles/{sample_vehicle.id}")
    assert res.status_code == 200
    data = res.json()
    assert data["id"] == sample_vehicle.id
    assert data["daily_rate"] == 100.0

def test_vehicle_not_found(client):
    res = client.get("/api/vehicles/non-existent-uuid")
    assert res.status_code == 404

def test_categories_summary(client, sample_vehicle):
    res = client.get("/api/vehicles/categories/summary")
    assert res.status_code == 200
    data = res.json()
    assert len(data) >= 1
    assert data[0]["category"] == "Electric"
