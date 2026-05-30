// Todo App - Complete Implementation with LocalStorage
class TodoApp {
    constructor() {
        this.todos = [];
        this.currentFilter = 'all';
        this.init();
    }
    
    init() {
        this.loadFromLocalStorage();
        this.bindEvents();
        this.render();
    }
    
    bindEvents() {
        // Form submit - Add todo
        const form = document.querySelector('#todoForm');
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTodo();
        });
        
        // Filter buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const filter = e.target.closest('.filter-btn').dataset.filter;
                this.setFilter(filter);
            });
        });
        
        // Clear completed button
        const clearBtn = document.querySelector('#clearCompleted');
        clearBtn.addEventListener('click', () => this.clearCompleted());
        
        // Event Delegation for todo list (Click - Delete & Toggle)
        const todoList = document.querySelector('#todoList');
        todoList.addEventListener('click', (e) => {
            const todoItem = e.target.closest('.todo-item');
            if (!todoItem) return;
            const id = parseInt(todoItem.dataset.id);
            
            if (e.target.classList.contains('delete-btn')) {
                this.deleteTodo(id);
            } else if (e.target.classList.contains('todo-text')) {
                this.toggleTodo(id);
            }
        });
        
        // Event Delegation for double-click edit
        todoList.addEventListener('dblclick', (e) => {
            const todoText = e.target.closest('.todo-text');
            if (todoText && !todoText.classList.contains('completed')) {
                const todoItem = todoText.closest('.todo-item');
                const id = parseInt(todoItem.dataset.id);
                this.startEdit(id, todoText);
            }
        });
        
        // Handle edit input on Enter key
        todoList.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && e.target.classList.contains('edit-input')) {
                const todoItem = e.target.closest('.todo-item');
                const id = parseInt(todoItem.dataset.id);
                this.saveEdit(id, e.target.value);
            }
        });
        
        // Handle blur on edit input
        todoList.addEventListener('blur', (e) => {
            if (e.target.classList.contains('edit-input')) {
                const todoItem = e.target.closest('.todo-item');
                const id = parseInt(todoItem.dataset.id);
                this.saveEdit(id, e.target.value);
            }
        }, true);
    }
    
    addTodo() {
        const input = document.querySelector('#todoInput');
        const text = input.value.trim();
        
        if (!text) {
            this.showNotification('Please enter a task!', 'warning');
            return;
        }
        
        const newTodo = {
            id: Date.now(),
            text: text,
            completed: false,
            createdAt: new Date().toISOString()
        };
        
        this.todos.push(newTodo);
        input.value = '';
        this.saveToLocalStorage();
        this.render();
        input.focus();
        this.showNotification('Task added successfully!', 'success');
    }
    
    deleteTodo(id) {
        if (confirm('Are you sure you want to delete this task?')) {
            this.todos = this.todos.filter(todo => todo.id !== id);
            this.saveToLocalStorage();
            this.render();
            this.showNotification('Task deleted!', 'info');
        }
    }
    
    toggleTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.saveToLocalStorage();
            this.render();
            const status = todo.completed ? 'completed' : 'activated';
            this.showNotification(`Task ${status}!`, 'info');
        }
    }
    
    startEdit(id, todoTextElement) {
        const todo = this.todos.find(t => t.id === id);
        if (!todo || todo.completed) return;
        
        const li = todoTextElement.closest('.todo-item');
        const originalText = todoTextElement.textContent;
        
        // Hide original text
        todoTextElement.style.display = 'none';
        
        // Create edit input
        const editInput = document.createElement('input');
        editInput.type = 'text';
        editInput.value = originalText;
        editInput.className = 'edit-input';
        editInput.setAttribute('data-original', originalText);
        
        // Insert edit input
        li.insertBefore(editInput, todoTextElement.nextSibling);
        editInput.focus();
        editInput.select();
    }
    
    saveEdit(id, newText) {
        newText = newText.trim();
        const todo = this.todos.find(t => t.id === id);
        
        if (newText && todo && !todo.completed) {
            todo.text = newText;
            this.saveToLocalStorage();
            this.showNotification('Task updated!', 'success');
        } else if (!newText) {
            this.showNotification('Task cannot be empty!', 'warning');
        }
        
        this.render();
    }
    
    setFilter(filter) {
        this.currentFilter = filter;
        
        // Update active button style
        document.querySelectorAll('.filter-btn').forEach(btn => {
            if (btn.dataset.filter === filter) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
        
        this.render();
    }
    
    clearCompleted() {
        const completedCount = this.todos.filter(t => t.completed).length;
        if (completedCount === 0) {
            this.showNotification('No completed tasks to clear!', 'info');
            return;
        }
        
        if (confirm(`Delete ${completedCount} completed task(s)?`)) {
            this.todos = this.todos.filter(t => !t.completed);
            this.saveToLocalStorage();
            this.render();
            this.showNotification('Completed tasks cleared!', 'success');
        }
    }
    
    getFilteredTodos() {
        switch (this.currentFilter) {
            case 'active':
                return this.todos.filter(todo => !todo.completed);
            case 'completed':
                return this.todos.filter(todo => todo.completed);
            default:
                return this.todos;
        }
    }
    
    getItemsLeftCount() {
        return this.todos.filter(todo => !todo.completed).length;
    }
    
    render() {
        const todoList = document.querySelector('#todoList');
        const filteredTodos = this.getFilteredTodos();
        const itemsLeft = this.getItemsLeftCount();
        
        // Update items left counter
        document.querySelector('#itemsLeft').textContent = 
            `${itemsLeft} item${itemsLeft !== 1 ? 's' : ''} left`;
        
        // Clear todo list (but keep empty state message)
        todoList.innerHTML = '';
        
        if (filteredTodos.length === 0) {
            // Show empty state
            const emptyDiv = document.createElement('div');
            emptyDiv.className = 'empty-state';
            
            let message = '';
            if (this.currentFilter === 'active') {
                message = 'No active tasks! 🎉';
            } else if (this.currentFilter === 'completed') {
                message = 'No completed tasks yet! 📝';
            } else {
                message = 'Your todo list is empty! Add a task to get started 🚀';
            }
            
            emptyDiv.textContent = message;
            todoList.appendChild(emptyDiv);
        } else {
            // Render each todo using createElement (NOT innerHTML)
            filteredTodos.forEach(todo => {
                const li = this.createTodoElement(todo);
                todoList.appendChild(li);
            });
        }
    }
    
    createTodoElement(todo) {
        const li = document.createElement('li');
        li.className = 'todo-item';
        li.dataset.id = todo.id;
        
        // Todo text span
        const textSpan = document.createElement('span');
        textSpan.className = 'todo-text';
        if (todo.completed) {
            textSpan.classList.add('completed');
        }
        textSpan.textContent = todo.text;
        
        // Delete button
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-btn';
        deleteBtn.textContent = '✗ Delete';
        deleteBtn.setAttribute('aria-label', 'Delete task');
        
        li.appendChild(textSpan);
        li.appendChild(deleteBtn);
        
        return li;
    }
    
    saveToLocalStorage() {
        localStorage.setItem('todos', JSON.stringify(this.todos));
        localStorage.setItem('filter', this.currentFilter);
    }
    
    loadFromLocalStorage() {
        const savedTodos = localStorage.getItem('todos');
        if (savedTodos) {
            this.todos = JSON.parse(savedTodos);
        }
        
        const savedFilter = localStorage.getItem('filter');
        if (savedFilter) {
            this.currentFilter = savedFilter;
        }
    }
    
    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        // Style notification
        notification.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            padding: 12px 20px;
            background: ${type === 'success' ? '#28a745' : type === 'warning' ? '#ffc107' : '#17a2b8'};
            color: ${type === 'warning' ? '#000' : '#fff'};
            border-radius: 8px;
            font-size: 14px;
            font-weight: 500;
            z-index: 1000;
            animation: slideInRight 0.3s ease;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        `;
        
        document.body.appendChild(notification);
        
        // Remove after 2 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 2000);
    }
}

// Add animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Initialize the app
const app = new TodoApp();