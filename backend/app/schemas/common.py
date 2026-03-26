from pydantic import BaseModel, Field
from typing import Optional, Generic, TypeVar, List, Any
from uuid import UUID
from datetime import datetime


class PaginationParams(BaseModel):
    skip: int = Field(default=0, ge=0)
    limit: int = Field(default=50, ge=1, le=1000)


class PaginatedResponse(BaseModel, Generic[T]):
    items: List[Any]
    total: int
    skip: int
    limit: int
    has_more: bool


class MessageResponse(BaseModel):
    message: str


class ErrorResponse(BaseModel):
    detail: str
    code: Optional[str] = None


class HealthResponse(BaseModel):
    status: str = "ok"
    environment: str
    version: str = "1.0.0"
    timestamp: datetime


# Generic type for paginated responses
T = TypeVar("T")


class Page(BaseModel, Generic[T]):
    items: List[T]
    total: int
    page: int
    size: int
    pages: int

    @classmethod
    def create(
        cls,
        items: List[T],
        total: int,
        page: int = 1,
        size: int = 50,
    ) -> "Page[T]":
        pages = (total + size - 1) // size if size > 0 else 0
        return cls(items=items, total=total, page=page, size=size, pages=pages)
