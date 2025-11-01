let currentProjectId = null;
let currentTasks = [];
let currentUsers = [];

async function loadProjectPage(projectId) {
    if (!Auth.isAuthenticated()) {
        loadLoginPage();
        return;
    }

    const response = await fetch('project.html');
    const html = await response.text();
    document.getElementById('content').innerHTML = html;
    
    currentProjectId = projectId;
    updateNavigation();
    
    await loadProjectData();
    setupProjectEvents();
    setupWebSocketForProject();
}

async function loadProjectData() {
    try {
        // Загружаем данные проекта
        const project = await API.getProject(currentProjectId);
        document.getElementById('project-title').textContent = project.title;
        document.getElementById('project-description').textContent = project.description || 'Описание отсутствует';
        
        // Загружаем задачи проекта
        const tasks = await API.getProjectTasks(currentProjectId);
        currentTasks = tasks;
        renderTasks(tasks);
        
    } catch (error) {
        console.error('Error loading project:', error);
        showNotification('Ошибка загрузки проекта', 'error');
    }
}

function renderTasks(tasks) {
    // Очищаем колонки
    document.getElementById('todo-tasks').innerHTML = '';
    document.getElementById('in-progress-tasks').innerHTML = '';
    document.getElementById('done-tasks').innerHTML = '';
    
    // Счетчики задач
    let todoCount = 0, inProgressCount = 0, doneCount = 0;
    
    tasks.forEach(task => {
        const taskElement = createTaskElement(task);
        
        switch (task.status) {
            case 'todo':
                document.getElementById('todo-tasks').appendChild(taskElement);
                todoCount++;
                break;
            case 'in_progress':
                document.getElementById('in-progress-tasks').appendChild(taskElement);
                inProgressCount++;
                break;
            case 'done':
                document.getElementById('done-tasks').appendChild(taskElement);
                doneCount++;
                break;
        }
    });
    
    // Обновляем счетчики
    document.getElementById('todo-count').textContent = todoCount;
    document.getElementById('in-progress-count').textContent = inProgressCount;
    document.getElementById('done-count').textContent = doneCount;
}

function createTaskElement(task) {
    const taskDiv = document.createElement('div');
    taskDiv.className = 'task-card';
    taskDiv.draggable = true;
    taskDiv.dataset.taskId = task.id;
    taskDiv.ondragstart = drag;
    taskDiv.onclick = () => showTaskDetails(task.id);
    
    taskDiv.innerHTML = `
        <div class="task-title">${escapeHtml(task.title)}</div>
        <div class="task-description">${escapeHtml(task.description || '')}</div>
        <div class="task-footer">
            <span class="task-assignee">${task.assignee_id ? 'Назначена' : 'Не назначена'}</span>
            <span class="task-date">${new Date(task.created_at).toLocaleDateString()}</span>
        </div>
    `;
    
    return taskDiv;
}

// Drag & Drop функционал
function allowDrop(ev) {
    ev.preventDefault();
}

function drag(ev) {
    ev.dataTransfer.setData("text", ev.target.dataset.taskId);
}

async function drop(ev) {
    ev.preventDefault();
    const taskId = ev.dataTransfer.getData("text");
    const newStatus = ev.target.closest('.kanban-column').dataset.status;
    
    try {
        await API.updateTask(taskId, { status: newStatus });
        
        // Обновляем локальные данные
        const taskIndex = currentTasks.findIndex(t => t.id == taskId);
        if (taskIndex !== -1) {
            currentTasks[taskIndex].status = newStatus;
        }
        
        // Перерисовываем задачи
        renderTasks(currentTasks);
        showNotification('Статус задачи обновлен', 'success');
        
    } catch (error) {
        showNotification('Ошибка обновления задачи: ' + error.message, 'error');
        // Перезагружаем задачи чтобы синхронизировать состояние
        await loadProjectData();
    }
}

function setupProjectEvents() {
    const createTaskForm = document.getElementById('create-task-form');
    if (createTaskForm) {
        createTaskForm.onsubmit = handleCreateTask;
    }
    
    const addCommentForm = document.getElementById('add-comment-form');
    if (addCommentForm) {
        addCommentForm.onsubmit = handleAddComment;
    }
    
    const statusSelect = document.getElementById('task-status-select');
    if (statusSelect) {
        statusSelect.onchange = handleTaskStatusChange;
    }
}

function setupWebSocketForProject() {
    // Настраиваем обработчики WebSocket для этого проекта
    websocketService.onTaskCreated = (task) => {
        if (task.project_id == currentProjectId) {
            currentTasks.push(task);
            renderTasks(currentTasks);
            showNotification(`Новая задача: ${task.title}`, 'info');
        }
    };
    
    websocketService.onTaskUpdated = (task) => {
        if (task.project_id == currentProjectId) {
            const taskIndex = currentTasks.findIndex(t => t.id == task.id);
            if (taskIndex !== -1) {
                currentTasks[taskIndex] = task;
            } else {
                currentTasks.push(task);
            }
            renderTasks(currentTasks);
        }
    };
    
    websocketService.onTaskDeleted = (taskId) => {
        currentTasks = currentTasks.filter(t => t.id != taskId);
        renderTasks(currentTasks);
        showNotification('Задача удалена', 'info');
    };
    
    websocketService.onCommentAdded = (comment) => {
        if (comment.task_id == currentTaskId) {
            // Добавляем комментарий если открыта модалка этой задачи
            addCommentToUI(comment);
        }
    };
    
    // Подключаемся к WebSocket и присоединяемся к проекту
    websocketService.connect();
    websocketService.sendMessage({
        type: 'JOIN_PROJECT',
        project_id: currentProjectId
    });
}

// Модальные окны задач
function showCreateTaskModal() {
    document.getElementById('create-task-modal').style.display = 'block';
}

function closeCreateTaskModal() {
    document.getElementById('create-task-modal').style.display = 'none';
    document.getElementById('create-task-form').reset();
}

async function handleCreateTask(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const title = formData.get('title');
    const description = formData.get('description');
    const assignee_id = formData.get('assignee_id') || null;
    
    try {
        await API.createTask(currentProjectId, {
            title,
            description,
            assignee_id: assignee_id ? parseInt(assignee_id) : null
        });
        
        closeCreateTaskModal();
        await loadProjectData(); // Перезагружаем задачи
        showNotification('Задача успешно создана', 'success');
        
    } catch (error) {
        showNotification('Ошибка создания задачи: ' + error.message, 'error');
    }
}