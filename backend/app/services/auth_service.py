from app.repositories.user_repository import UserRepository
from app.models.user_model import UserModel
from app.core.security import SecurityUtils
from app.schemas.auth_schema import RegisterRequest, LoginRequest, TokenResponse
from app.exceptions.custom_exceptions import (
    DuplicateResourceException,
    UnauthorizedException,
    NotFoundException,
)


class AuthService:

    def __init__(self):
        self.user_repo = UserRepository()

    async def register(self, payload: RegisterRequest) -> dict:
        existing = await self.user_repo.find_by_email(payload.email)
        if existing:
            raise DuplicateResourceException(
                f"A user with email '{payload.email}' already exists."
            )

        hashed_pw = SecurityUtils.hash_password(payload.password)
        new_user = UserModel(
            name=payload.name,
            email=payload.email,
            hashed_password=hashed_pw,
            role=payload.role,
        )
        await self.user_repo.create(new_user)

        return {
            "id": str(new_user._id),
            "name": new_user.name,
            "email": new_user.email,
            "role": new_user.role,
        }

    async def login(self, payload: LoginRequest) -> TokenResponse:
        user = await self.user_repo.find_by_email(payload.email)
        if not user:
            raise NotFoundException(f"No account found for email '{payload.email}'.")

        if not SecurityUtils.verify_password(payload.password, user.hashed_password):
            raise UnauthorizedException("Invalid password.")

        if not user.is_active:
            raise UnauthorizedException("Account is deactivated. Contact support.")

        token = SecurityUtils.create_access_token(
            data={"sub": str(user._id), "role": user.role}
        )
        return TokenResponse(access_token=token, role=user.role)
