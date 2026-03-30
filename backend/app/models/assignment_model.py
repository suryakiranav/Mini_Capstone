from datetime import datetime
from typing import Optional
from bson import ObjectId


class AssignmentModel:

    COLLECTION = "assignments"

    def __init__(
        self,
        ticket_id: ObjectId,
        engineer_id: ObjectId,
        status: str = "assigned",
        assigned_at: Optional[datetime] = None,
        completed_at: Optional[datetime] = None,
        notes: Optional[str] = None,
        _id: Optional[ObjectId] = None,
    ):
        self._id = _id or ObjectId()
        self.ticket_id = ticket_id
        self.engineer_id = engineer_id
        self.status = status
        self.assigned_at = assigned_at or datetime.utcnow()
        self.completed_at = completed_at
        self.notes = notes

    def to_dict(self) -> dict:
        return {
            "_id": self._id,
            "ticket_id": self.ticket_id,
            "engineer_id": self.engineer_id,
            "status": self.status,
            "assigned_at": self.assigned_at,
            "completed_at": self.completed_at,
            "notes": self.notes,
        }

    @classmethod
    def from_dict(cls, data: dict) -> "AssignmentModel":
        return cls(
            _id=data.get("_id"),
            ticket_id=data["ticket_id"],
            engineer_id=data["engineer_id"],
            status=data.get("status", "assigned"),
            assigned_at=data.get("assigned_at"),
            completed_at=data.get("completed_at"),
            notes=data.get("notes"),
        )
