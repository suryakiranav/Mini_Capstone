from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class CreateTicketRequest(BaseModel):
    issue_type: str
    description: str
    location: Optional[str] = None


class TicketResponse(BaseModel):
    id: str
    user_id: str
    issue_type: str
    description: str
    location: Optional[str]
    status: str
    created_at: datetime
    updated_at: datetime


class UpdateTicketStatusRequest(BaseModel):
    status: str
