function updateNavigation() {
    const nav = document.getElementById('main-nav');
    if (!nav) return;
    
    if (Auth.isAuthenticated()) {
        nav.innerHTML = `
            <a href="#" onclick="loadDashboard()">Проекты</a>
            <a href="#" onclick="loadProfile()">Профиль</a>
            <a href="#" onclick="loadAnalytics()">Аналитика</a>
            <a href="#" onclick="Auth.logout()">Выйти</a>
        `;
    } else {
        nav.innerHTML = `
            <a href="#" onclick="loadLoginPage()">Войти</a>
        `;
    }
}

function showNotification(message, type = 'info') {
    // Создаем уведомление
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span>${message}</span>
            <button onclick="this.parentElement.parentElement.remove()">&times;</button>
        </div>
    `;
    
    // Добавляем стили если их нет
    if (!document.querySelector('#notification-styles')) {
        const styles = document.createElement('style');
        styles.id = 'notification-styles';
        styles.textContent = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                z-index: 1000;
                max-width: 300px;
            }
            .notification-content {
                padding: 12px 16px;
                border-radius: 6px;
                box-shadow: 0 4px 6px rgba(0,0,0,0.1);
                display: flex;
                justify-content: between;
                align-items: center;
            }
            .notification-success {
                background: #d1fae5;
                color: #065f46;
                border: 1px solid #a7f3d0;
            }
            .notification-error {
                background: #fee2e2;
                color: #991b1b;
                border: 1px solid #fecaca;
            }
            .notification-info {
                background: #dbeafe;
                color: #1e40af;
                border: 1px solid #bfdbfe;
            }
        `;
        document.head.appendChild(styles);
    }
    
    document.body.appendChild(notification);
    
    // Автоматическое удаление через 5 секунд
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}

function escapeHtml(unsafe) {
    return unsafe
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// Инициализация приложения
document.addEventListener('DOMContentLoaded', function() {
    if (Auth.isAuthenticated()) {
        loadDashboard();
    } else {
        updateNavigation();
    }
});
async function loadProfile() {
    if (!Auth.isAuthenticated()) {
        loadLoginPage();
        return;
    }
    const container = document.getElementById('content');
    const html = await (await fetch('profile.html')).text();
    container.innerHTML = html;
    try {
        const user = await API.getCurrentUser();
        document.getElementById('profile-email').textContent = user.email;
        document.getElementById('profile-fullname').textContent = user.full_name;
        document.getElementById('profile-status').textContent = user.is_active ? 'Активен' : 'Неактивен';
    } catch (e) {
        const stats = document.getElementById('profile-stats');
        if (stats) stats.textContent = 'Ошибка загрузки профиля: ' + (e.message || e);
    }
    // Кнопки
    const btnAnalytics = document.getElementById('btn-open-analytics');
    if (btnAnalytics) btnAnalytics.onclick = () => loadAnalytics();
    const btnProjects = document.getElementById('btn-open-projects');
    if (btnProjects) btnProjects.onclick = () => loadDashboard();
    const btnStatsOverall = document.getElementById('btn-stats-overall');
    if (btnStatsOverall) btnStatsOverall.onclick = async () => {
        try {
            const res = await fetch('/api/analytics/stats/overall', {
                headers: { 'Authorization': `Bearer ${Auth.getToken()}` }
            });
            const data = await res.json();
            document.getElementById('profile-stats').textContent = JSON.stringify(data, null, 2);
        } catch (e) {
            document.getElementById('profile-stats').textContent = 'Ошибка загрузки статистики: ' + (e.message || e);
        }
    };
    const btnStatsRefresh = document.getElementById('btn-stats-refresh');
    if (btnStatsRefresh) btnStatsRefresh.onclick = () => loadProfile();
}

function loadAnalytics() {
    window.location.href = 'analytics.html';
}

// Глобальные переменные
let currentProjectId = null;
let currentTaskId = null;