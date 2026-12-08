import { memo } from 'react';
import { SORTS } from '../model/todoModel';

export const SortControls = memo(function SortControls({ currentSort, onSortChange }) {
  return (
    <div className="sort-controls">
      <label htmlFor="sort-select">Сортировка:</label>
      <select
        id="sort-select"
        value={currentSort}
        onChange={(e) => onSortChange(e.target.value)}
      >
        {Object.entries(SORTS).map(([key, { label }]) => (
          <option key={key} value={key}>
            {label}
          </option>
        ))}
      </select>
    </div>
  );
});
