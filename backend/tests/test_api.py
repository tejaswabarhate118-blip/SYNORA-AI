import io
import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.core.config import settings

client = TestClient(app)

def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["app"] == "SYNORA AI"

def test_security_headers():
    response = client.get("/health")
    assert response.headers.get("X-Content-Type-Options") == "nosniff"
    assert response.headers.get("X-Frame-Options") == "DENY"
    assert "Content-Security-Policy" in response.headers
    assert response.headers.get("Referrer-Policy") == "strict-origin-when-cross-origin"

def test_login_demo():
    response = client.post(
        "/api/v1/auth/login/json",
        json={"email": "demo@synora.ai", "password": "Password123!"}
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["user"]["email"] == "demo@synora.ai"
    assert data["user"]["full_name"] == "Aarav Sharma"

def test_transactions_summary():
    auth_res = client.post(
        "/api/v1/auth/login/json",
        json={"email": "demo@synora.ai", "password": "Password123!"}
    )
    token = auth_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    res = client.get("/api/v1/transactions/summary", headers=headers)
    assert res.status_code == 200
    summary = res.json()
    assert "monthly_income" in summary
    assert "monthly_expenses" in summary
    assert "daily_safe_to_spend" in summary

def test_ai_insights():
    auth_res = client.post(
        "/api/v1/auth/login/json",
        json={"email": "demo@synora.ai", "password": "Password123!"}
    )
    token = auth_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    res = client.get("/api/v1/insights", headers=headers)
    assert res.status_code == 200
    data = res.json()
    assert "recommendations" in data
    assert "health_score" in data
    assert "spending_forecast" in data

def test_chatbot_query():
    auth_res = client.post(
        "/api/v1/auth/login/json",
        json={"email": "demo@synora.ai", "password": "Password123!"}
    )
    token = auth_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Query 1: Where did my money go?
    res1 = client.post(
        "/api/v1/chatbot/query",
        json={"message": "Where did my money go this month?"},
        headers=headers
    )
    assert res1.status_code == 200
    assert "₹" in res1.json()["response"]

    # Query 2: How much did I spend on shopping?
    res2 = client.post(
        "/api/v1/chatbot/query",
        json={"message": "How much did I spend on shopping?"},
        headers=headers
    )
    assert res2.status_code == 200
    assert "Shopping" in res2.json()["response"]

    # Query 3: Can I save ₹5,000 next month?
    res3 = client.post(
        "/api/v1/chatbot/query",
        json={"message": "How can I save ₹5,000 next month?"},
        headers=headers
    )
    assert res3.status_code == 200
    assert "save" in res3.json()["response"].lower()

def test_subscriptions():
    auth_res = client.post(
        "/api/v1/auth/login/json",
        json={"email": "demo@synora.ai", "password": "Password123!"}
    )
    token = auth_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    res = client.get("/api/v1/subscriptions", headers=headers)
    assert res.status_code == 200
    data = res.json()
    assert "subscriptions" in data
    assert data["active_count"] > 0

def test_budgets_and_alerts():
    auth_res = client.post(
        "/api/v1/auth/login/json",
        json={"email": "demo@synora.ai", "password": "Password123!"}
    )
    token = auth_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    res = client.get("/api/v1/budgets", headers=headers)
    assert res.status_code == 200
    budgets = res.json()
    assert len(budgets) > 0
    for b in budgets:
        assert "utilization_percentage" in b
        assert "status" in b
        assert b["status"] in ["safe", "warning_80", "exceeded_100"]

def test_savings_goals():
    auth_res = client.post(
        "/api/v1/auth/login/json",
        json={"email": "demo@synora.ai", "password": "Password123!"}
    )
    token = auth_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    res = client.get("/api/v1/goals", headers=headers)
    assert res.status_code == 200
    goals = res.json()
    assert len(goals) > 0
    for g in goals:
        assert "progress_percentage" in g
        assert "suggested_monthly_contribution" in g
        assert "target_amount" in g

def test_reports_generation():
    auth_res = client.post(
        "/api/v1/auth/login/json",
        json={"email": "demo@synora.ai", "password": "Password123!"}
    )
    token = auth_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # CSV report
    csv_res = client.get("/api/v1/reports/download/csv", headers=headers)
    assert csv_res.status_code == 200
    assert "SYNORA AI Financial Report" in csv_res.text

    # PDF report
    pdf_res = client.get("/api/v1/reports/download/pdf", headers=headers)
    assert pdf_res.status_code == 200
    assert pdf_res.content.startswith(b"%PDF")
