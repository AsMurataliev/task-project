from fastapi import WebSocket
from typing import Dict, List
import json
import asyncio
from datetime import datetime
from app.models.user import User

class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[int, WebSocket] = {}
        self.project_connections: Dict[int, List[int]] = {}
    
    async def connect(self, websocket: WebSocket, user: User):
        await websocket.accept()
        self.active_connections[user.id] = websocket
        
        # Уведомляем о подключении пользователя
        await self.broadcast_to_user_projects(
            user.id,
            {
                "type": "USER_JOINED",
                "user": {
                    "id": user.id,
                    "email": user.email,
                    "full_name": user.full_name
                }
            }
        )
    
    def disconnect(self, websocket: WebSocket, user: User):
        if user.id in self.active_connections:
            del self.active_connections[user.id]
        
        # Убираем пользователя из всех проектов
        for project_id in self.project_connections:
            if user.id in self.project_connections[project_id]:
                self.project_connections[project_id].remove(user.id)
        
        # Уведомляем о выходе пользователя
        asyncio.create_task(self.broadcast_to_user_projects(
            user.id,
            {
                "type": "USER_LEFT",
                "user_id": user.id
            }
        ))
    
    async def join_project(self, user_id: int, project_id: int):
        if project_id not in self.project_connections:
            self.project_connections[project_id] = []
        
        if user_id not in self.project_connections[project_id]:
            self.project_connections[project_id].append(user_id)
    
    async def leave_project(self, user_id: int, project_id: int):
        if (project_id in self.project_connections and 
            user_id in self.project_connections[project_id]):
            self.project_connections[project_id].remove(user_id)
    
    async def send_personal_message(self, message: dict, user_id: int):
        if user_id in self.active_connections:
            websocket = self.active_connections[user_id]
            await websocket.send_text(json.dumps(message))
    
    async def broadcast_to_project(self, message: dict, project_id: int):
        if project_id in self.project_connections:
            for user_id in self.project_connections[project_id]:
                if user_id in self.active_connections:
                    websocket = self.active_connections[user_id]
                    await websocket.send_text(json.dumps(message))
    
    async def broadcast_to_user_projects(self, user_id: int, message: dict):
        """Отправляет сообщение во все проекты, где есть пользователь"""
        for project_id, users in self.project_connections.items():
            if user_id in users:
                await self.broadcast_to_project(message, project_id)

class WebSocketService:
    def __init__(self):
        self.manager = ConnectionManager()
    
    async def connect(self, websocket: WebSocket, user: User):
        await self.manager.connect(websocket, user)
    
    def disconnect(self, websocket: WebSocket, user: User):
        self.manager.disconnect(websocket, user)
    
    async def handle_message(self, message: dict, user: User):
        message_type = message.get("type")
        
        if message_type == "JOIN_PROJECT":
            project_id = message.get("project_id")
            await self.manager.join_project(user.id, project_id)
            
        elif message_type == "LEAVE_PROJECT":
            project_id = message.get("project_id")
            await self.manager.leave_project(user.id, project_id)
            
        elif message_type == "TASK_UPDATED":
            task = message.get("task")
            project_id = message.get("project_id")
            await self.broadcast_task_update(task, project_id, user)
            
        elif message_type == "NEW_COMMENT":
            comment = message.get("comment")
            project_id = message.get("project_id")
            await self.broadcast_new_comment(comment, project_id, user)
    
    async def broadcast_task_update(self, task: dict, project_id: int, user: User):
        message = {
            "type": "TASK_UPDATED",
            "task": task,
            "updated_by": {
                "id": user.id,
                "full_name": user.full_name
            },
            "timestamp": datetime.now().isoformat()
        }
        await self.manager.broadcast_to_project(message, project_id)
    
    async def broadcast_new_comment(self, comment: dict, project_id: int, user: User):
        message = {
            "type": "COMMENT_ADDED",
            "comment": comment,
            "added_by": {
                "id": user.id,
                "full_name": user.full_name
            },
            "timestamp": datetime.now().isoformat()
        }
        await self.manager.broadcast_to_project(message, project_id)
    
    async def broadcast_task_created(self, task: dict, project_id: int, user: User):
        message = {
            "type": "TASK_CREATED",
            "task": task,
            "created_by": {
                "id": user.id,
                "full_name": user.full_name
            },
            "timestamp": datetime.now().isoformat()
        }
        await self.manager.broadcast_to_project(message, project_id)
    
    async def broadcast_task_deleted(self, task_id: int, project_id: int, user: User):
        message = {
            "type": "TASK_DELETED",
            "task_id": task_id,
            "deleted_by": {
                "id": user.id,
                "full_name": user.full_name
            },
            "timestamp": datetime.now().isoformat()
        }
        await self.manager.broadcast_to_project(message, project_id)

# Глобальный экземпляр
websocket_service = WebSocketService()