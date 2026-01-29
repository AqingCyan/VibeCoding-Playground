from sqlalchemy import Column, BigInteger, String, Text, DateTime, Enum as SQLEnum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base
import enum


class TicketStatus(str, enum.Enum):
    PENDING = "pending"
    COMPLETED = "completed"


class Ticket(Base):
    __tablename__ = "tickets"

    id = Column(BigInteger, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)
    status = Column(
        SQLEnum(TicketStatus),
        nullable=False,
        default=TicketStatus.PENDING,
        index=True
    )
    created_at = Column(DateTime(timezone=True), server_default=func.now(), index=True)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    # 多对多关系
    tags = relationship(
        "Tag",
        secondary="ticket_tags",
        back_populates="tickets",
        lazy="selectin"
    )
