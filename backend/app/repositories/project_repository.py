from sqlalchemy.orm import Session
from typing import List, Optional
from app.models.project import Project
from app.repositories.base_repository import BaseRepository

class ProjectRepository(BaseRepository[Project]):
    def __init__(self, db: Session):
        super().__init__(Project, db)
    
    def get_user_projects(self, user_id: int, skip: int = 0, limit: int = 100) -> List[Project]:
        """Получить все проекты пользователя"""
        return self.db.query(Project).filter(
            Project.owner_id == user_id
        ).offset(skip).limit(limit).all()
    
    def get_by_owner(self, project_id: int, user_id: int) -> Optional[Project]:
        """Получить проект по ID только если пользователь владелец"""
        return self.db.query(Project).filter(
            Project.id == project_id,
            Project.owner_id == user_id
        ).first()
    
    def count_user_projects(self, user_id: int) -> int:
        """Подсчитать количество проектов пользователя"""
        return self.db.query(Project).filter(Project.owner_id == user_id).count()

