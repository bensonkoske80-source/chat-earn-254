from pydantic import BaseModel, Field
from typing import Optional


class RegisterRequest(BaseModel):
    username: str = Field(min_length=3, max_length=50)
    phone: str = Field(min_length=10, max_length=20)
    password: str = Field(min_length=6)
    role: str = Field(default="chatter", pattern="^(chatter|foreigner)$")


class LoginRequest(BaseModel):
    phone: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: "UserResponse"


class UserResponse(BaseModel):
    id: str
    username: str
    phone: str
    role: str
    photo_url: Optional[str] = None
    country: Optional[str] = None

    class Config:
        from_attributes = True
