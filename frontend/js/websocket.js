class WebSocketService {
    constructor() {
        this.socket = null;
        this.reconnectAttempts = 0;
        this.maxReconnectAttempts = 5;
        this.reconnectInterval = 3000;
    }
    
    connect() {
        if (this.socket && this.socket.readyState === WebSocket.OPEN) {
            return;
        }
        
        const token = Auth.getToken();
        if (!token) return;
        
        try {
            this.socket = new WebSocket(`ws://localhost:8000/ws?token=${token}`);
            
            this.socket.onopen = () => {
                console.log('WebSocket connected');
                this.reconnectAttempts = 0;
            };
            
            this.socket.onmessage = (event) => {
                this.handleMessage(JSON.parse(event.data));
            };
            
            this.socket.onclose = (event) => {
                console.log('WebSocket disconnected:', event);
                this.handleReconnect();
            };
            
            this.socket.onerror = (error) => {
                console.error('WebSocket error:', error);
            };
            
        } catch (error) {
            console.error('WebSocket connection failed:', error);
        }
    }
    
    handleReconnect() {
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
            this.reconnectAttempts++;
            console.log(`Attempting to reconnect... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
            
            setTimeout(() => {
                this.connect();
            }, this.reconnectInterval * this.reconnectAttempts);
        }
    }
    
    handleMessage(data) {
        console.log('WebSocket message received:', data);
        
        switch (data.type) {
            case 'TASK_CREATED':
                this.onTaskCreated(data.task);
                break;
            case 'TASK_UPDATED':
                this.onTaskUpdated(data.task);
                break;
            case 'TASK_DELETED':
                this.onTaskDeleted(data.task_id);
                break;
            case 'COMMENT_ADDED':
                this.onCommentAdded(data.comment);
                break;
            case 'USER_JOINED':
                this.onUserJoined(data.user);
                break;
            case 'USER_LEFT':
                this.onUserLeft(data.user_id);
                break;
        }
    }
    
    // Методы для обработки событий (будут переопределены в других модулях)
    onTaskCreated(task) {}
    onTaskUpdated(task) {}
    onTaskDeleted(taskId) {}
    onCommentAdded(comment) {}
    onUserJoined(user) {}
    onUserLeft(userId) {}
    
    sendMessage(message) {
        if (this.socket && this.socket.readyState === WebSocket.OPEN) {
            this.socket.send(JSON.stringify(message));
        }
    }
    
    disconnect() {
        if (this.socket) {
            this.socket.close();
            this.socket = null;
        }
    }
}

// Глобальный экземпляр
const websocketService = new WebSocketService();