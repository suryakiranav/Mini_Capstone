from typing import Optional
from bson import ObjectId
from app.core.database import database
from app.models.user_model import UserModel


class UserRepository:

    @property
    def collection(self):
        return database.get_db()[UserModel.COLLECTION]

    async def create(self, user: UserModel) -> UserModel:
        await self.collection.insert_one(user.to_dict())
        return user

    async def find_by_email(self, email: str) -> Optional[UserModel]:
        doc = await self.collection.find_one({"email": email})
        return UserModel.from_dict(doc) if doc else None

    async def find_by_id(self, user_id: str) -> Optional[UserModel]:
        doc = await self.collection.find_one({"_id": ObjectId(user_id)})
        return UserModel.from_dict(doc) if doc else None

    async def find_all_by_role(self, role: str) -> list[UserModel]:
        cursor = self.collection.find({"role": role})
        return [UserModel.from_dict(doc) async for doc in cursor]

    async def update(self, user_id: str, updates: dict) -> bool:
        result = await self.collection.update_one(
            {"_id": ObjectId(user_id)}, {"$set": updates}
        )
        return result.modified_count > 0

    async def delete(self, user_id: str) -> bool:
        result = await self.collection.delete_one({"_id": ObjectId(user_id)})
        return result.deleted_count > 0
