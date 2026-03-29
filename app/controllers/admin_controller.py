from fastapi import APIRouter, Depends
from app.core.dependencies import require_role
from app.repositories.ticket_repository import TicketRepository
from app.repositories.network_repository import NetworkRepository
from app.repositories.user_repository import UserRepository

router = APIRouter(prefix="/admin", tags=["Admin"])

_ticket_repo = TicketRepository()
_network_repo = NetworkRepository()
_user_repo = UserRepository()


@router.get(
    "/reports",
    summary="SLA & performance metrics (Admin)",
    dependencies=[Depends(require_role("admin"))],
)
async def get_reports():
    
    ticket_stats = await _ticket_repo.count_by_status()
    network_stats = await _network_repo.count_by_status()
    engineers = await _user_repo.find_all_by_role("engineer")

    total_tickets = sum(ticket_stats.values())
    resolved = ticket_stats.get("resolved", 0)
    resolution_rate = round((resolved / total_tickets * 100), 2) if total_tickets else 0.0

    return {
        "ticket_summary": {
            "total": total_tickets,
            "open": ticket_stats.get("open", 0),
            "assigned": ticket_stats.get("assigned", 0),
            "resolved": resolved,
            "resolution_rate_pct": resolution_rate,
        },
        "network_summary": {
            "active_towers": network_stats.get("active", 0),
            "down_towers": network_stats.get("down", 0),
            "maintenance_towers": network_stats.get("maintenance", 0),
        },
        "engineer_count": len(engineers),
    }


@router.get(
    "/engineers",
    summary="List all engineers (Admin)",
    dependencies=[Depends(require_role("admin"))],
)
async def list_engineers():
    engineers = await _user_repo.find_all_by_role("engineer")
    return [
        {
            "id": str(e._id),
            "name": e.name,
            "email": e.email,
            "is_active": e.is_active,
        }
        for e in engineers
    ]
