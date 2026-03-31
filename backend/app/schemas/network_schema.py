from pydantic import BaseModel, field_validator
from typing import Optional
from datetime import datetime
from app.utils.validators import Validators


class CreateNetworkNodeRequest(BaseModel):
    tower_id: str
    location: str
    status: str = "active"

    @field_validator("tower_id")
    @classmethod
    def validate_tower_id(cls, v):
        if not Validators.is_valid_tower_id(v):
            raise ValueError("tower_id must follow format TWR + digits (e.g. TWR001)")
        return v

    @field_validator("status")
    @classmethod
    def validate_status(cls, v):
        allowed = ["active", "down", "maintenance"]
        if v not in allowed:
            raise ValueError(f"Status must be one of {allowed}")
        return v


class UpdateNetworkNodeRequest(BaseModel):
    status: Optional[str] = None
    location: Optional[str] = None

    @field_validator("status")
    @classmethod
    def validate_status(cls, v):
        if v is not None:
            allowed = ["active", "down", "maintenance"]
            if v not in allowed:
                raise ValueError(f"Status must be one of {allowed}")
        return v


class NetworkNodeResponse(BaseModel):
    id: str
    tower_id: str
    location: str
    status: str
    last_updated: datetime
