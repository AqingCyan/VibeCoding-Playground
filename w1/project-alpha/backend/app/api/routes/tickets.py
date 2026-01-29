from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import List, Optional

from app.database import get_db
from app.schemas.ticket import TicketCreate, TicketUpdate, TicketResponse, TicketListResponse
from app.services.ticket_service import TicketService

router = APIRouter()


@router.get("/tickets", response_model=TicketListResponse)
def get_tickets(
    status: Optional[str] = Query(None, description="Filter by status: pending, completed, or all"),
    tags: Optional[str] = Query(None, description="Comma-separated tag IDs"),
    tag_filter_mode: str = Query("or", description="Tag filter mode: or, and"),
    search: Optional[str] = Query(None, description="Search by title"),
    sort_by: str = Query("created_at", description="Sort by: created_at, updated_at, title"),
    sort_order: str = Query("desc", description="Sort order: asc, desc"),
    db: Session = Depends(get_db)
):
    """获取 Ticket 列表（支持过滤、搜索、排序）"""
    # 解析标签 ID
    tag_ids = None
    if tags:
        try:
            tag_ids = [int(tag_id) for tag_id in tags.split(",")]
        except ValueError:
            tag_ids = None

    tickets = TicketService.get_tickets(
        db=db,
        status_filter=status,
        tag_ids=tag_ids,
        tag_filter_mode=tag_filter_mode,
        search=search,
        sort_by=sort_by,
        sort_order=sort_order
    )

    return TicketListResponse(tickets=tickets, total=len(tickets))


@router.get("/tickets/{ticket_id}", response_model=TicketResponse)
def get_ticket(ticket_id: int, db: Session = Depends(get_db)):
    """获取单个 Ticket 详情"""
    return TicketService.get_ticket_by_id(db, ticket_id)


@router.post("/tickets", response_model=TicketResponse, status_code=201)
def create_ticket(ticket: TicketCreate, db: Session = Depends(get_db)):
    """创建 Ticket"""
    return TicketService.create_ticket(db, ticket)


@router.put("/tickets/{ticket_id}", response_model=TicketResponse)
def update_ticket(ticket_id: int, ticket_update: TicketUpdate, db: Session = Depends(get_db)):
    """更新 Ticket"""
    return TicketService.update_ticket(db, ticket_id, ticket_update)


@router.delete("/tickets/{ticket_id}")
def delete_ticket(ticket_id: int, db: Session = Depends(get_db)):
    """删除 Ticket"""
    TicketService.delete_ticket(db, ticket_id)
    return {"message": "Ticket deleted successfully"}


@router.patch("/tickets/{ticket_id}/toggle-status", response_model=TicketResponse)
def toggle_ticket_status(ticket_id: int, db: Session = Depends(get_db)):
    """切换 Ticket 状态（pending ↔ completed）"""
    return TicketService.toggle_ticket_status(db, ticket_id)
