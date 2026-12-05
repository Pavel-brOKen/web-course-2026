const STORAGE_KEY = 'todo_react_mvc_v1';

/**
 * Создаёт новый объект задачи с меткой времени создания
 */
export const createTodo = (text, completed = false) => ({
  id: Date.now(),
  text: text.trim(),
  completed,
  createdAt: Date.now(),
});

/**
 * Конфигурация фильтров
 */
export const FILTERS = {
  all: {
    label: 'Все',
    predicate: () => true,
  },
  active: {
    label: 'Активные',
    predicate: (todo) => !todo.completed,
  },
  completed: {
    label: 'Завершённые',
    predicate: (todo) => todo.completed,
  },
};

/**
 * Конфигурация сортировок (легко расширяется новыми правилами)
 */
export const SORTS = {
  newest: {
    label: 'Сначала новые',
    compareFn: (a, b) => b.createdAt - a.createdAt,
  },
  oldest: {
    label: 'Сначала старые',
    compareFn: (a, b) => a.createdAt - b.createdAt,
  },
  alphaAsc: {
    label: 'По алфавиту (А → Я / A → Z)',
    compareFn: (a, b) => a.text.localeCompare(b.text),
  },
  alphaDesc: {
    label: 'По алфавиту (Я → А / Z → A)',
    compareFn: (a, b) => b.text.localeCompare(a.text),
  },
};

/**
 * Фильтрация задач
 */
export const filterTodos = (todos, filterKey) => {
  const filter = FILTERS[filterKey] || FILTERS.all;
  return todos.filter(filter.predicate);
};

/**
 * Сортировка задач без мутации исходного массива
 */
export const sortTodos = (todos, sortKey) => {
  const sort = SORTS[sortKey] || SORTS.newest;
  return [...todos].sort(sort.compareFn);
};

/**
 * Подсчёт статистики
 */
export const calculateStats = (todos) => {
  const total = todos.length;
  const completed = todos.filter((todo) => todo.completed).length;
  const remaining = total - completed;
  return { total, remaining, completed };
};

/**
 * Загрузка списка из localStorage
 */
export const loadTodosFromStorage = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

/**
 * Сохранение списка в localStorage
 */
export const saveTodosToStorage = (todos) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  } catch (e) {
    console.error('Ошибка сохранения в localStorage:', e);
  }
};
