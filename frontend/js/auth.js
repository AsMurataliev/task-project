class Auth {
    static isAuthenticated() {
        return !!localStorage.getItem('token');
    }
    
    static getToken() {
        return localStorage.getItem('token');
    }
    
    static async handleLogin(email, password) {
        try {
            const data = await API.login(email, password);
            localStorage.setItem('token', data.access_token);
            showMessage('Успешный вход!', 'success');
            
            // Загружаем dashboard напрямую без setTimeout
            if (typeof loadDashboard === 'function') {
                setTimeout(() => loadDashboard(), 1000);
            } else {
                // Перезагружаем страницу чтобы загрузить dashboard
                setTimeout(() => window.location.reload(), 1000);
            }
            return true;
        } catch (error) {
            console.error('Login error:', error);
            let errorMessage = 'Ошибка входа';
            if (error.message) {
                errorMessage = error.message;
            } else if (typeof error === 'string') {
                errorMessage = error;
            }
            showMessage(errorMessage, 'error');
            return false;
        }
    }
    
    static async handleRegister(email, password, fullName) {
        try {
            const data = await API.register(email, password, fullName);
            localStorage.setItem('token', data.access_token);
            showMessage('Регистрация успешна!', 'success');
            
            // Загружаем dashboard напрямую без setTimeout
            if (typeof loadDashboard === 'function') {
                setTimeout(() => loadDashboard(), 1000);
            } else {
                // Перезагружаем страницу чтобы загрузить dashboard
                setTimeout(() => window.location.reload(), 1000);
            }
            return true;
        } catch (error) {
            console.error('Register error:', error);
            let errorMessage = 'Ошибка регистрации';
            if (error.message) {
                errorMessage = error.message;
            } else if (typeof error === 'string') {
                errorMessage = error;
            }
            showMessage(errorMessage, 'error');
            return false;
        }
    }
    
    static logout() {
        localStorage.removeItem('token');
        window.location.href = '/';
    }
}

// Глобальные функции для HTML
async function loadLoginPage(isRegister = false) {
    const response = await fetch('login.html');
    const html = await response.text();
    document.getElementById('content').innerHTML = html;
    
    if (isRegister) {
        toggleAuthMode();
    }
    
    setupAuthForm();
}

function toggleAuthMode() {
    const title = document.getElementById('login-title');
    const submitText = document.getElementById('submit-text');
    const switchText = document.getElementById('switch-text');
    const switchBtn = document.getElementById('switch-btn');
    const nameGroup = document.getElementById('name-group');
    const form = document.getElementById('auth-form');
    
    if (title.textContent.includes('Вход')) {
        // Переключаем на регистрацию
        title.textContent = 'Регистрация';
        submitText.textContent = 'Зарегистрироваться';
        switchText.textContent = 'Уже есть аккаунт?';
        switchBtn.textContent = 'Войти';
        nameGroup.style.display = 'block';
        form.dataset.mode = 'register';
    } else {
        // Переключаем на вход
        title.textContent = 'Вход в систему';
        submitText.textContent = 'Войти';
        switchText.textContent = 'Нет аккаунта?';
        switchBtn.textContent = 'Зарегистрироваться';
        nameGroup.style.display = 'none';
        form.dataset.mode = 'login';
    }
}

function setupAuthForm() {
    const form = document.getElementById('auth-form');
    if (form) {
        form.onsubmit = async (e) => {
            e.preventDefault();
            
            const formData = new FormData(form);
            const email = formData.get('email');
            const password = formData.get('password');
            const fullName = formData.get('full_name');
            
            if (form.dataset.mode === 'register') {
                await Auth.handleRegister(email, password, fullName);
            } else {
                await Auth.handleLogin(email, password);
            }
        };
    }
}

function showMessage(text, type = 'info') {
    const messageEl = document.getElementById('auth-message');
    if (messageEl) {
        messageEl.textContent = text;
        messageEl.className = `message ${type}`;
        messageEl.style.display = 'block';
        
        setTimeout(() => {
            messageEl.style.display = 'none';
        }, 5000);
    }
}