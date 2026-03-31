from unittest.mock import AsyncMock, patch, MagicMock
from datetime import datetime
from fastapi.testclient import TestClient
from app.main import app
from app.core.security import SecurityUtils

client = TestClient(app)


def _token(role: str) -> str:
    return SecurityUtils.create_access_token({"sub": "507f1f77bcf86cd799439011", "role": role})


def _mock_node(status: str = "active"):
    n = MagicMock()
    n._id = MagicMock(); n._id.__str__ = lambda s: "507f191e810c19729de860ec"
    n.tower_id = "TWR001"
    n.location = "Chennai"
    n.status = status
    n.last_updated = datetime.utcnow()
    return n


NODE_ID = "507f191e810c19729de860ec"
CREATE_PAYLOAD = {"tower_id": "TWR001", "location": "Chennai", "status": "active"}



class TestAddTower:

    def test_add_tower_success(self):
        token = _token("admin")
        with patch("app.services.network_service.NetworkRepository.find_by_tower_id",
                   new=AsyncMock(return_value=None)), \
             patch("app.services.network_service.NetworkRepository.create",
                   new=AsyncMock()):
            resp = client.post(
                "/network/",
                json=CREATE_PAYLOAD,
                headers={"Authorization": f"Bearer {token}"},
            )
            assert resp.status_code == 201
            assert resp.json()["tower_id"] == "TWR001"

    def test_add_tower_duplicate(self):
        token = _token("admin")
        with patch("app.services.network_service.NetworkRepository.find_by_tower_id",
                   new=AsyncMock(return_value=_mock_node())):
            resp = client.post(
                "/network/",
                json=CREATE_PAYLOAD,
                headers={"Authorization": f"Bearer {token}"},
            )
            assert resp.status_code == 409

    def test_add_tower_forbidden_for_engineer(self):
        token = _token("engineer")
        resp = client.post(
            "/network/",
            json=CREATE_PAYLOAD,
            headers={"Authorization": f"Bearer {token}"},
        )
        assert resp.status_code == 403

    def test_add_tower_invalid_tower_id_format(self):
        token = _token("admin")
        payload = {**CREATE_PAYLOAD, "tower_id": "INVALID99"}
        resp = client.post(
            "/network/",
            json=payload,
            headers={"Authorization": f"Bearer {token}"},
        )
        assert resp.status_code == 422



class TestListTowers:

    def test_list_towers_authenticated(self):
        token = _token("customer")
        with patch("app.services.network_service.NetworkRepository.find_all",
                   new=AsyncMock(return_value=[_mock_node()])):
            resp = client.get(
                "/network/",
                headers={"Authorization": f"Bearer {token}"},
            )
            assert resp.status_code == 200
            assert len(resp.json()) == 1

    def test_list_towers_unauthenticated(self):
        resp = client.get("/network/")
        assert resp.status_code == 401



class TestUpdateTower:

    def test_update_tower_status(self):
        token = _token("admin")
        with patch("app.services.network_service.NetworkRepository.find_by_id",
                   new=AsyncMock(return_value=_mock_node())), \
             patch("app.services.network_service.NetworkRepository.update",
                   new=AsyncMock(return_value=True)):
            resp = client.put(
                f"/network/{NODE_ID}",
                json={"status": "down"},
                headers={"Authorization": f"Bearer {token}"},
            )
            assert resp.status_code == 200

    def test_update_tower_not_found(self):
        token = _token("admin")
        with patch("app.services.network_service.NetworkRepository.find_by_id",
                   new=AsyncMock(return_value=None)):
            resp = client.put(
                f"/network/{NODE_ID}",
                json={"status": "maintenance"},
                headers={"Authorization": f"Bearer {token}"},
            )
            assert resp.status_code == 404

    def test_update_tower_invalid_status(self):
        token = _token("admin")
        resp = client.put(
            f"/network/{NODE_ID}",
            json={"status": "broken"},
            headers={"Authorization": f"Bearer {token}"},
        )
        assert resp.status_code == 422
