"""
Seeder для заполнения базы данных начальными данными
"""
from sqlalchemy.orm import Session
from app.models.user import User
from app.models.project import Project
from app.models.task import Task, TaskStatus
from app.services.auth_services import AuthService

def init_database(db: Session):
    """Создает начальные данные для тестирования"""
    
    # Создаем тестового пользователя
    test_user_email = "test@example.com"
    existing_user = db.query(User).filter(User.email == test_user_email).first()
    
    if not existing_user:
        user = User(
            email=test_user_email,
            full_name="Тестовый Пользователь",
            hashed_password=AuthService.get_password_hash("test123"),
            is_active=True
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        print(f"✓ Создан пользователь: {user.email}")
    else:
        user = existing_user
        print(f"✓ Пользователь уже существует: {user.email}")
    
    # Создаем тестовый проект
    test_project = db.query(Project).filter(Project.title == "Мой первый проект").first()
    
    if not test_project:
        project = Project(
            title="Мой первый проект",
            description="Это тестовый проект для демонстрации функционала",
            owner_id=user.id
        )
        db.add(project)
        db.commit()
        db.refresh(project)
        print(f"✓ Создан проект: {project.title}")
    else:
        project = test_project
        print(f"✓ Проект уже существует: {project.title}")
    
    # Создаем тестовые задачи
    tasks_data = [
        {"title": "Настроить окружение", "status": TaskStatus.DONE},
        {"title": "Изучить документацию", "status": TaskStatus.IN_PROGRESS},
        {"title": "Написать тесты", "status": TaskStatus.TODO},
        {"title": "Деплой приложения", "status": TaskStatus.TODO},
    ]
    
    created_count = 0
    for task_data in tasks_data:
        existing_task = db.query(Task).filter(
            Task.title == task_data["title"],
            Task.project_id == project.id
        ).first()
        
        if not existing_task:
            task = Task(
                title=task_data["title"],
                description=f"Описание для задачи: {task_data['title']}",
                status=task_data["status"],
                project_id=project.id,
                assignee_id=user.id,
                created_by=user.id
            )
            db.add(task)
            created_count += 1
    
    if created_count > 0:
        db.commit()
        print(f"✓ Создано задач: {created_count}")
    else:
        print("✓ Задачи уже существуют")
    
    print("\n✓ База данных инициализирована успешно!")
    print(f"\nДанные для входа:")
    print(f"Email: {test_user_email}")
    print(f"Пароль: test123")

