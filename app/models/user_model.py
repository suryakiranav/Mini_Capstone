from datetime import datetime
from typing import Optional
from bson import ObjectId


class UserModel:

    COLLECTION = "users"

    def __init__(
        self,
        name: str,
        email: str,
        hashed_password: str,
        role: str = "customer",
        is_active: bool = True,
        created_at: Optional[datetime] = None,
        _id: Optional[ObjectId] = None,
    ):
        self._id = _id or ObjectId()
        self.name = name
        self.email = email
        self.hashed_password = hashed_password
        self.role = role
        self.is_active = is_active
        self.created_at = created_at or datetime.utcnow()

    def to_dict(self) -> dict:
        return {
            "_id": self._id,
            "name": self.name,
            "email": self.email,
            "hashed_password": self.hashed_password,
            "role": self.role,
            "is_active": self.is_active,
            "created_at": self.created_at,
        }

    @classmethod
    def from_dict(cls, data: dict) -> "UserModel":
        return cls(
            _id=data.get("_id"),
            name=data["name"],
            email=data["email"],
            hashed_password=data["hashed_password"],
            role=data.get("role", "customer"),
            is_active=data.get("is_active", True),
            created_at=data.get("created_at"),
        )
