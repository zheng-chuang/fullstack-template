"""User model"""

from datetime import datetime
from typing import Optional

from sqlmodel import Field, SQLModel

from app.database import utc_now


class User(SQLModel, table=True):
    """User database model"""

    __tablename__ = "users"

    id: Optional[int] = Field(default=None, primary_key=True)
    email: str = Field(unique=True, index=True)
    username: str = Field(unique=True, index=True)
    hashed_password: str
    is_active: bool = Field(default=True)
    created_at: datetime = Field(default_factory=utc_now)
    updated_at: datetime = Field(default_factory=utc_now)


class UserCreate(SQLModel):
    """Schema for creating a user"""

    email: str
    username: str
    password: str


class UserResponse(SQLModel):
    """Schema for user response (without password)"""

    id: int
    email: str
    username: str
    is_active: bool
    created_at: datetime
