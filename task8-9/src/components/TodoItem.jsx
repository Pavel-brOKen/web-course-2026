import { memo } from 'react';

export const TodoItem = memo(function TodoItem({ todo, onToggle, onDelete }) {
  return (
    <li className={`todo-item ${todo.completed ? 'completed' : ''}`}>
      <label>
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={() => onToggle(todo.id)}
        />
        <span>{todo.text}</span>
      </label>
      <button type="button" className="delete-btn" onClick={() => onDelete(todo.id)}>
        Удалить
      </button>
    </li>
  );
});
