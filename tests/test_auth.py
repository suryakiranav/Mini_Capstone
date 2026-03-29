import pytest
from unittest.mock import AsyncMock, patch, MagicMock
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

REGISTER_URL = "/auth/register"
LOGIN_URL = "/auth/login"

VALID_USER = {
    "name": "Test Customer",
    "email": "customer@test.com",
    "password": "Secret123",
    "role": "customer",
}



class TestRegister:

    def test_register_success(self):
        with patch(
            "app.services.auth_service.UserRepository.find_by_email",
            new=AsyncMock(return_value=None),
        ), patch(
            "app.services.auth_service.UserRepository.create",
            new=AsyncMock(),
        ):
            resp = client.post(REGISTER_URL, json=VALID_USER)
            assert resp.status_code == 201
            body = resp.json()
            assert body["email"] == VALID_USER["email"]
            assert "hashed_password" not in body

    def test_register_duplicate_email(self):
        fake_user = MagicMock()
        fake_user.email = VALID_USER["email"]
        with patch(
            "app.services.auth_service.UserRepository.find_by_email",
            new=AsyncMock(return_value=fake_user),
        ):
            resp = client.post(REGISTER_URL, json=VALID_USER)
            assert resp.status_code == 409

    def test_register_weak_password(self):
        payload = {**VALID_USER, "password": "weak"}
        resp = client.post(REGISTER_URL, json=payload)
        assert resp.status_code == 422

    def test_register_invalid_role(self):
        payload = {**VALID_USER, "role": "superuser"}
        resp = client.post(REGISTER_URL, json=payload)
        assert resp.status_code == 422


class TestLogin:

    def _mock_user(self):
        from app.core.security import SecurityUtils
        m = MagicMock()
        m.email = VALID_USER["email"]
        m.hashed_password = SecurityUtils.hash_password(VALID_USER["password"])
        m.role = "customer"
        m.is_active = True
        m._id = MagicMock()
        m._id.__str__ = lambda self: "507f1f77bcf86cd799439011"
        return m

    def test_login_success(self):
        with patch(
            "app.services.auth_service.UserRepository.find_by_email",
            new=AsyncMock(return_value=self._mock_user()),
        ):
            resp = client.post(LOGIN_URL, json={
                "email": VALID_USER["email"],
                "password": VALID_USER["password"],
            })
            assert resp.status_code == 200
            body = resp.json()
            assert "access_token" in body
            assert body["token_type"] == "bearer"

    def test_login_wrong_password(self):
        with patch(
            "app.services.auth_service.UserRepository.find_by_email",
            new=AsyncMock(return_value=self._mock_user()),
        ):
            resp = client.post(LOGIN_URL, json={
                "email": VALID_USER["email"],
                "password": "WrongPass99",
            })
            assert resp.status_code == 403

    def test_login_unknown_email(self):
        with patch(
            "app.services.auth_service.UserRepository.find_by_email",
            new=AsyncMock(return_value=None),
        ):
            resp = client.post(LOGIN_URL, json={
                "email": "ghost@nowhere.com",
                "password": "Secret123",
            })
            assert resp.status_code == 404
