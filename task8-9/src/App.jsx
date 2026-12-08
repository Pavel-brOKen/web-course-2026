import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  createTodo,
  filterTodos,
  sortTodos,
  calculateStats,
  loadTodosFromStorage,
  saveTodosToStorage,
} from './model/todoModel';
import { TodoForm } from './components/TodoForm';
import { Filters } from './components/Filters';
import { SortControls } from './components/SortControls';
import { Stats } from './components/Stats';
import { TodoList } from './components/TodoList';
import './App.css';

export default function App() {
  const [todos, setTodos] = useState(() => loadTodosFromStorage());
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('newest');

  // Синхронизация с localStorage при каждом изменении списка задач
  useEffect(() => {
    saveTodosToStorage(todos);
  }, [todos]);

  const handleAddTodo = useCallback((text, isCompleted) => {
    const newTodo = createTodo(text, isCompleted);
    setTodos((prev) => [...prev, newTodo]);
  }, []);

  const handleToggleTodo = useCallback((id) => {
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  }, []);

  const handleDeleteTodo = useCallback((id) => {
    setTodos((prev) => prev.filter((todo) => todo.id !== id));
  }, []);

  // Мемоизируем вычисление отображаемого списка
  const visibleTodos = useMemo(() => {
    const filtered = filterTodos(todos, filter);
    return sortTodos(filtered, sort);
  }, [todos, filter, sort]);

  // Мемоизируем расчёт счётчиков
  const stats = useMemo(() => calculateStats(todos), [todos]);

  return (
    <div className="app-container">
      <h1>Список задач (React MVC)</h1>
      <TodoForm onAdd={handleAddTodo} />

      <div className="controls-bar">
        <Filters currentFilter={filter} onFilterChange={setFilter} />
        <SortControls currentSort={sort} onSortChange={setSort} />
      </div>

      <Stats
        total={stats.total}
        remaining={stats.remaining}
        completed={stats.completed}
      />
      <TodoList
        todos={visibleTodos}
        onToggle={handleToggleTodo}
        onDelete={handleDeleteTodo}
      />
    </div>
  );
}
