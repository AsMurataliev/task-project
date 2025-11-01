import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.main import app
from app.database import Base, get_db
from app.models.user import User
from app.services.auth_service import AuthService

# Тестовая база данных
SQLALCHEMY_DATABASE_URL = "sqlite:///./test.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Переопределяем зависимость базы данных
def override_get_db():
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db

client = TestClient(app)

@pytest.fixture
def test_user():
    return {
        "email": "test@example.com",
        "password": "testpassword123",
        "full_name": "Test User"
    }

@pytest.fixture
def auth_headers(test_user):
    # Регистрируем пользователя
    response = client.post("/api/auth/register", json=test_user)
    assert response.status_code == 200
    token = response.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}

class TestAuth:
    def test_register_success(self, test_user):
        response = client.post("/api/auth/register", json=test_user)
        assert response.status_code == 200
        data = response.json()
        assert "access_token" in data
        assert data["token_type"] == "bearer"
    
    def test_register_duplicate_email(self, test_user):
        # Первая регистрация
        client.post("/api/auth/register", json=test_user)
        # Вторая регистрация с тем же email
        response = client.post("/api/auth/register", json=test_user)
        assert response.status_code == 400
        assert "уже существует" in response.json()["detail"]
    
    def test_login_success(self, test_user):
        # Сначала регистрируем
        client.post("/api/auth/register", json=test_user)
        # Потом логинимся
        response = client.post("/api/auth/login", data={
            "username": test_user["email"],
            "password": test_user["password"]
        })
        assert response.status_code == 200
        data = response.json()
        assert "access_token" in data
    
    def test_login_wrong_password(self, test_user):
        client.post("/api/auth/register", json=test_user)
        response = client.post("/api/auth/login", data={
            "username": test_user["email"],
            "password": "wrongpassword"
        })
        assert response.status_code == 401
    
    def test_get_current_user(self, auth_headers):
        response = client.get("/api/auth/me", headers=auth_headers)
        assert response.status_code == 200
        data = response.json()
        assert data["email"] == "test@example.com"
        assert data["full_name"] == "Test User"

class TestProjects:
    def test_create_project(self, auth_headers):
        project_data = {
            "title": "Test Project",
            "description": "Test Description"
        }
        response = client.post("/api/projects/", json=project_data, headers=auth_headers)
        assert response.status_code == 200
        data = response.json()
        assert data["title"] == project_data["title"]
        assert data["description"] == project_data["description"]
        assert "id" in data
    
    def test_get_projects(self, auth_headers):
        # Создаем проект
        client.post("/api/projects/", json={
            "title": "Test Project",
            "description": "Test Description"
        }, headers=auth_headers)
        
        # Получаем список проектов
        response = client.get("/api/projects/", headers=auth_headers)
        assert response.status_code == 200
        data = response.json()
        assert len(data) == 1
        assert data[0]["title"] == "Test Project"
    
    def test_get_project_details(self, auth_headers):
        # Создаем проект
        create_response = client.post("/api/projects/", json={
            "title": "Test Project",
            "description": "Test Description"
        }, headers=auth_headers)
        project_id = create_response.json()["id"]
        
        # Получаем детали проекта
        response = client.get(f"/api/projects/{project_id}", headers=auth_headers)
        assert response.status_code == 200
        data = response.json()
        assert data["id"] == project_id
    
    def test_delete_project(self, auth_headers):
        # Создаем проект
        create_response = client.post("/api/projects/", json={
            "title": "Test Project",
            "description": "Test Description"
        }, headers=auth_headers)
        project_id = create_response.json()["id"]
        
        # Удаляем проект
        response = client.delete(f"/api/projects/{project_id}", headers=auth_headers)
        assert response.status_code == 200
        
        # Проверяем, что проект удален
        response = client.get(f"/api/projects/{project_id}", headers=auth_headers)
        assert response.status_code == 404

class TestTasks:
    def test_create_task(self, auth_headers):
        # Сначала создаем проект
        project_response = client.post("/api/projects/", json={
            "title": "Test Project"
        }, headers=auth_headers)
        project_id = project_response.json()["id"]
        
        # Создаем задачу
        task_data = {
            "title": "Test Task",
            "description": "Test Task Description",
            "project_id": project_id
        }
        response = client.post(f"/api/projects/{project_id}/tasks", json=task_data, headers=auth_headers)
        assert response.status_code == 200
        data = response.json()
        assert data["title"] == task_data["title"]
        assert data["status"] == "todo"
    
    def test_get_project_tasks(self, auth_headers):
        # Создаем проект и задачу
        project_response = client.post("/api/projects/", json={"title": "Test Project"}, headers=auth_headers)
        project_id = project_response.json()["id"]
        
        client.post(f"/api/projects/{project_id}/tasks", json={
            "title": "Test Task",
            "project_id": project_id
        }, headers=auth_headers)
        
        # Получаем задачи проекта
        response = client.get(f"/api/projects/{project_id}/tasks", headers=auth_headers)
        assert response.status_code == 200
        data = response.json()
        assert len(data) == 1
        assert data[0]["title"] == "Test Task"
    
    def test_update_task(self, auth_headers):
        # Создаем проект и задачу
        project_response = client.post("/api/projects/", json={"title": "Test Project"}, headers=auth_headers)
        project_id = project_response.json()["id"]
        
        task_response = client.post(f"/api/projects/{project_id}/tasks", json={
            "title": "Test Task",
            "project_id": project_id
        }, headers=auth_headers)
        task_id = task_response.json()["id"]
        
        # Обновляем задачу
        update_data = {"status": "in_progress", "title": "Updated Task"}
        response = client.put(f"/api/tasks/{task_id}", json=update_data, headers=auth_headers)
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "in_progress"
        assert data["title"] == "Updated Task"

# Запуск тестов: pytest backend/tests/test_api.py -v