from sqlalchemy import Table, Column, BigInteger, DateTime, ForeignKey
from sqlalchemy.sql import func
from app.database import Base

# 多对多关联表
ticket_tags = Table(
    'ticket_tags',
    Base.metadata,
    Column('ticket_id', BigInteger, ForeignKey('tickets.id', ondelete='CASCADE'), primary_key=True),
    Column('tag_id', BigInteger, ForeignKey('tags.id', ondelete='CASCADE'), primary_key=True),
    Column('created_at', DateTime(timezone=True), server_default=func.now()),
)
