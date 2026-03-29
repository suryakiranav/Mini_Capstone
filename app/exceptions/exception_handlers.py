from fastapi import Request
from fastapi.responses import JSONResponse
from app.exceptions.custom_exceptions import (
    NotFoundException,
    DuplicateResourceException,
    UnauthorizedException,
    InvalidOperationException,
    ValidationException,
)


async def not_found_handler(request: Request, exc: NotFoundException):
    return JSONResponse(status_code=404, content={"detail": exc.message})


async def duplicate_resource_handler(request: Request, exc: DuplicateResourceException):
    return JSONResponse(status_code=409, content={"detail": exc.message})


async def unauthorized_handler(request: Request, exc: UnauthorizedException):
    return JSONResponse(status_code=403, content={"detail": exc.message})


async def invalid_operation_handler(request: Request, exc: InvalidOperationException):
    return JSONResponse(status_code=400, content={"detail": exc.message})


async def validation_exception_handler(request: Request, exc: ValidationException):
    return JSONResponse(status_code=422, content={"detail": exc.message})


def register_exception_handlers(app):
    app.add_exception_handler(NotFoundException, not_found_handler)
    app.add_exception_handler(DuplicateResourceException, duplicate_resource_handler)
    app.add_exception_handler(UnauthorizedException, unauthorized_handler)
    app.add_exception_handler(InvalidOperationException, invalid_operation_handler)
    app.add_exception_handler(ValidationException, validation_exception_handler)
