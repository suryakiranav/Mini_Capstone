from pydantic import BaseModel, EmailStr, Field, field_validator
from app.utils.validators import Validators


class RegisterRequest(BaseModel):
    name: str = Field(alias="username")
    email: EmailStr
    password: str
    role: str = "customer"

    @field_validator("role")
    @classmethod
    def validate_role(cls, v):
        allowed = ["customer", "engineer", "admin"]
        if v not in allowed:
            raise ValueError(f"Role must be one of {allowed}")
        return v

    @field_validator("password")
    @classmethod
    def validate_password(cls, v):
        if not Validators.is_strong_password(v):
            raise ValueError("Password must be 8+ chars with at least one digit and uppercase letter.")
        return v


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str
