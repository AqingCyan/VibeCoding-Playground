from sqlalchemy import Column, BigInteger, String, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base


class Tag(Base):
    __tablename__ = "tags"

    id = Column(BigInteger, primary_key=True, index=True)
    name = Column(String(50), nullable=False, unique=True, index=True)
    color = Column(String(7), nullable=False, default='#3B82F6')
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # 多对多关系
    tickets = relationship(
        "Ticket",
        secondary="ticket_tags",
        back_populates="tags",
        lazy="selectin"
    )
