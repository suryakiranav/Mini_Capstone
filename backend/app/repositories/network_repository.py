from typing import Optional
from bson import ObjectId
from datetime import datetime
from app.core.database import database
from app.models.network_model import NetworkNodeModel


class NetworkRepository:

    @property
    def collection(self):
        return database.get_db()[NetworkNodeModel.COLLECTION]

    async def create(self, node: NetworkNodeModel) -> NetworkNodeModel:
        await self.collection.insert_one(node.to_dict())
        return node

    async def find_by_id(self, node_id: str) -> Optional[NetworkNodeModel]:
        doc = await self.collection.find_one({"_id": ObjectId(node_id)})
        return NetworkNodeModel.from_dict(doc) if doc else None

    async def find_by_tower_id(self, tower_id: str) -> Optional[NetworkNodeModel]:
        doc = await self.collection.find_one({"tower_id": tower_id})
        return NetworkNodeModel.from_dict(doc) if doc else None

    async def find_all(self, status: Optional[str] = None) -> list[NetworkNodeModel]:
        query = {"status": status} if status else {}
        cursor = self.collection.find(query)
        return [NetworkNodeModel.from_dict(doc) async for doc in cursor]

    async def update(self, node_id: str, updates: dict) -> bool:
        updates["last_updated"] = datetime.utcnow()
        result = await self.collection.update_one(
            {"_id": ObjectId(node_id)}, {"$set": updates}
        )
        return result.modified_count > 0

    async def delete(self, node_id: str) -> bool:
        result = await self.collection.delete_one({"_id": ObjectId(node_id)})
        return result.deleted_count > 0

    async def count_by_status(self) -> dict:
        pipeline = [{"$group": {"_id": "$status", "count": {"$sum": 1}}}]
        cursor = self.collection.aggregate(pipeline)
        result = {}
        async for doc in cursor:
            result[doc["_id"]] = doc["count"]
        return result
