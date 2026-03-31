from unittest.mock import AsyncMock, patch, MagicMock
from datetime import datetime
from fastapi.testclient import TestClient
from app.main import app
from app.core.security import SecurityUtils

client = TestClient(app)


def _token(role: str, user_id: str = "507f1f77bcf86cd799439011") -> str:
    return SecurityUtils.create_access_token({"sub": user_id, "role": role})


ENGINEER_ID = "507f1f77bcf86cd799439022"
TICKET_ID   = "507f191e810c19729de860ea"
ASSIGN_ID   = "507f191e810c19729de860eb"


def _mock_ticket(status: str = "open"):
    t = MagicMock()
    t._id = MagicMock(); t._id.__str__ = lambda s: TICKET_ID
    t.status = status
    return t


def _mock_engineer():
    e = MagicMock()
    e._id = MagicMock(); e._id.__str__ = lambda s: ENGINEER_ID
    e.role = "engineer"
    return e


def _mock_assignment(eng_id: str = ENGINEER_ID):
    a = MagicMock()
    a._id = MagicMock(); a._id.__str__ = lambda s: ASSIGN_ID
    a.ticket_id = MagicMock(); a.ticket_id.__str__ = lambda s: TICKET_ID
    a.engineer_id = MagicMock(); a.engineer_id.__str__ = lambda s: eng_id
    a.status = "assigned"
    a.assigned_at = datetime.utcnow()
    a.completed_at = None
    a.notes = None
    return a



class TestAssignTicket:

    def test_assign_ticket_success(self):
        token = _token("admin")
        with patch("app.services.assignment_service.TicketRepository.find_by_id",
                   new=AsyncMock(return_value=_mock_ticket("open"))), \
             patch("app.services.assignment_service.UserRepository.find_by_id",
                   new=AsyncMock(return_value=_mock_engineer())), \
             patch("app.services.assignment_service.AssignmentRepository.find_by_ticket",
                   new=AsyncMock(return_value=None)), \
             patch("app.services.assignment_service.AssignmentRepository.create",
                   new=AsyncMock()), \
             patch("app.services.assignment_service.TicketRepository.update_status",
                   new=AsyncMock(return_value=True)):
            resp = client.put(
                f"/tickets/{TICKET_ID}/assign",
                json={"engineer_id": ENGINEER_ID},
                headers={"Authorization": f"Bearer {token}"},
            )
            assert resp.status_code == 200
            assert resp.json()["status"] == "assigned"

    def test_assign_ticket_forbidden_for_customer(self):
        token = _token("customer")
        resp = client.put(
            f"/tickets/{TICKET_ID}/assign",
            json={"engineer_id": ENGINEER_ID},
            headers={"Authorization": f"Bearer {token}"},
        )
        assert resp.status_code == 403

    def test_assign_already_assigned_ticket(self):
        token = _token("admin")
        with patch("app.services.assignment_service.TicketRepository.find_by_id",
                   new=AsyncMock(return_value=_mock_ticket("assigned"))), \
             patch("app.services.assignment_service.UserRepository.find_by_id",
                   new=AsyncMock(return_value=_mock_engineer())):
            resp = client.put(
                f"/tickets/{TICKET_ID}/assign",
                json={"engineer_id": ENGINEER_ID},
                headers={"Authorization": f"Bearer {token}"},
            )
            assert resp.status_code == 400

    def test_assign_nonexistent_ticket(self):
        token = _token("admin")
        with patch("app.services.assignment_service.TicketRepository.find_by_id",
                   new=AsyncMock(return_value=None)):
            resp = client.put(
                f"/tickets/{TICKET_ID}/assign",
                json={"engineer_id": ENGINEER_ID},
                headers={"Authorization": f"Bearer {token}"},
            )
            assert resp.status_code == 404



class TestResolveTicket:

    def test_resolve_ticket_success(self):
        token = _token("engineer", ENGINEER_ID)
        with patch("app.services.assignment_service.TicketRepository.find_by_id",
                   new=AsyncMock(return_value=_mock_ticket("assigned"))), \
             patch("app.services.assignment_service.AssignmentRepository.find_by_ticket",
                   new=AsyncMock(return_value=_mock_assignment(ENGINEER_ID))), \
             patch("app.services.assignment_service.AssignmentRepository.update_status",
                   new=AsyncMock(return_value=True)), \
             patch("app.services.assignment_service.TicketRepository.update_status",
                   new=AsyncMock(return_value=True)):
            resp = client.put(
                f"/tickets/{TICKET_ID}/resolve",
                json={"notes": "Tower reset fixed the issue."},
                headers={"Authorization": f"Bearer {token}"},
            )
            assert resp.status_code == 200

    def test_resolve_ticket_wrong_engineer(self):
        token = _token("engineer", "000000000000000000000099")
        with patch("app.services.assignment_service.TicketRepository.find_by_id",
                   new=AsyncMock(return_value=_mock_ticket("assigned"))), \
             patch("app.services.assignment_service.AssignmentRepository.find_by_ticket",
                   new=AsyncMock(return_value=_mock_assignment(ENGINEER_ID))):
            resp = client.put(
                f"/tickets/{TICKET_ID}/resolve",
                json={"notes": "Unauthorized attempt"},
                headers={"Authorization": f"Bearer {token}"},
            )
            assert resp.status_code == 400

    def test_resolve_open_ticket(self):
        token = _token("engineer", ENGINEER_ID)
        with patch("app.services.assignment_service.TicketRepository.find_by_id",
                   new=AsyncMock(return_value=_mock_ticket("open"))):
            resp = client.put(
                f"/tickets/{TICKET_ID}/resolve",
                json={},
                headers={"Authorization": f"Bearer {token}"},
            )
            assert resp.status_code == 400

    def test_resolve_forbidden_for_admin(self):
        token = _token("admin")
        resp = client.put(
            f"/tickets/{TICKET_ID}/resolve",
            json={},
            headers={"Authorization": f"Bearer {token}"},
        )
        assert resp.status_code == 403


class TestEngineerTickets:

    def test_get_engineer_tickets(self):
        token = _token("engineer", ENGINEER_ID)
        with patch("app.services.assignment_service.AssignmentRepository.find_by_engineer",
                   new=AsyncMock(return_value=[_mock_assignment(ENGINEER_ID)])):
            resp = client.get(
                "/engineer/tickets",
                headers={"Authorization": f"Bearer {token}"},
            )
            assert resp.status_code == 200
            assert isinstance(resp.json(), list)

    def test_get_engineer_tickets_forbidden_customer(self):
        token = _token("customer")
        resp = client.get(
            "/engineer/tickets",
            headers={"Authorization": f"Bearer {token}"},
        )
        assert resp.status_code == 403
