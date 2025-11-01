from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends, status
from typing import Dict, List
import json
from jose import JWTError, jwt

from app.models.user import User
from app.services.websocket_service import WebSocketService
from app.utils.security import SECRET_KEY, ALGORITHM

router = APIRouter()
websocket_service = WebSocketService()

async def get_user_from_token(token: str) -> User:
    #Проверяем JWT токен и возвращаем пользователя
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        user_id: int = payload.get("user_id")
        
        if email is None or user_id is None:
            return None
            

        user = User()
        user.id = user_id
        user.email = email
        user.full_name = payload.get("full_name", "User")
        return user
        
    except JWTError:
        return None

@router.websocket("/")
async def websocket_endpoint(websocket: WebSocket):
    # Получаем токен из query параметров
    token = websocket.query_params.get("token")
    
    if not token:
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION)
        return
    
    # Аутентифицируем пользователя
    user = await get_user_from_token(token)
    if not user:
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION)
        return
    
    # Подключаем пользователя
    await websocket_service.connect(websocket, user)
    
    try:
        while True:
            # Ожидаем сообщения от клиента
            data = await websocket.receive_text()
            message = json.loads(data)
            
            # Обрабатываем сообщение
            await websocket_service.handle_message(message, user)
            
    except WebSocketDisconnect:
        # Отключаем пользователя при разрыве соединения
        websocket_service.disconnect(websocket, user)