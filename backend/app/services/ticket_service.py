from bson import ObjectId
from app.repositories.ticket_repository import TicketRepository
from app.models.ticket_model import TicketModel
from app.schemas.ticket_schema import CreateTicketRequest, TicketResponse
from app.exceptions.custom_exceptions import NotFoundException, InvalidOperationException
from app.utils.constants import TicketStatus, IssueType


def _serialize(ticket: TicketModel) -> TicketResponse:
    return TicketResponse(
        id=str(ticket._id),
        user_id=str(ticket.user_id),
        issue_type=ticket.issue_type,
        description=ticket.description,
        location=ticket.location,
        status=ticket.status,
        created_at=ticket.created_at,
        updated_at=ticket.updated_at,
    )


class TicketService:
    def __init__(self):
        self.ticket_repo = TicketRepository()

    async def create_ticket(
        self, payload: CreateTicketRequest, user_id: str
    ) -> TicketResponse:
        allowed_types = [IssueType.NO_SIGNAL, IssueType.SLOW_INTERNET, IssueType.CALL_DROP, IssueType.OTHER]
        if payload.issue_type not in allowed_types:
            raise InvalidOperationException(
                f"Invalid issue_type '{payload.issue_type}'. Allowed: {allowed_types}"
            )

        ticket = TicketModel(
            user_id=ObjectId(user_id),
            issue_type=payload.issue_type,
            description=payload.description,
            location=payload.location,
        )
        await self.ticket_repo.create(ticket)
        return _serialize(ticket)

    async def get_my_tickets(self, user_id: str) -> list[TicketResponse]:
        tickets = await self.ticket_repo.find_by_user(user_id)
        return [_serialize(t) for t in tickets]

    async def get_all_tickets(self, status: str = None) -> list[TicketResponse]:
        tickets = await self.ticket_repo.find_all(status)
        return [_serialize(t) for t in tickets]

    async def get_ticket_by_id(self, ticket_id: str) -> TicketResponse:
        ticket = await self.ticket_repo.find_by_id(ticket_id)
        if not ticket:
            raise NotFoundException(f"Ticket '{ticket_id}' not found.")
        return _serialize(ticket)

    async def update_status(self, ticket_id: str, new_status: str) -> TicketResponse:
        allowed = [TicketStatus.OPEN, TicketStatus.ASSIGNED, TicketStatus.RESOLVED]
        if new_status not in allowed:
            raise InvalidOperationException(f"Invalid status '{new_status}'. Allowed: {allowed}")

        ticket = await self.ticket_repo.find_by_id(ticket_id)
        if not ticket:
            raise NotFoundException(f"Ticket '{ticket_id}' not found.")

        if ticket.status == TicketStatus.RESOLVED:
            raise InvalidOperationException("Cannot change the status of a resolved ticket.")

        await self.ticket_repo.update_status(ticket_id, new_status)
        ticket.status = new_status
        return _serialize(ticket)
