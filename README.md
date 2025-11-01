# TaskFlow - Система управления задачами

## ИНСТРУКЦИЯ ПО ЗАПУСКУ

### Описание проекта
TaskFlow - современная система управления задачами с:
- ✅ REST API с полной документацией (Swagger/OpenAPI)
- ✅ WebSocket для real-time обновлений
- ✅ Repository Pattern для работы с данными
- ✅ Аналитика задач и проектов
- ✅ Современный веб-интерфейс
- ✅ JWT-аутентификация

### Требования
- Python 3.10+ (рекомендуется 3.12)
- SQLite (встроенная, создается автоматически)


Клонирование и настройка
# Переход в папку проекта
cd C:\Users\mike4\OneDrive\Desktop\task


Настройка Backend

cd backend

# Создание виртуального окружения
python -m venv venv
source venv/bin/activate  # Linux/Mac
# или
.\venv\Scripts\Activate.ps1  # Windows


pip install rust
# Установка зависимостей
pip install -r requirements.txt

# Переменные окружения (опционально)
# DATABASE_URL=sqlite:///./app.db по умолчанию
# SECRET_KEY установите для продакшена

# Запуск сервера
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

Настройка Frontend
# Фронтенд статический, не требует сборки
# Открывается автоматически через backend на порту 8000

Доступ к приложению
Откройте в браузере: http://localhost:8000

Документация API
Доступна по адресу: http://localhost:8000/docs (Swagger UI)

Инициализация тестовых данных (опционально)
cd backend
python run_seeder.py

Тестовые учетные данные:
- Email: test@example.com
- Пароль: test123

Backend тесты
cd backend
pytest tests/test_api.py -v


Структура проекта
task/
├── backend/
│   ├── app/
│   │   ├── models/          # SQLAlchemy модели
│   │   ├── repositories/    # Repository pattern
│   │   ├── routers/         # API роутеры (REST + WebSocket)
│   │   ├── schemas/         # Pydantic схемы
│   │   ├── services/        # Бизнес-логика
│   │   ├── utils/           # Утилиты (auth, dependencies)
│   │   ├── seeders/         # Начальные данные
│   │   └── main.py          # Точка входа
│   ├── tests/              # Тесты
│   ├── requirements.txt
│   └── run_seeder.py       # Скрипт инициализации БД
├── frontend/
│   ├── css/
│   │   └── style.css       # Стили приложения
│   ├── js/
│   │   ├── api.js          # API клиент
│   │   ├── auth.js         # Аутентификация
│   │   ├── dashboard.js    # Управление проектами
│   │   ├── project.js     # Управление задачами
│   │   └── websocket.js   # WebSocket клиент
│   ├── index.html          # Главная страница
│   ├── dashboard.html      # Панель управления
│   ├── project.html        # Детали проекта
│   ├── analytics.html      # Аналитика
│   └── login.html          # Форма входа
└── README.md

Особенности архитектуры:
- Repository Pattern - изоляция работы с БД
- Service Layer - бизнес-логика отделена от API
- Real-time WebSocket - мгновенные обновления
- REST API + OpenAPI документация на /docs
- JWT аутентификация с refresh tokens
- CRUD операции для всех сущностей