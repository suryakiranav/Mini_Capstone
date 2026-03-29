import pytest
from unittest.mock import AsyncMock, patch, MagicMock
from datetime import datetime
from fastapi.testclient import TestClient
from app.main import app
from app.core.security import SecurityUtils

client = TestClient(app)


def _make_token(role: str = "customer", user_id: str = "507f1f77bcf86cd799439011") -> str:
    return SecurityUtils.create_access_token({"sub": user_id, "role": role})


def _make_ticket(status: str = "open"):
    m = MagicMock()
    m._id = MagicMock()
    m._id.__str__ = lambda s: "507f191e810c19729de860ea"
    m.user_id = MagicMock()
    m.user_id.__str__ = lambda s: "507f1f77bcf86cd799439011"
    m.issue_type = "no_signal"
    m.description = "No network since morning"
    m.location = "Chennai"
    m.status = status
    m.created_at = datetime.utcnow()
    m.updated_at = datetime.utcnow()
    return m


CREATE_PAYLOAD = {
    "issue_type": "no_signal",
    "description": "No network since morning",
    "location": "Chennai",
}


class TestCreateTicket:

    def test_create_ticket_success(self):
        token = _make_token("customer")
        with patch(
            "app.services.ticket_service.TicketRepository.create",
            new=AsyncMock(),
        ):
            resp = client.post(
                "/tickets/",
                json=CREATE_PAYLOAD,
                headers={"Authorization": f"Bearer {token}"},
            )
            assert resp.status_code == 201
            assert resp.json()["issue_type"] == "no_signal"

    def test_create_ticket_forbidden_for_engineer(self):
        token = _make_token("engineer")
        resp = client.post(
            "/tickets/",
            json=CREATE_PAYLOAD,
            headers={"Authorization": f"Bearer {token}"},
        )
        assert resp.status_code == 403

    def test_create_ticket_unauthorized_no_token(self):
        resp = client.post("/tickets/", json=CREATE_PAYLOAD)
        assert resp.status_code == 401

    def test_create_ticket_invalid_issue_type(self):
        token = _make_token("customer")
        payload = {**CREATE_PAYLOAD, "issue_type": "explosion"}
        with patch(
            "app.services.ticket_service.TicketRepository.create",
            new=AsyncMock(),
        ):
            resp = client.post(
                "/tickets/",
                json=payload,
                headers={"Authorization": f"Bearer {token}"},
            )
            assert resp.status_code == 400


class TestGetMyTickets:

    def test_get_my_tickets_success(self):
        token = _make_token("customer")
        with patch(
            "app.services.ticket_service.TicketRepository.find_by_user",
            new=AsyncMock(return_value=[_make_ticket()]),
        ):
            resp = client.get(
                "/tickets/my",
                headers={"Authorization": f"Bearer {token}"},
            )
            assert resp.status_code == 200
            assert isinstance(resp.json(), list)
            assert len(resp.json()) == 1
