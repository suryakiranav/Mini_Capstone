from fastapi import APIRouter, Depends
from typing import Optional
from app.schemas.ticket_schema import CreateTicketRequest, TicketResponse
from app.services.ticket_service import TicketService
from app.core.dependencies import get_current_user, require_role

router = APIRouter(prefix="/tickets", tags=["Tickets"])
_service = TicketService()


@router.post("/", response_model=TicketResponse, status_code=201, summary="Create a new ticket")
async def create_ticket(
    payload: CreateTicketRequest,
    current_user: dict = Depends(require_role("customer")),
):
    """Customer: Report a new network fault or complaint."""
    return await _service.create_ticket(payload, current_user["user_id"])


@router.get("/my", response_model=list[TicketResponse], summary="Get my tickets")
async def get_my_tickets(current_user: dict = Depends(require_role("customer"))):
    return await _service.get_my_tickets(current_user["user_id"])


@router.get(
    "/",
    response_model=list[TicketResponse],
    summary="Get all tickets (Admin)",
    dependencies=[Depends(require_role("admin"))],
)
async def get_all_tickets(status: Optional[str] = None):
    return await _service.get_all_tickets(status)


@router.get("/{ticket_id}", response_model=TicketResponse, summary="Get ticket by ID")
async def get_ticket(
    ticket_id: str,
    current_user: dict = Depends(get_current_user),
):
    return await _service.get_ticket_by_id(ticket_id)
