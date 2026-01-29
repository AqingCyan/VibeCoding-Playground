from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Optional
from fastapi import HTTPException, status

from app.models.tag import Tag
from app.models.ticket_tag import ticket_tags
from app.schemas.tag import TagCreate, TagUpdate


class TagService:
    @staticmethod
    def get_all_tags(db: Session) -> List[Tag]:
        """获取所有标签，并统计每个标签的 Ticket 数量"""
        tags = db.query(Tag).all()

        # 为每个标签计算关联的 Ticket 数量
        for tag in tags:
            count = db.query(func.count(ticket_tags.c.ticket_id)).filter(
                ticket_tags.c.tag_id == tag.id
            ).scalar()
            tag.ticket_count = count or 0

        return tags

    @staticmethod
    def get_tag_by_id(db: Session, tag_id: int) -> Tag:
        """根据 ID 获取标签"""
        tag = db.query(Tag).filter(Tag.id == tag_id).first()
        if not tag:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Tag with id {tag_id} not found"
            )

        # 计算关联的 Ticket 数量
        count = db.query(func.count(ticket_tags.c.ticket_id)).filter(
            ticket_tags.c.tag_id == tag.id
        ).scalar()
        tag.ticket_count = count or 0

        return tag

    @staticmethod
    def create_tag(db: Session, tag: TagCreate) -> Tag:
        """创建新标签"""
        # 检查标签名称是否已存在
        existing_tag = db.query(Tag).filter(Tag.name == tag.name).first()
        if existing_tag:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Tag with name '{tag.name}' already exists"
            )

        db_tag = Tag(**tag.model_dump())
        db.add(db_tag)
        db.commit()
        db.refresh(db_tag)

        # 新标签的 ticket_count 为 0
        db_tag.ticket_count = 0

        return db_tag

    @staticmethod
    def update_tag(db: Session, tag_id: int, tag_update: TagUpdate) -> Tag:
        """更新标签信息"""
        db_tag = db.query(Tag).filter(Tag.id == tag_id).first()
        if not db_tag:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Tag with id {tag_id} not found"
            )

        # 如果更新名称，检查新名称是否已存在
        if tag_update.name and tag_update.name != db_tag.name:
            existing_tag = db.query(Tag).filter(Tag.name == tag_update.name).first()
            if existing_tag:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Tag with name '{tag_update.name}' already exists"
                )

        # 更新字段
        update_data = tag_update.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_tag, field, value)

        db.commit()
        db.refresh(db_tag)

        # 计算关联的 Ticket 数量
        count = db.query(func.count(ticket_tags.c.ticket_id)).filter(
            ticket_tags.c.tag_id == db_tag.id
        ).scalar()
        db_tag.ticket_count = count or 0

        return db_tag

    @staticmethod
    def delete_tag(db: Session, tag_id: int) -> None:
        """删除标签（级联删除关联关系）"""
        db_tag = db.query(Tag).filter(Tag.id == tag_id).first()
        if not db_tag:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Tag with id {tag_id} not found"
            )

        db.delete(db_tag)
        db.commit()
