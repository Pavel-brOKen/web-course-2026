import { memo } from 'react';

export const Stats = memo(function Stats({ total, remaining, completed }) {
  return (
    <div className="stats">
      Всего: <strong>{total}</strong>, Осталось: <strong>{remaining}</strong>, Выполнено:{' '}
      <strong>{completed}</strong>
    </div>
  );
});
