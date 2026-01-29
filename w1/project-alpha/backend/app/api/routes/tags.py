from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.schemas.tag import TagCreate, TagUpdate, TagResponse
from app.services.tag_service import TagService

router = APIRouter()


@router.get("/tags", response_model=List[TagResponse])
def get_tags(db: Session = Depends(get_db)):
    """获取所有标签（包含每个标签的 Ticket 数量）"""
    tags = TagService.get_all_tags(db)
    return tags


@router.post("/tags", response_model=TagResponse, status_code=201)
def create_tag(tag: TagCreate, db: Session = Depends(get_db)):
    """创建新标签"""
    return TagService.create_tag(db, tag)


@router.put("/tags/{tag_id}", response_model=TagResponse)
def update_tag(tag_id: int, tag_update: TagUpdate, db: Session = Depends(get_db)):
    """更新标签"""
    return TagService.update_tag(db, tag_id, tag_update)


@router.delete("/tags/{tag_id}")
def delete_tag(tag_id: int, db: Session = Depends(get_db)):
    """删除标签（级联删除关联关系）"""
    TagService.delete_tag(db, tag_id)
    return {"message": "Tag deleted successfully"}
