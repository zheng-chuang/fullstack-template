"""Database configuration using SQLModel"""

import os
from datetime import datetime, timezone
from typing import Generator

from sqlmodel import Session, SQLModel, create_engine


def utc_now() -> datetime:
    """Return current UTC time (timezone-aware)"""
    return datetime.now(timezone.utc)


# Import all models to register them with SQLModel.metadata
from app.models.user import User  # noqa: F401, E402

# Database URL
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./app.db")

# Engine
engine = create_engine(DATABASE_URL, echo=False)


def create_db_and_tables() -> None:
    """Create all database tables"""
    SQLModel.metadata.create_all(engine)


def init_db() -> None:
    """Initialize database - create tables"""
    create_db_and_tables()


def get_session() -> Generator[Session, None, None]:
    """Dependency injection for database session"""
    with Session(engine) as session:
        yield session
