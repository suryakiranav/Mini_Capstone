from datetime import datetime
from typing import Optional
from bson import ObjectId


class TicketModel:

    COLLECTION = "tickets"

    def __init__(
        self,
        user_id: ObjectId,
        issue_type: str,
        description: str,
        location: Optional[str] = None,
        status: str = "open",
        created_at: Optional[datetime] = None,
        updated_at: Optional[datetime] = None,
        _id: Optional[ObjectId] = None,
    ):
        self._id = _id or ObjectId()
        self.user_id = user_id
        self.issue_type = issue_type
        self.description = description
        self.location = location
        self.status = status
        self.created_at = created_at or datetime.utcnow()
        self.updated_at = updated_at or datetime.utcnow()

    def to_dict(self) -> dict:
        return {
            "_id": self._id,
            "user_id": self.user_id,
            "issue_type": self.issue_type,
            "description": self.description,
            "location": self.location,
            "status": self.status,
            "created_at": self.created_at,
            "updated_at": self.updated_at,
        }

    @classmethod
    def from_dict(cls, data: dict) -> "TicketModel":
        return cls(
            _id=data.get("_id"),
            user_id=data["user_id"],
            issue_type=data["issue_type"],
            description=data["description"],
            location=data.get("location"),
            status=data.get("status", "open"),
            created_at=data.get("created_at"),
            updated_at=data.get("updated_at"),
        )
