from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class AssignTicketRequest(BaseModel):
    engineer_id: str


class ResolveTicketRequest(BaseModel):
    notes: Optional[str] = None


class AssignmentResponse(BaseModel):
    id: str
    ticket_id: str
    engineer_id: str
    status: str
    assigned_at: datetime
    completed_at: Optional[datetime]
    notes: Optional[str]
