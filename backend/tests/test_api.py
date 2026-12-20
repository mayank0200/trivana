from __future__ import annotations

import secrets
from datetime import date, timedelta

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def _login(email: str, password: str) -> dict:
    r = client.post("/api/v1/auth/login", json={"email": email, "password": password})
    assert r.status_code == 200, r.text
    token = r.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_health_and_meta():
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"
    m = client.get("/api/v1/meta/config")
    assert m.status_code == 200
    assert m.json()["brand"] == "TRIVANA"


def test_seed_counts_and_property_search():
    dests = client.get("/api/v1/destinations?limit=100").json()
    assert dests["total"] >= 50
    props = client.get("/api/v1/properties?page_size=20&party_allowed=true").json()
    assert props["total"] > 0
    assert all(p["party_allowed"] for p in props["items"])
    pid = props["items"][0]["id"]
    ci = (date.today() + timedelta(days=20)).isoformat()
    co = (date.today() + timedelta(days=23)).isoformat()
    avail = client.get(f"/api/v1/properties/{pid}/availability?check_in={ci}&check_out={co}&guests=2")
    assert avail.status_code == 200
    assert avail.json()["available"] is True
    assert avail.json()["nights"] == 3


def test_party_estimate_and_party_now():
    now_res = client.get("/api/v1/parties/now")
    assert now_res.status_code == 200
    assert len(now_res.json()["venues"]) > 0
    est = client.post(
        "/api/v1/parties/estimate",
        json={
            "venue_type": "villa",
            "guest_count": 20,
            "overnight_stay": True,
            "selected_service_codes": ["dj", "decoration", "cake"],
            "food_type": "vegetarian",
            "food_courses": ["snacks", "main_course", "desserts"],
        },
    )
    assert est.status_code == 200
    data = est.json()
    assert data["total_minor"] > 0
    assert data["per_person_minor"] == data["total_minor"] // 20


def test_ai_chat_and_trip_planner():
    res = client.post(
        "/api/v1/ai/chat",
        json={
            "message": "Plan a 5-day Manali trip for 6 friends under ₹60,000 with a private party.",
            "session_key": f"pytest-{secrets.token_hex(4)}",
            "language": "hinglish",
        },
    )
    assert res.status_code == 200
    plan = res.json()["plan"]
    assert plan["destination"] == "Manali"
    assert plan["days"] == 5
    assert plan["travellers"] == 6
    assert plan["is_party"] is True


def test_booking_payment_idempotency_and_cancel():
    headers = _login("customer@trivana.demo", "Trivana@123")
    props = client.get("/api/v1/properties?page_size=1").json()["items"]
    pid = props[0]["id"]
    ci = (date.today() + timedelta(days=30)).isoformat()
    co = (date.today() + timedelta(days=32)).isoformat()

    created = client.post(
        "/api/v1/bookings",
        headers=headers,
        json={
            "booking_type": "property",
            "check_in_date": ci,
            "check_out_date": co,
            "guests_count": 2,
            "coupon_code": "TRIVANA15",
            "items": [{"item_type": "property", "item_ref_id": pid, "quantity": 1, "nights": 2}],
            "split_members": [{"name": "Aarav", "email": "a@demo.in"}, {"name": "Kabir", "email": "k@demo.in"}],
        },
    )
    assert created.status_code == 201, created.text
    bid = created.json()["id"]
    assert len(created.json()["splits"]) == 2

    idem = f"idem-pytest-{secrets.token_hex(6)}"
    pay1 = client.post(f"/api/v1/bookings/{bid}/pay", headers=headers, json={"gateway": "razorpay", "method": "upi", "idempotency_key": idem})
    assert pay1.status_code == 200
    assert pay1.json()["booking"]["status"] == "confirmed"
    assert pay1.json()["duplicate_prevented"] is False

    # Replay same idempotency key -> duplicate prevented!
    pay2 = client.post(f"/api/v1/bookings/{bid}/pay", headers=headers, json={"gateway": "razorpay", "method": "upi", "idempotency_key": idem})
    assert pay2.status_code == 200
    assert pay2.json()["duplicate_prevented"] is True

    # Cancel triggers refund workflow
    cancel = client.post(f"/api/v1/bookings/{bid}/cancel", headers=headers, json={"reason": "Pytest cancel"})
    assert cancel.status_code == 200
    assert cancel.json()["status"] == "refund_pending"
    assert len(cancel.json()["refunds"]) == 1


def test_rbac_blocks_unauthorized_admin_access():
    # Anonymous blocked (fresh client without cookies)
    anon = TestClient(app)
    assert anon.get("/api/v1/admin/overview").status_code == 401
    # Customer blocked from admin
    cust_headers = _login("customer@trivana.demo", "Trivana@123")
    assert anon.get("/api/v1/admin/overview", headers=cust_headers).status_code == 403
    # Admin allowed
    admin_headers = _login("admin@trivana.demo", "Admin@123")
    ov = anon.get("/api/v1/admin/overview", headers=admin_headers)
    assert ov.status_code == 200
    assert ov.json()["metrics"]["active_properties"] > 100


def test_groups_vote_and_expense():
    gs = client.get("/api/v1/groups").json()["items"]
    assert len(gs) >= 1
    target_detail = None
    for g in gs:
        d = client.get(f"/api/v1/groups/{g['id']}").json()
        if d["polls"]:
            target_detail = d
            break
    assert target_detail is not None
    gid = target_detail["id"]
    poll_id = target_detail["polls"][0]["id"]
    opt = target_detail["polls"][0]["options"][0]
    voted = client.post(f"/api/v1/groups/{gid}/polls/{poll_id}/vote", json={"voter_name": "Pytest User", "option_text": opt})
    assert voted.status_code == 200
    exp = client.post(f"/api/v1/groups/{gid}/expenses", json={"title": "Coffee Stop", "paid_by_name": "Pytest User", "amount_minor": 60000, "split_mode": "equal"})
    assert exp.status_code == 200
