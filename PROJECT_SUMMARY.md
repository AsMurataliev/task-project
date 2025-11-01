# Task - Итоговое описание проекта

## Реализованные критерии учебной практики

### 0.  Архитектура проекта
**Соблюдена четкая 3-слойная архитектура:**
- **Models** (SQLAlchemy) - структура данных
- **Repositories** - абстракция работы с БД (Repository Pattern)
- **Services** - бизнес-логика
- **Routers** - API endpoints
- **Schemas** (Pydantic) - валидация данных

### 1.  Идея и осмысленность
**TaskFlow** - система управления задачами в проектах:
- Создание и управление проектами
- Добавление задач с различными статусами
- Назначение исполнителей
- Real-time обновления через WebSocket
- Аналитика и статистика

**Потенциальные заказчики:** стартапы, команды разработчиков, менеджеры проектов

### 2.  Клиентоориентированность (Web UI)
**Современный веб-интерфейс:**
- Адаптивный дизайн (CSS Grid, Flexbox)
- Интуитивная навигация
- Dashboard с проектами
- Детальный просмотр задач
- Страница аналитики с графиками
- Живые обновления через WebSocket

### 3.  База данных + Аналитика
**SQLite с SQLAlchemy:**
- Модели: User, Project, Task, Comment
- Связи между таблицами (Foreign Keys)
- Enum для статусов задач
- Timestamps (created_at, updated_at)

**Аналитика данных:**
- Статистика по статусам задач
- Отслеживание прогресса проектов
- Активность пользователей
- Процент выполнения задач
- Статистика по исполнителям

### 4.  Real-Time (WebSocket)
**WebSocket подключения:**
- Уведомления о новых задачах
- Обновления статусов в реальном времени
- Комментарии к задачам
- Присоединение/выход из проектов
- Отслеживание онлайн пользователей

### 5.  Repository Pattern (CQRS)
**Реализован полноценный Repository Pattern:**
- `BaseRepository<T>` - базовый класс с CRUD
- `UserRepository` - управление пользователями
- `ProjectRepository` - управление проектами
- `TaskRepository` - управление задачами
- Изоляция работы с БД от бизнес-логики

**CRUD операции:**
- Create (Создание записей)
- Read (Получение данных)
- Update (Обновление)
- Delete (Удаление)
- Register/Login для пользователей

### 6.  REST API + Документация
**REST API endpoints:**
- `POST /api/auth/register` - регистрация
- `POST /api/auth/login` - вход
- `GET /api/auth/me` - текущий пользователь
- `GET /api/projects/` - список проектов
- `POST /api/projects/` - создание проекта
- `GET /api/tasks/{id}` - получение задачи
- `PUT /api/tasks/{id}` - обновление задачи
- `DELETE /api/tasks/{id}` - удаление задачи
- `GET /api/analytics/stats/overall` - общая статистика
- `GET /api/analytics/stats/project/{id}` - статистика проекта
- `WS /ws/` - WebSocket соединение

**Документация:**
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`
- OpenAPI схема генерируется автоматически

### 7. Работа с аккаунтами
**Полная система аутентификации:**
- Регистрация пользователей (email, пароль, имя)
- Вход в систему (JWT токены)
- Проверка прав доступа
- Хеширование паролей (bcrypt)
- Валидация токенов
- Защищенные эндпоинты

### 8. Минимальный дизайн
**Современный UI:**
- Чистый и минималистичный интерфейс
- Цветовая схема с CSS переменными
- Карточки для проектов и задач
- Иконки и кнопки
- Адаптивная верстка
- Модальные окна для форм

## Структура проекта

```
task/
├── backend/
│   ├── app/
│   │   ├── models/              # SQLAlchemy модели
│   │   │   ├── user.py
│   │   │   ├── project.py
│   │   │   ├── task.py (с TaskStatus enum)
│   │   │   └── comment.py
│   │   ├── repositories/        # Repository Pattern
│   │   │   ├── base_repository.py
│   │   │   ├── user_repository.py
│   │   │   ├── project_repository.py
│   │   │   └── task_repository.py
│   │   ├── routers/             # API маршруты
│   │   │   ├── auth.py          # Аутентификация
│   │   │   ├── projects.py      # CRUD проектов
│   │   │   ├── tasks.py         # CRUD задач
│   │   │   ├── websocket.py    # WebSocket
│   │   │   └── analytics.py    # Аналитика
│   │   ├── schemas/             # Pydantic схемы
│   │   │   ├── user.py
│   │   │   ├── project.py
│   │   │   └── task.py
│   │   ├── services/            # Бизнес-логика
│   │   │   ├── auth_services.py
│   │   │   ├── websocket_service.py
│   │   │   └── analytics_service.py
│   │   ├── utils/
│   │   │   ├── security.py      # JWT, хеширование
│   │   │   └── dependencies.py  # FastAPI dependencies
│   │   ├── seeders/
│   │   │   └── init_data.py     # Тестовые данные
│   │   ├── database.py          # SQLAlchemy setup
│   │   └── main.py              # FastAPI app
│   ├── tests/
│   │   └── test_api.py
│   ├── requirements.txt
│   └── run_seeder.py            # Запуск seeder
├── frontend/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── api.js
│   │   ├── auth.js
│   │   ├── dashboard.js
│   │   ├── project.js
│   │   └── websocket.js
│   ├── index.html
│   ├── login.html
│   ├── dashboard.html
│   ├── project.html
│   ├── analytics.html
│   └── profile.html
└── README.md
```

## Как запустить

1. **Установить зависимости:**
```powershell
cd backend
python -m pip install -r requirements.txt
```

2. **Инициализировать БД (опционально):**
```powershell
python run_seeder.py
```

3. **Запустить сервер:**
```powershell
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

4. **Открыть в браузере:**
- Приложение: `http://localhost:8000`
- API документация: `http://localhost:8000/docs`

5. **Тестовые данные:**
- Email: `test@example.com`
- Пароль: `test123`

## Технологический стек

**Backend:**
- Python 3.12
- FastAPI 0.104.1
- SQLAlchemy 2.0.23
- python-jose (JWT)
- passlib (хеширование паролей)
- WebSocket (real-time)

**Frontend:**
- HTML5
- CSS3 (переменные, Flexbox, Grid)
- Vanilla JavaScript
- WebSocket API

**Database:**
- SQLite (development)
- PostgreSQL (production ready)

 ## Ключевые особенности

1. **Repository Pattern** - полная абстракция работы с БД
2. **Service Layer** - бизнес-логика отделена от API
3. **WebSocket** - реальное время обновлений
4. **Аналитика** - статистика по проектам и задачам
5. **JWT Auth** - безопасная аутентификация
6. **OpenAPI** - авто-документация API
7. **CRUD** - полный набор операций
8. **Modern UI** - чистый и интуитивный интерфейс

## Документация

- API: `http://localhost:8000/docs` (Swagger)
- API альтернатива: `http://localhost:8000/redoc` (ReDoc)
- README.md - инструкции по установке


