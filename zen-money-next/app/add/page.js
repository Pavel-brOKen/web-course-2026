'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function AddPage() {
  const router = useRouter();
  const [categories, setCategories] = useState([]);
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [comment, setComment] = useState('');

  const [catName, setCatName] = useState('');
  const [catType, setCatType] = useState('expense');
  const [error, setError] = useState('');

  async function loadCategories() {
    const res = await fetch('/api/categories');
    const data = await res.json();
    setCategories(data);
    if (data.length > 0 && !categoryId) {
      setCategoryId(String(data[0].id));
    }
  }

  useEffect(() => {
    loadCategories();
  }, []);

  async function handleAddTransaction(e) {
    e.preventDefault();
    try {
      setError('');
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: Number(amount),
          category_id: Number(categoryId),
          date,
          comment,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Ошибка сохранения');
      router.push('/');
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAddCategory(e) {
    e.preventDefault();
    try {
      setError('');
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: catName, type: catType }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Ошибка создания категории');
      setCatName('');
      await loadCategories();
      setCategoryId(String(data.id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="subpage">
      <div className="subpage-top">
        <Link href="/" className="btn-ghost sm">← Назад на дашборд</Link>
      </div>

      {error && <div className="alert-error">{error}</div>}

      <div className="forms-layout">
        <section className="glass-card form-card">
          <div className="card-header">
            <div>
              <span className="eyebrow">ТРАНЗАКЦИЯ</span>
              <h2>Новая операция</h2>
            </div>
          </div>

          <form onSubmit={handleAddTransaction} className="modern-form">
            <div className="two-cols">
              <div className="input-group">
                <label>Сумма (₽)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="2 500.00"
                  required
                />
              </div>

              <div className="input-group">
                <label>Категория</label>
                <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.type === 'income' ? 'Доход' : 'Расход'})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="two-cols">
              <div className="input-group">
                <label>Дата операции</label>
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
              </div>

              <div className="input-group">
                <label>Комментарий</label>
                <input
                  type="text"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Например: Подписка или ужин"
                />
              </div>
            </div>

            <button type="submit" className="btn-glow full">Записать операцию</button>
          </form>
        </section>

        <section className="glass-card form-card">
          <div className="card-header">
            <div>
              <span className="eyebrow">СПРАВОЧНИК</span>
              <h2>Новая категория</h2>
            </div>
          </div>

          <form onSubmit={handleAddCategory} className="modern-form">
            <div className="input-group">
              <label>Название</label>
              <input
                type="text"
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder="Инвестиции / Кафе"
                required
              />
            </div>

            <div className="input-group">
              <label>Тип потока</label>
              <select value={catType} onChange={(e) => setCatType(e.target.value)}>
                <option value="expense">Расход (−)</option>
                <option value="income">Доход (+)</option>
              </select>
            </div>

            <button type="submit" className="btn-ghost full">Добавить категорию</button>
          </form>
        </section>
      </div>
    </div>
  );
}
