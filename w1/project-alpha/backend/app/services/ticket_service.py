from sqlalchemy.orm import Session
from sqlalchemy import func, or_, and_
from typing import List, Optional
from fastapi import HTTPException, status

from app.models.ticket import Ticket, TicketStatus
from app.models.tag import Tag
from app.schemas.ticket import TicketCreate, TicketUpdate


class TicketService:
    @staticmethod
    def get_tickets(
        db: Session,
        status_filter: Optional[str] = None,
        tag_ids: Optional[List[int]] = None,
        tag_filter_mode: str = "or",
        search: Optional[str] = None,
        sort_by: str = "created_at",
        sort_order: str = "desc"
    ) -> List[Ticket]:
        """
        获取 Ticket 列表

        Args:
            db: 数据库会话
            status_filter: 状态过滤（pending/completed/all）
            tag_ids: 标签 ID 列表
            tag_filter_mode: 标签过滤模式（or/and）
            search: 搜索关键词（标题模糊匹配）
            sort_by: 排序字段（created_at/updated_at/title）
            sort_order: 排序方向（asc/desc）
        """
        query = db.query(Ticket)

        # 状态过滤
        if status_filter and status_filter != "all":
            query = query.filter(Ticket.status == status_filter)

        # 标签过滤
        if tag_ids:
            if tag_filter_mode == "and":
                # AND 模式：同时包含所有标签
                for tag_id in tag_ids:
                    query = query.filter(Ticket.tags.any(Tag.id == tag_id))
            else:
                # OR 模式：包含任一标签
                query = query.filter(Ticket.tags.any(Tag.id.in_(tag_ids)))

        # 标题搜索（模糊匹配，不区分大小写）
        if search:
            query = query.filter(Ticket.title.ilike(f"%{search}%"))

        # 排序
        if sort_by == "title":
            order_column = Ticket.title
        elif sort_by == "updated_at":
            order_column = Ticket.updated_at
        else:
            order_column = Ticket.created_at

        if sort_order == "asc":
            query = query.order_by(order_column.asc())
        else:
            query = query.order_by(order_column.desc())

        return query.all()

    @staticmethod
    def get_ticket_by_id(db: Session, ticket_id: int) -> Ticket:
        """获取单个 Ticket 详情"""
        ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
        if not ticket:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Ticket with id {ticket_id} not found"
            )
        return ticket

    @staticmethod
    def create_ticket(db: Session, ticket: TicketCreate) -> Ticket:
        """创建 Ticket"""
        # 创建 Ticket 记录
        db_ticket = Ticket(
            title=ticket.title,
            description=ticket.description,
            status=TicketStatus.PENDING
        )

        # 关联标签
        if ticket.tag_ids:
            tags = db.query(Tag).filter(Tag.id.in_(ticket.tag_ids)).all()
            db_ticket.tags = tags

        db.add(db_ticket)
        db.commit()
        db.refresh(db_ticket)

        return db_ticket

    @staticmethod
    def update_ticket(db: Session, ticket_id: int, ticket_update: TicketUpdate) -> Ticket:
        """更新 Ticket"""
        db_ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
        if not db_ticket:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Ticket with id {ticket_id} not found"
            )

        # 更新基本信息
        update_data = ticket_update.model_dump(exclude_unset=True, exclude={'tag_ids'})
        for field, value in update_data.items():
            setattr(db_ticket, field, value)

        # 更新标签关联
        if ticket_update.tag_ids is not None:
            tags = db.query(Tag).filter(Tag.id.in_(ticket_update.tag_ids)).all()
            db_ticket.tags = tags

        db.commit()
        db.refresh(db_ticket)

        return db_ticket

    @staticmethod
    def delete_ticket(db: Session, ticket_id: int) -> None:
        """删除 Ticket（硬删除）"""
        db_ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
        if not db_ticket:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Ticket with id {ticket_id} not found"
            )

        db.delete(db_ticket)
        db.commit()

    @staticmethod
    def toggle_ticket_status(db: Session, ticket_id: int) -> Ticket:
        """切换 Ticket 状态（pending ↔ completed）"""
        db_ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
        if not db_ticket:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Ticket with id {ticket_id} not found"
            )

        # 切换状态
        if db_ticket.status == TicketStatus.PENDING:
            db_ticket.status = TicketStatus.COMPLETED
        else:
            db_ticket.status = TicketStatus.PENDING

        db.commit()
        db.refresh(db_ticket)

        return db_ticket
