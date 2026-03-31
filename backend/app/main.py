from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.base import BaseHTTPMiddleware
from app.core.database import database
from app.middleware.logging import logging_middleware
from app.middleware.rate_limiter import rate_limit_middleware
from app.exceptions.exception_handlers import register_exception_handlers
from app.controllers.auth_controller import router as auth_router
from app.controllers.ticket_controller import router as ticket_router
from app.controllers.network_controller import router as network_router
from app.controllers.assignment_controller import router as assignment_router
from app.controllers.admin_controller import router as admin_router


def create_app() -> FastAPI:
    app = FastAPI(
        title="Telecom Network Fault Management & Ticketing System",
        description=(
            "NOC-grade platform for managing tower outages, customer complaint tickets, "
            "field engineer dispatch, and SLA monitoring."
        ),
        version="1.0.0",
        docs_url="/docs",
        redoc_url="/redoc",
    )

    @app.on_event("startup")
    async def startup():
        await database.connect()

    @app.on_event("shutdown")
    async def shutdown():
        await database.disconnect()

    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],          
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    
    app.add_middleware(BaseHTTPMiddleware, dispatch=rate_limit_middleware)
    app.add_middleware(BaseHTTPMiddleware, dispatch=logging_middleware)
    register_exception_handlers(app)
    app.include_router(auth_router)
    app.include_router(ticket_router)
    app.include_router(network_router)
    app.include_router(assignment_router)
    app.include_router(admin_router)

    @app.get("/health", tags=["Health"])
    async def health_check():
        return {"status": "ok", "service": "Telecom Fault API"}

    return app


app = create_app()
