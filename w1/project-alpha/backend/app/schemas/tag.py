from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional
import re


class TagBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=50)
    color: str = Field(default='#3B82F6', pattern=r'^#[0-9A-Fa-f]{6}$')


class TagCreate(TagBase):
    pass


class TagUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=50)
    color: Optional[str] = Field(None, pattern=r'^#[0-9A-Fa-f]{6}$')


class TagResponse(BaseModel):
    id: int
    name: str
    color: str
    ticket_count: int = 0
    created_at: datetime

    class Config:
        from_attributes = True
