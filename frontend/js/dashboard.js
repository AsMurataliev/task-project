let currentProjects = [];

async function loadDashboard() {
    if (!Auth.isAuthenticated()) {
        loadLoginPage();
        return;
    }

    const response = await fetch('dashboard.html');
    const html = await response.text();
    document.getElementById('content').innerHTML = html;
    
    updateNavigation();
    loadProjects();
    setupDashboardEvents();
}

function setupDashboardEvents() {
    const createProjectForm = document.getElementById('create-project-form');
    if (createProjectForm) {
        createProjectForm.onsubmit = handleCreateProject;
    }
}

async function loadProjects() {
    try {
        const projects = await API.getProjects();
        currentProjects = projects;
        renderProjects(projects);
        updateStats(projects);
    } catch (error) {
        console.error('Error loading projects:', error);
        showNotification('Ошибка загрузки проектов', 'error');
    }
}

function renderProjects(projects) {
    const grid = document.getElementById('projects-grid');
    
    if (!projects || projects.length === 0) {
        grid.innerHTML = `
            <div class="empty-state">
                <h3>Проектов пока нет</h3>
                <p>Создайте первый проект чтобы начать работу</p>
                <button class="btn btn-primary" onclick="showCreateProjectModal()">
                    Создать проект
                </button>
            </div>
        `;
        return;
    }
    
    grid.innerHTML = projects.map(project => `
        <div class="project-card" onclick="openProject(${project.id})">
            <div class="project-card-header">
                <h3>${escapeHtml(project.title)}</h3>
                <span class="project-date">
                    ${new Date(project.created_at).toLocaleDateString()}
                </span>
            </div>
            <div class="project-card-body">
                <p>${project.description || 'Описание отсутствует'}</p>
            </div>
            <div class="project-card-footer">
                <span class="task-count">Задач: 0</span>
                <button class="btn btn-sm btn-error" onclick="event.stopPropagation(); deleteProject(${project.id})">
                    Удалить
                </button>
            </div>
        </div>
    `).join('');
}

function updateStats(projects) {
    document.getElementById('total-projects').textContent = projects.length;
    document.getElementById('total-tasks').textContent = '0';
    document.getElementById('completed-tasks').textContent = '0';
}

function showCreateProjectModal() {
    document.getElementById('create-project-modal').style.display = 'block';
}

function closeCreateProjectModal() {
    document.getElementById('create-project-modal').style.display = 'none';
    document.getElementById('create-project-form').reset();
}

async function handleCreateProject(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const title = formData.get('title');
    const description = formData.get('description');
    
    try {
        await API.createProject(title, description);
        closeCreateProjectModal();
        await loadProjects(); 
        showNotification('Проект успешно создан', 'success');
    } catch (error) {
        showNotification('Ошибка создания проекта: ' + error.message, 'error');
    }
}

async function deleteProject(projectId) {
    if (!confirm('Вы уверены, что хотите удалить проект? Все задачи также будут удалены.')) {
        return;
    }
    
    try {
        await API.deleteProject(projectId);
        await loadProjects();
        showNotification('Проект удален', 'success');
    } catch (error) {
        showNotification('Ошибка удаления проекта: ' + error.message, 'error');
    }
}

function openProject(projectId) {
    currentProjectId = projectId;
    loadProjectPage(projectId);
}