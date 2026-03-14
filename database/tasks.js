// База данных задач для Telegram Mini App
// Эта база данных хранит задачи пользователей в localStorage

class TaskDatabase {
    constructor() {
        this.storageKey = 'aiToolsTasks';
        this.init();
    }

    // Инициализация базы данных
    init() {
        if (!this.getTasks().length) {
            this.seed();
        }
    }

    // Наполнение тестовыми данными
    seed() {
        const exampleTasks = [
            {
                id: 1,
                text: 'Прочитать книгу по искусственному интеллекту',
                completed: false,
                createdAt: new Date().toISOString(),
                completedAt: null,
                userId: null
            },
            {
                id: 2,
                text: 'Пройти онлайн-курс по машинному обучению',
                completed: false,
                createdAt: new Date().toISOString(),
                completedAt: null,
                userId: null
            },
            {
                id: 3,
                text: 'Создать свой первый ИИ-проект',
                completed: false,
                createdAt: new Date().toISOString(),
                completedAt: null,
                userId: null
            }
        ];
        this.save(exampleTasks);
    }

    // Получение всех задач
    getTasks() {
        try {
            const data = localStorage.getItem(this.storageKey);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error('Ошибка при получении задач:', error);
            return [];
        }
    }

    // Сохранение задач
    save(tasks) {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(tasks));
            return true;
        } catch (error) {
            console.error('Ошибка при сохранении задач:', error);
            return false;
        }
    }

    // Добавление новой задачи
    addTask(text, userId = null) {
        const tasks = this.getTasks();
        const newTask = {
            id: Date.now(),
            text: text,
            completed: false,
            createdAt: new Date().toISOString(),
            completedAt: null,
            userId: userId
        };
        tasks.push(newTask);
        const success = this.save(tasks);
        if (success) {
            this.notifyChange();
        }
        return { success, task: newTask };
    }

    // Переключение статуса задачи
    toggleTask(id) {
        const tasks = this.getTasks();
        const task = tasks.find(t => t.id === id);
        
        if (!task) {
            return { success: false, error: 'Task not found' };
        }

        task.completed = !task.completed;
        task.completedAt = task.completed ? new Date().toISOString() : null;

        const success = this.save(tasks);
        if (success) {
            this.notifyChange();
        }
        
        return { success, task };
    }

    // Удаление задачи
    deleteTask(id) {
        const tasks = this.getTasks();
        const filteredTasks = tasks.filter(t => t.id !== id);
        const success = this.save(filteredTasks);
        
        if (success) {
            this.notifyChange();
        }
        
        return { success };
    }

    // Очистка выполненных задач
    clearCompleted() {
        const tasks = this.getTasks();
        const filteredTasks = tasks.filter(t => !t.completed);
        const success = this.save(filteredTasks);
        
        if (success) {
            this.notifyChange();
        }
        
        return { success };
    }

    // Фильтрация задач
    filterTasks(filter = 'all', userId = null) {
        let tasks = this.getTasks();
        
        // Фильтрация по пользователю
        if (userId) {
            tasks = tasks.filter(t => t.userId === userId);
        }

        // Фильтрация по статусу
        switch (filter) {
            case 'pending':
                return tasks.filter(t => !t.completed);
            case 'completed':
                return tasks.filter(t => t.completed);
            default:
                return tasks;
        }
    }

    // Получение статистики
    getStats(userId = null) {
        const tasks = this.filterTasks('all', userId);
        const total = tasks.length;
        const completed = tasks.filter(t => t.completed).length;
        const pending = total - completed;
        const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

        return {
            total,
            completed,
            pending,
            completionRate
        };
    }

    // Поиск задачи по ID
    findTask(id) {
        const tasks = this.getTasks();
        return tasks.find(t => t.id === id);
    }

    // Обновление текста задачи
    updateTask(id, newText) {
        const tasks = this.getTasks();
        const task = tasks.find(t => t.id === id);
        
        if (!task) {
            return { success: false, error: 'Task not found' };
        }

        task.text = newText;
        const success = this.save(tasks);
        
        if (success) {
            this.notifyChange();
        }
        
        return { success, task };
    }

    // Уведомление о изменениях (для интеграции с Telegram)
    notifyChange() {
        // Отправка сообщения в Telegram Mini App
        if (window.Telegram && window.Telegram.WebApp) {
            window.Telegram.WebApp.sendData(JSON.stringify({
                type: 'tasks_updated',
                timestamp: new Date().toISOString()
            }));
        }
    }

    // Экспорт данных
    exportData() {
        const tasks = this.getTasks();
        return {
            type: 'ai_tools_tasks_export',
            version: '1.0',
            timestamp: new Date().toISOString(),
            data: tasks
        };
    }

    // Импорт данных
    importData(data) {
        try {
            if (data.type !== 'ai_tools_tasks_export') {
                throw new Error('Invalid export format');
            }
            
            this.save(data.data);
            this.notifyChange();
            return { success: true };
        } catch (error) {
            console.error('Ошибка при импорте данных:', error);
            return { success: false, error: error.message };
        }
    }

    // Сброс базы данных
    reset() {
        localStorage.removeItem(this.storageKey);
        this.init();
        this.notifyChange();
        return { success: true };
    }
}

// Экспорт для использования в других модулях
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TaskDatabase;
} else {
    window.TaskDatabase = TaskDatabase;
}

// Создание экземпляра базы данных
const taskDB = new TaskDatabase();

// API для Telegram Mini App
window.TasksAPI = {
    // Получение всех задач
    getTasks: (userId = null) => {
        return taskDB.filterTasks('all', userId);
    },

    // Получение статистики
    getStats: (userId = null) => {
        return taskDB.getStats(userId);
    },

    // Добавление задачи
    addTask: (text, userId = null) => {
        return taskDB.addTask(text, userId);
    },

    // Переключение статуса
    toggleTask: (id) => {
        return taskDB.toggleTask(id);
    },

    // Удаление задачи
    deleteTask: (id) => {
        return taskDB.deleteTask(id);
    },

    // Очистка выполненных
    clearCompleted: () => {
        return taskDB.clearCompleted();
    },

    // Фильтрация задач
    filterTasks: (filter, userId = null) => {
        return taskDB.filterTasks(filter, userId);
    },

    // Экспорт данных
    exportData: () => {
        return taskDB.exportData();
    },

    // Импорт данных
    importData: (data) => {
        return taskDB.importData(data);
    },

    // Сброс базы данных
    reset: () => {
        return taskDB.reset();
    }
};