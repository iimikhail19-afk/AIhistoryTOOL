# База данных задач для Telegram Mini App

Этот раздел содержит базу данных для системы управления целями и задачами, разработанную для интеграции с Telegram Mini App.

## Структура папки

```
database/
├── tasks.js          # Основной модуль базы данных
├── README.md         # Документация (этот файл)
└── examples/         # Примеры использования (опционально)
```

## Функциональные возможности

### Основные операции
- **Добавление задач** - создание новых целей и задач
- **Переключение статуса** - отметка задач как выполненных/невыполненных
- **Удаление задач** - удаление отдельных задач
- **Фильтрация** - просмотр всех, текущих или выполненных задач
- **Статистика** - получение прогресса и статистики

### Дополнительные функции
- **Экспорт/Импорт** - перенос данных между устройствами
- **Сброс базы данных** - полная очистка всех данных
- **Уведомления** - интеграция с Telegram для синхронизации

## API для Telegram Mini App

### Инициализация
```javascript
// Подключение базы данных
const taskDB = new TaskDatabase();

// Или использование глобального API
const tasks = TasksAPI.getTasks();
```

### Основные методы

#### Получение данных
```javascript
// Получить все задачи
const allTasks = TasksAPI.getTasks();

// Получить задачи определенного пользователя
const userTasks = TasksAPI.getTasks('user123');

// Получить статистику
const stats = TasksAPI.getStats('user123');
// Возвращает: { total, completed, pending, completionRate }
```

#### Управление задачами
```javascript
// Добавить задачу
const result = TasksAPI.addTask('Прочитать книгу', 'user123');
// Возвращает: { success: boolean, task: object }

// Переключить статус
const result = TasksAPI.toggleTask(123);
// Возвращает: { success: boolean, task: object }

// Удалить задачу
const result = TasksAPI.deleteTask(123);
// Возвращает: { success: boolean }

// Очистить выполненные задачи
const result = TasksAPI.clearCompleted();
// Возвращает: { success: boolean }
```

#### Фильтрация
```javascript
// Фильтрация задач
const pendingTasks = TasksAPI.filterTasks('pending', 'user123');
const completedTasks = TasksAPI.filterTasks('completed', 'user123');
```

#### Экспорт и импорт
```javascript
// Экспорт данных
const exportData = TasksAPI.exportData();
// Возвращает объект с типом, версией и данными

// Импорт данных
const result = TasksAPI.importData(exportData);
// Возвращает: { success: boolean, error?: string }
```

## Интеграция с Telegram Mini App

### 1. Подключение базы данных
```html
<!-- В HTML файле Telegram Mini App -->
<script src="database/tasks.js"></script>
```

### 2. Использование в Telegram WebApp
```javascript
// Проверка доступности Telegram WebApp
if (window.Telegram && window.Telegram.WebApp) {
    // Инициализация
    const taskDB = new TaskDatabase();
    
    // Получение задач
    const tasks = TasksAPI.getTasks();
    
    // Добавление задачи
    const result = TasksAPI.addTask('Новая цель', window.Telegram.WebApp.initDataUnsafe.user.id);
}
```

### 3. Обработка сообщений от Telegram
```javascript
// Обработка сообщений от Telegram
window.Telegram.WebApp.onEvent('message', (data) => {
    if (data.type === 'tasks_updated') {
        // Обновление интерфейса
        renderTasks();
    }
});
```

## Формат данных

### Структура задачи
```javascript
{
    id: number,           // Уникальный идентификатор
    text: string,         // Текст задачи
    completed: boolean,   // Статус выполнения
    createdAt: string,    // Дата создания (ISO формат)
    completedAt: string,  // Дата завершения (ISO формат, может быть null)
    userId: string        // Идентификатор пользователя (может быть null)
}
```

### Формат экспорта
```javascript
{
    type: 'ai_tools_tasks_export',
    version: '1.0',
    timestamp: string,    // Время экспорта
    data: array          // Массив задач
}
```

## Примеры использования

### Простой пример
```javascript
// Добавление задачи
const task = TasksAPI.addTask('Изучить JavaScript');

// Отметка как выполненную
TasksAPI.toggleTask(task.task.id);

// Получение статистики
const stats = TasksAPI.getStats();
console.log(`Прогресс: ${stats.completionRate}%`);
```

### Интеграция с Telegram
```javascript
// Получение ID пользователя из Telegram
const userId = window.Telegram.WebApp.initDataUnsafe.user.id;

// Работа с задачами пользователя
const userTasks = TasksAPI.getTasks(userId);
const userStats = TasksAPI.getStats(userId);

// Добавление задачи для пользователя
TasksAPI.addTask('Прочитать книгу', userId);
```

## Безопасность

- Данные хранятся в localStorage браузера
- Нет серверной части, все данные локальные
- Рекомендуется использовать HTTPS для защиты данных
- Telegram WebApp обеспечивает безопасную среду выполнения

## Совместимость

- **Браузеры**: Chrome, Firefox, Safari, Edge (современные версии)
- **Telegram**: Поддержка всех версий с WebApp API
- **Мобильные устройства**: Полная поддержка iOS и Android

## Лицензия

Этот код предоставляется под стандартной лицензией MIT.