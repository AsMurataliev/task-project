from sqlalchemy.orm import Session
from typing import Dict, List
from app.models.task import Task, TaskStatus
from app.repositories.task_repository import TaskRepository
from app.repositories.project_repository import ProjectRepository

class AnalyticsService:
    def __init__(self, db: Session):
        self.db = db
        self.task_repo = TaskRepository(db)
        self.project_repo = ProjectRepository(db)
    
    def get_project_statistics(self, project_id: int) -> Dict:
        """Получить статистику по проекту"""
        tasks = self.task_repo.get_by_project(project_id)
        
        total_tasks = len(tasks)
        status_counts = self.task_repo.count_by_status(project_id)
        
        # Подсчет по исполнителям
        assignee_stats = {}
        for task in tasks:
            if task.assignee_id:
                if task.assignee_id not in assignee_stats:
                    assignee_stats[task.assignee_id] = {"total": 0, "done": 0}
                assignee_stats[task.assignee_id]["total"] += 1
                if task.status == TaskStatus.DONE:
                    assignee_stats[task.assignee_id]["done"] += 1
        
        return {
            "total_tasks": total_tasks,
            "status_counts": status_counts,
            "assignee_stats": assignee_stats,
            "completion_rate": round(
                (status_counts.get("done", 0) / total_tasks * 100) if total_tasks > 0 else 0, 
                2
            )
        }
    
    def get_user_activity(self, user_id: int) -> Dict:
        """Получить активность пользователя"""
        user_tasks = self.task_repo.get_user_tasks(user_id)
        user_projects = self.project_repo.get_user_projects(user_id)
        
        task_status_counts = {
            "todo": sum(1 for t in user_tasks if t.status == TaskStatus.TODO),
            "in_progress": sum(1 for t in user_tasks if t.status == TaskStatus.IN_PROGRESS),
            "done": sum(1 for t in user_tasks if t.status == TaskStatus.DONE),
        }
        
        return {
            "total_projects": len(user_projects),
            "total_tasks": len(user_tasks),
            "task_status_counts": task_status_counts,
        }
    
    def get_overall_statistics(self, user_id: int) -> Dict:
        """Общая статистика пользователя"""
        project_stats = []
        user_projects = self.project_repo.get_user_projects(user_id)
        
        for project in user_projects:
            stats = self.get_project_statistics(project.id)
            project_stats.append({
                "project_id": project.id,
                "project_title": project.title,
                **stats
            })
        
        activity = self.get_user_activity(user_id)
        
        return {
            "activity": activity,
            "projects": project_stats,
        }

