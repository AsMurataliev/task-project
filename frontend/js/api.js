class API {
    static BASE_URL = 'http://localhost:8000';
    
    static async request(endpoint, options = {}) {
        const url = `${this.BASE_URL}${endpoint}`;
        const token = localStorage.getItem('token');
        
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };
        
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
        
        try {
            const response = await fetch(url, {
                ...options,
                headers
            });
            
            if (response.status === 401) {
                // Неавторизован? - редирект на логин
                localStorage.removeItem('token');
                window.location.href = '/';
                return;
            }
            
            const data = await response.json();
            
            if (!response.ok) {
                let message = 'Ошибка запроса';
                if (data && data.detail) {
                    if (Array.isArray(data.detail)) {
                        message = data.detail.map((d) => d.msg || JSON.stringify(d)).join('; ');
                    } else if (typeof data.detail === 'object') {
                        message = data.detail.msg || JSON.stringify(data.detail);
                    } else if (typeof data.detail === 'string') {
                        message = data.detail;
                    }
                }
                throw new Error(message);
            }
            
            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }
    
    // Auth methods
    static async login(email, password) {
        try {
            const formData = new URLSearchParams();
            formData.append('username', email);
            formData.append('password', password);
            formData.append('grant_type', 'password');
            formData.append('scope', '');
            
            const response = await fetch(`${this.BASE_URL}/api/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: formData
            });
            
            const data = await response.json();
            
            if (!response.ok) {
                const errorMsg = data.detail || (typeof data === 'string' ? data : 'Ошибка входа');
                throw new Error(errorMsg);
            }
            
            return data;
        } catch (error) {
            console.error('Login error:', error);
            throw error;
        }
    }
    
    static async register(email, password, full_name) {
        return this.request('/api/auth/register', {
            method: 'POST',
            body: JSON.stringify({ email, password, full_name })
        });
    }
    
    static async getCurrentUser() {
        return this.request('/api/auth/me');
    }
    
    // Project methods
    static async getProjects() {
        return this.request('/api/projects/');
    }
    
    static async createProject(title, description) {
        return this.request('/api/projects/', {
            method: 'POST',
            body: JSON.stringify({ title, description })
        });
    }
    
    static async getProject(projectId) {
        return this.request(`/api/projects/${projectId}`);
    }
    
    static async deleteProject(projectId) {
        return this.request(`/api/projects/${projectId}`, {
            method: 'DELETE'
        });
    }
    
    static async loadProjectPage(projectId) {
        return this.request(`/api/projects/${projectId}/tasks`);
    }
    
    // Task methods
    static async createTask(projectId, taskData) {
        return this.request(`/api/projects/${projectId}/tasks`, {
            method: 'POST',
            body: JSON.stringify(taskData)
        });
    }
    
    static async updateTask(taskId, taskData) {
        return this.request(`/api/tasks/${taskId}`, {
            method: 'PUT',
            body: JSON.stringify(taskData)
        });
    }
    
    static async deleteTask(taskId) {
        return this.request(`/api/tasks/${taskId}`, {
            method: 'DELETE'
        });
    }
    
    // Comment methods
    static async addComment(taskId, content) {
        return this.request(`/api/tasks/${taskId}/comments`, {
            method: 'POST',
            body: JSON.stringify({ content })
        });
    }
}