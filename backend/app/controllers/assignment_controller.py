from fastapi import APIRouter, Depends
from app.schemas.assignment_schema import (
    AssignTicketRequest,
    ResolveTicketRequest,
    AssignmentResponse,
)
from app.services.assignment_service import AssignmentService
from app.core.dependencies import require_role

router = APIRouter(tags=["Assignments"])
_service = AssignmentService()


@router.put(
    "/tickets/{ticket_id}/assign",
    response_model=AssignmentResponse,
    summary="Assign ticket to engineer (Admin)",
    dependencies=[Depends(require_role("admin"))],
)
async def assign_ticket(ticket_id: str, payload: AssignTicketRequest):
    return await _service.assign_ticket(ticket_id, payload)


@router.put(
    "/tickets/{ticket_id}/resolve",
    response_model=AssignmentResponse,
    summary="Resolve assigned ticket (Engineer)",
)
async def resolve_ticket(
    ticket_id: str,
    payload: ResolveTicketRequest,
    current_user: dict = Depends(require_role("engineer")),
):
    return await _service.resolve_ticket(
        ticket_id, current_user["user_id"], payload.notes
    )


@router.get(
    "/engineer/tickets",
    response_model=list[AssignmentResponse],
    summary="Get my assigned tickets (Engineer)",
)
async def get_engineer_tickets(
    current_user: dict = Depends(require_role("engineer")),
):
    return await _service.get_engineer_assignments(current_user["user_id"])
