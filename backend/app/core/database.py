from motor.motor_asyncio import AsyncIOMotorClient
from app.core.config import settings


class Database:

    client: AsyncIOMotorClient = None
    db = None

    @classmethod
    async def connect(cls):
        cls.client = AsyncIOMotorClient(settings.MONGO_URI)
        cls.db = cls.client[settings.MONGO_DB_NAME]
        print(f"[DB] Connected to MongoDB: {settings.MONGO_DB_NAME}")

    @classmethod
    async def disconnect(cls):
        if cls.client:
            cls.client.close()
            print("[DB] MongoDB connection closed.")

    @classmethod
    def get_db(cls):
        return cls.db


database = Database()
