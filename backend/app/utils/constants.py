class UserRoles:
    CUSTOMER = "customer"
    ENGINEER = "engineer"
    ADMIN = "admin"
    ALL = [CUSTOMER, ENGINEER, ADMIN]


class TicketStatus:
    OPEN = "open"
    ASSIGNED = "assigned"
    RESOLVED = "resolved"


class AssignmentStatus:
    ASSIGNED = "assigned"
    COMPLETED = "completed"


class NetworkNodeStatus:
    ACTIVE = "active"
    DOWN = "down"
    MAINTENANCE = "maintenance"


class IssueType:
    NO_SIGNAL = "no_signal"
    SLOW_INTERNET = "slow_internet"
    CALL_DROP = "call_drop"
    OTHER = "other"
