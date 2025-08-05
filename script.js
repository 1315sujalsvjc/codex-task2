document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const taskInput = document.getElementById('new-task-input');
    const addTaskBtn = document.getElementById('add-task-btn');
    const taskList = document.getElementById('task-list');
    const taskCountEl = document.getElementById('task-count');
    const completedCountEl = document.getElementById('completed-count');
    const filterBtns = document.querySelectorAll('.filter-btn');
    
    // State
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let currentFilter = 'all';
    
    // Initialize
    renderTasks();
    updateStats();
    
    // Event Listeners
    addTaskBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') addTask();
    });
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            filterBtns.forEach(b => b.classList.remove('Pending'));
            this.classList.add('Pending');
            currentFilter = this.dataset.filter;
            renderTasks();
        });
    });
    
    // Functions
    function addTask() {
        const text = taskInput.value.trim();
        if (text === '') return;
        
        const newTask = {
            id: Date.now(),
            text: text,
            completed: false,
            createdAt: new Date().toISOString()
        };
        
        tasks.unshift(newTask);
        saveAndRender();
        taskInput.value = '';
        taskInput.focus();
    }
    
    function toggleTaskCompletion(id) {
        const task = tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            saveAndRender();
        }
    }
    
    function deleteTask(id) {
        tasks = tasks.filter(t => t.id !== id);
        saveAndRender();
    }
    
    function saveAndRender() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
        renderTasks();
        updateStats();
    }
    
    function renderTasks() {
        // Filter tasks based on current filter
        let filteredTasks = tasks;
        if (currentFilter === 'Pending') {
            filteredTasks = tasks.filter(t => !t.completed);
        } else if (currentFilter === 'completed') {
            filteredTasks = tasks.filter(t => t.completed);
        }
        
        if (filteredTasks.length === 0) {
            taskList.innerHTML = `
                <div class="empty-state">
                    <p>${currentFilter === 'all' ? 'No tasks yet. Add one above!' : 
                      currentFilter === 'Pending' ? 'No Pending tasks!' : 
                      'No completed tasks!'}</p>
                </div>
            `;
            return;
        }
        
        taskList.innerHTML = '';
        filteredTasks.forEach(task => {
            const li = document.createElement('li');
            li.className = `task-item ${task.completed ? 'completed' : ''}`;
            li.innerHTML = `
                <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
                <span class="task-text">${task.text}</span>
                <div class="task-actions">
                    <button class="btn-small ${task.completed ? 'btn-success' : 'btn-warning'}" data-action="toggle">
                        ${task.completed ? 'Undo' : 'Complete'}
                    </button>
                    <button class="btn-small btn-danger" data-action="delete">Delete</button>
                </div>
            `;
            
            const checkbox = li.querySelector('.task-checkbox');
            const toggleBtn = li.querySelector('[data-action="toggle"]');
            const deleteBtn = li.querySelector('[data-action="delete"]');
            
            checkbox.addEventListener('change', () => toggleTaskCompletion(task.id));
            toggleBtn.addEventListener('click', () => toggleTaskCompletion(task.id));
            deleteBtn.addEventListener('click', () => deleteTask(task.id));
            
            taskList.appendChild(li);
        });
    }
    
    function updateStats() {
        const totalTasks = tasks.length;
        const completedTasks = tasks.filter(t => t.completed).length;
        
        taskCountEl.textContent = `${totalTasks} ${totalTasks === 1 ? 'task' : 'tasks'}`;
        completedCountEl.textContent = `${completedTasks} completed`;
    }
});
