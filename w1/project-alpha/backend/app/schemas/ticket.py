from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional, List


# Tag schema for nested response
class TagInTicket(BaseModel):
    id: int
    name: str
    color: str

    class Config:
        from_attributes = True


class TicketCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = None
    tag_ids: List[int] = []


class TicketUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = None
    status: Optional[str] = None
    tag_ids: Optional[List[int]] = None


class TicketResponse(BaseModel):
    id: int
    title: str
    description: Optional[str]
    status: str
    tags: List[TagInTicket]
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class TicketListResponse(BaseModel):
    tickets: List[TicketResponse]
    total: int
