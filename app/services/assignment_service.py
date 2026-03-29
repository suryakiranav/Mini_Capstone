from bson import ObjectId
from app.repositories.assignment_repository import AssignmentRepository
from app.repositories.ticket_repository import TicketRepository
from app.repositories.user_repository import UserRepository
from app.models.assignment_model import AssignmentModel
from app.schemas.assignment_schema import AssignTicketRequest, AssignmentResponse
from app.exceptions.custom_exceptions import (
    NotFoundException,
    InvalidOperationException,
)
from app.utils.constants import TicketStatus, AssignmentStatus, UserRoles


def _serialize(assignment: AssignmentModel) -> AssignmentResponse:
    return AssignmentResponse(
        id=str(assignment._id),
        ticket_id=str(assignment.ticket_id),
        engineer_id=str(assignment.engineer_id),
        status=assignment.status,
        assigned_at=assignment.assigned_at,
        completed_at=assignment.completed_at,
        notes=assignment.notes,
    )


class AssignmentService:
    def __init__(self):
        self.assignment_repo = AssignmentRepository()
        self.ticket_repo = TicketRepository()
        self.user_repo = UserRepository()

    async def assign_ticket(
        self, ticket_id: str, payload: AssignTicketRequest
    ) -> AssignmentResponse:
        ticket = await self.ticket_repo.find_by_id(ticket_id)
        if not ticket:
            raise NotFoundException(f"Ticket '{ticket_id}' not found.")

        if ticket.status != TicketStatus.OPEN:
            raise InvalidOperationException(
                f"Ticket must be 'open' to assign. Current status: '{ticket.status}'."
            )

        engineer = await self.user_repo.find_by_id(payload.engineer_id)
        if not engineer:
            raise NotFoundException(f"Engineer '{payload.engineer_id}' not found.")

        if engineer.role != UserRoles.ENGINEER:
            raise InvalidOperationException(
                f"User '{payload.engineer_id}' is not an engineer."
            )

        existing = await self.assignment_repo.find_by_ticket(ticket_id)
        if existing:
            raise InvalidOperationException(
                f"Ticket '{ticket_id}' already has an active assignment."
            )

        assignment = AssignmentModel(
            ticket_id=ObjectId(ticket_id),
            engineer_id=ObjectId(payload.engineer_id),
        )
        await self.assignment_repo.create(assignment)
        await self.ticket_repo.update_status(ticket_id, TicketStatus.ASSIGNED)

        return _serialize(assignment)

    async def resolve_ticket(
        self, ticket_id: str, engineer_id: str, notes: str = None
    ) -> AssignmentResponse:
        ticket = await self.ticket_repo.find_by_id(ticket_id)
        if not ticket:
            raise NotFoundException(f"Ticket '{ticket_id}' not found.")

        if ticket.status != TicketStatus.ASSIGNED:
            raise InvalidOperationException(
                f"Ticket must be 'assigned' to resolve. Current status: '{ticket.status}'."
            )

        assignment = await self.assignment_repo.find_by_ticket(ticket_id)
        if not assignment:
            raise NotFoundException(f"No assignment found for ticket '{ticket_id}'.")

        if str(assignment.engineer_id) != engineer_id:
            raise InvalidOperationException("You are not assigned to this ticket.")

        await self.assignment_repo.update_status(
            str(assignment._id), AssignmentStatus.COMPLETED, notes
        )
        await self.ticket_repo.update_status(ticket_id, TicketStatus.RESOLVED)

        assignment.status = AssignmentStatus.COMPLETED
        assignment.notes = notes
        return _serialize(assignment)

    async def get_engineer_assignments(self, engineer_id: str) -> list[AssignmentResponse]:
        assignments = await self.assignment_repo.find_by_engineer(engineer_id)
        return [_serialize(a) for a in assignments]
