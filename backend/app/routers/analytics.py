from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import Dict
from app.database import get_db
from app.models.user import User
from app.utils.dependencies import get_current_user
from app.services.analytics_service import AnalyticsService

router = APIRouter()

@router.get("/stats/overall", response_model=Dict)
async def get_overall_stats(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Получить общую статистику пользователя"""
    analytics_service = AnalyticsService(db)
    return analytics_service.get_overall_statistics(current_user.id)

@router.get("/stats/project/{project_id}", response_model=Dict)
async def get_project_stats(
    project_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Получить статистику по проекту"""
    from app.repositories.project_repository import ProjectRepository
    project_repo = ProjectRepository(db)
    
    project = project_repo.get_by_owner(project_id, current_user.id)
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Проект не найден"
        )
    
    analytics_service = AnalyticsService(db)
    return analytics_service.get_project_statistics(project_id)

@router.get("/stats/activity", response_model=Dict)
async def get_user_activity(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Получить активность пользователя"""
    analytics_service = AnalyticsService(db)
    return analytics_service.get_user_activity(current_user.id)

