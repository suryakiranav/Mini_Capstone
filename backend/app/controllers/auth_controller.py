from fastapi import APIRouter
from app.schemas.auth_schema import RegisterRequest, LoginRequest, TokenResponse
from app.services.auth_service import AuthService

router = APIRouter(prefix="/auth", tags=["Auth"])
_service = AuthService()


@router.post("/register", status_code=201, summary="Register a new user")
async def register(payload: RegisterRequest):
    return await _service.register(payload)


@router.post("/login", response_model=TokenResponse, summary="Login and get JWT token")
async def login(payload: LoginRequest):
    return await _service.login(payload)
