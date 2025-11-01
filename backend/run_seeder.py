"""
Скрипт для запуска seeder'а для заполнения базы данных
"""
from app.database import SessionLocal, engine, Base
from app.seeders.init_data import init_database

# Создаем все таблицы
Base.metadata.create_all(bind=engine)

# Инициализируем данные
db = SessionLocal()
try:
    init_database(db)
finally:
    db.close()

