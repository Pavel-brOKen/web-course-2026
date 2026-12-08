import { memo } from 'react';
import { FILTERS } from '../model/todoModel';

export const Filters = memo(function Filters({ currentFilter, onFilterChange }) {
  return (
    <div className="filters">
      {Object.entries(FILTERS).map(([key, { label }]) => (
        <button
          key={key}
          type="button"
          className={currentFilter === key ? 'active' : ''}
          onClick={() => onFilterChange(key)}
        >
          {label}
        </button>
      ))}
    </div>
  );
});
