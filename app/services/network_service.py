from app.repositories.network_repository import NetworkRepository
from app.models.network_model import NetworkNodeModel
from app.schemas.network_schema import (
    CreateNetworkNodeRequest,
    UpdateNetworkNodeRequest,
    NetworkNodeResponse,
)
from app.exceptions.custom_exceptions import (
    NotFoundException,
    DuplicateResourceException,
)


def _serialize(node: NetworkNodeModel) -> NetworkNodeResponse:
    return NetworkNodeResponse(
        id=str(node._id),
        tower_id=node.tower_id,
        location=node.location,
        status=node.status,
        last_updated=node.last_updated,
    )


class NetworkService:

    def __init__(self):
        self.network_repo = NetworkRepository()

    async def add_tower(self, payload: CreateNetworkNodeRequest) -> NetworkNodeResponse:
        existing = await self.network_repo.find_by_tower_id(payload.tower_id)
        if existing:
            raise DuplicateResourceException(
                f"Tower '{payload.tower_id}' is already registered."
            )

        node = NetworkNodeModel(
            tower_id=payload.tower_id,
            location=payload.location,
            status=payload.status,
        )
        await self.network_repo.create(node)
        return _serialize(node)

    async def update_tower(
        self, node_id: str, payload: UpdateNetworkNodeRequest
    ) -> NetworkNodeResponse:
        node = await self.network_repo.find_by_id(node_id)
        if not node:
            raise NotFoundException(f"Network node '{node_id}' not found.")

        updates = payload.model_dump(exclude_none=True)
        await self.network_repo.update(node_id, updates)

        for key, value in updates.items():
            setattr(node, key, value)
        return _serialize(node)

    async def get_all_towers(self, status: str = None) -> list[NetworkNodeResponse]:
        nodes = await self.network_repo.find_all(status)
        return [_serialize(n) for n in nodes]

    async def get_tower_by_id(self, node_id: str) -> NetworkNodeResponse:
        node = await self.network_repo.find_by_id(node_id)
        if not node:
            raise NotFoundException(f"Network node '{node_id}' not found.")
        return _serialize(node)

    async def delete_tower(self, node_id: str) -> dict:
        node = await self.network_repo.find_by_id(node_id)
        if not node:
            raise NotFoundException(f"Network node '{node_id}' not found.")
        await self.network_repo.delete(node_id)
        return {"message": f"Tower '{node.tower_id}' deleted successfully."}
