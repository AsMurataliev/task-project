from sqlalchemy.orm import Session
from typing import List, Optional
from sqlalchemy import and_
from app.models.task import Task, TaskStatus
from app.repositories.base_repository import BaseRepository

class TaskRepository(BaseRepository[Task]):
    def __init__(self, db: Session):
        super().__init__(Task, db)
    
    def get_by_project(self, project_id: int) -> List[Task]:
        """Получить все задачи проекта"""
        return self.db.query(Task).filter(Task.project_id == project_id).all()
    
    def get_by_status(self, project_id: int, status: TaskStatus) -> List[Task]:
        """Получить задачи проекта по статусу"""
        return self.db.query(Task).filter(
            Task.project_id == project_id,
            Task.status == status
        ).all()
    
    def get_user_tasks(self, user_id: int, project_id: Optional[int] = None) -> List[Task]:
        """Получить задачи пользователя (где он исполнитель или создатель)"""
        query = self.db.query(Task).filter(
            (Task.assignee_id == user_id) | (Task.created_by == user_id)
        )
        if project_id:
            query = query.filter(Task.project_id == project_id)
        return query.all()
    
    def count_by_status(self, project_id: int) -> dict:
        """Подсчитать задачи по статусам для проекта (аналитика)"""
        return {
            "todo": self.db.query(Task).filter(
                Task.project_id == project_id,
                Task.status == TaskStatus.TODO
            ).count(),
            "in_progress": self.db.query(Task).filter(
                Task.project_id == project_id,
                Task.status == TaskStatus.IN_PROGRESS
            ).count(),
            "done": self.db.query(Task).filter(
                Task.project_id == project_id,
                Task.status == TaskStatus.DONE
            ).count(),
        }

