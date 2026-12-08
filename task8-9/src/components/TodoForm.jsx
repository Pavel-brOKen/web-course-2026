import { useState, memo } from 'react';

export const TodoForm = memo(function TodoForm({ onAdd }) {
  const [text, setText] = useState('');
  const [isCompleted, setIsCompleted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    onAdd(text, isCompleted);
    setText('');
    setIsCompleted(false);
  };

  return (
    <form className="todo-form" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Новая задача..."
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <label className="status-select">
        <input
          type="checkbox"
          checked={isCompleted}
          onChange={(e) => setIsCompleted(e.target.checked)}
        />
        Выполнена
      </label>
      <button type="submit">Добавить</button>
    </form>
  );
});
