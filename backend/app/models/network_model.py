from datetime import datetime
from typing import Optional
from bson import ObjectId


class NetworkNodeModel:

    COLLECTION = "network_nodes"

    def __init__(
        self,
        tower_id: str,
        location: str,
        status: str = "active",
        last_updated: Optional[datetime] = None,
        _id: Optional[ObjectId] = None,
    ):
        self._id = _id or ObjectId()
        self.tower_id = tower_id
        self.location = location
        self.status = status
        self.last_updated = last_updated or datetime.utcnow()

    def to_dict(self) -> dict:
        return {
            "_id": self._id,
            "tower_id": self.tower_id,
            "location": self.location,
            "status": self.status,
            "last_updated": self.last_updated,
        }

    @classmethod
    def from_dict(cls, data: dict) -> "NetworkNodeModel":
        return cls(
            _id=data.get("_id"),
            tower_id=data["tower_id"],
            location=data["location"],
            status=data.get("status", "active"),
            last_updated=data.get("last_updated"),
        )
