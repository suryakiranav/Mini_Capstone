from fastapi import APIRouter, Depends
from typing import Optional
from app.schemas.network_schema import (
    CreateNetworkNodeRequest,
    UpdateNetworkNodeRequest,
    NetworkNodeResponse,
)
from app.services.network_service import NetworkService
from app.core.dependencies import get_current_user, require_role

router = APIRouter(prefix="/network", tags=["Network"])
_service = NetworkService()


@router.post(
    "/",
    response_model=NetworkNodeResponse,
    status_code=201,
    summary="Add a new tower (Admin)",
    dependencies=[Depends(require_role("admin"))],
)
async def add_tower(payload: CreateNetworkNodeRequest):
    return await _service.add_tower(payload)


@router.get("/", response_model=list[NetworkNodeResponse], summary="List all towers")
async def get_towers(
    status: Optional[str] = None,
    current_user: dict = Depends(get_current_user),
):
    return await _service.get_all_towers(status)


@router.get("/{node_id}", response_model=NetworkNodeResponse, summary="Get tower by ID")
async def get_tower(
    node_id: str,
    current_user: dict = Depends(get_current_user),
):
    return await _service.get_tower_by_id(node_id)


@router.put(
    "/{node_id}",
    response_model=NetworkNodeResponse,
    summary="Update tower status (Admin)",
    dependencies=[Depends(require_role("admin"))],
)
async def update_tower(node_id: str, payload: UpdateNetworkNodeRequest):
    return await _service.update_tower(node_id, payload)


@router.delete(
    "/{node_id}",
    summary="Delete a tower (Admin)",
    dependencies=[Depends(require_role("admin"))],
)
async def delete_tower(node_id: str):
    return await _service.delete_tower(node_id)
