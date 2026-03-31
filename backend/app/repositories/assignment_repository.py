from typing import Optional
from bson import ObjectId
from datetime import datetime
from app.core.database import database
from app.models.assignment_model import AssignmentModel


class AssignmentRepository:

    @property
    def collection(self):
        return database.get_db()[AssignmentModel.COLLECTION]

    async def create(self, assignment: AssignmentModel) -> AssignmentModel:
        await self.collection.insert_one(assignment.to_dict())
        return assignment

    async def find_by_id(self, assignment_id: str) -> Optional[AssignmentModel]:
        doc = await self.collection.find_one({"_id": ObjectId(assignment_id)})
        return AssignmentModel.from_dict(doc) if doc else None

    async def find_by_ticket(self, ticket_id: str) -> Optional[AssignmentModel]:
        doc = await self.collection.find_one({"ticket_id": ObjectId(ticket_id)})
        return AssignmentModel.from_dict(doc) if doc else None

    async def find_by_engineer(self, engineer_id: str) -> list[AssignmentModel]:
        cursor = self.collection.find(
            {"engineer_id": ObjectId(engineer_id), "status": "assigned"}
        )
        return [AssignmentModel.from_dict(doc) async for doc in cursor]

    async def update_status(
        self, assignment_id: str, status: str, notes: Optional[str] = None
    ) -> bool:
        updates: dict = {"status": status}
        if status == "completed":
            updates["completed_at"] = datetime.utcnow()
        if notes:
            updates["notes"] = notes
        result = await self.collection.update_one(
            {"_id": ObjectId(assignment_id)}, {"$set": updates}
        )
        return result.modified_count > 0

    async def count_by_engineer(self, engineer_id: str) -> int:
        return await self.collection.count_documents(
            {"engineer_id": ObjectId(engineer_id), "status": "assigned"}
        )
