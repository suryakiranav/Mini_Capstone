from typing import Optional
from bson import ObjectId
from datetime import datetime
from app.core.database import database
from app.models.ticket_model import TicketModel


class TicketRepository:

    @property
    def collection(self):
        return database.get_db()[TicketModel.COLLECTION]

    async def create(self, ticket: TicketModel) -> TicketModel:
        await self.collection.insert_one(ticket.to_dict())
        return ticket

    async def find_by_id(self, ticket_id: str) -> Optional[TicketModel]:
        doc = await self.collection.find_one({"_id": ObjectId(ticket_id)})
        return TicketModel.from_dict(doc) if doc else None

    async def find_by_user(self, user_id: str) -> list[TicketModel]:
        cursor = self.collection.find({"user_id": ObjectId(user_id)})
        return [TicketModel.from_dict(doc) async for doc in cursor]

    async def find_all(self, status: Optional[str] = None) -> list[TicketModel]:
        query = {"status": status} if status else {}
        cursor = self.collection.find(query).sort("created_at", -1)
        return [TicketModel.from_dict(doc) async for doc in cursor]

    async def update_status(self, ticket_id: str, status: str) -> bool:
        result = await self.collection.update_one(
            {"_id": ObjectId(ticket_id)},
            {"$set": {"status": status, "updated_at": datetime.utcnow()}},
        )
        return result.modified_count > 0

    async def count_by_status(self) -> dict:
        pipeline = [{"$group": {"_id": "$status", "count": {"$sum": 1}}}]
        cursor = self.collection.aggregate(pipeline)
        result = {}
        async for doc in cursor:
            result[doc["_id"]] = doc["count"]
        return result
