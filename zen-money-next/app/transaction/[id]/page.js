'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function TransactionDetailPage({ params }) {
  const { id } = use(params);
  const router = useRouter();

  const [categories, setCategories] = useState([]);
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [date, setDate] = useState('');
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchDetails() {
      try {
        const [catRes, txRes] = await Promise.all([
          fetch('/api/categories'),
          fetch(`/api/transactions/${id}`),
        ]);
        const txData = await txRes.json();
        if (!txRes.ok) throw new Error(txData.error || 'Операция не найдена');

        const catData = await catRes.json();
        setCategories(catData);
        setAmount(String(txData.amount));
        setCategoryId(String(txData.category_id));
        setDate(txData.date);
        setComment(txData.comment || '');
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchDetails();
  }, [id]);

  async function handleUpdate(e) {
    e.preventDefault();
    try {
      setError('');
      const res = await fetch(`/api/transactions/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: Number(amount),
          category_id: Number(categoryId),
          date,
          comment,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Ошибка обновления');
      router.push('/');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="subpage narrow">
      <div className="subpage-top">
        <Link href="/" className="btn-ghost sm">← Вернуться к списку</Link>
      </div>

      <section className="glass-card form-card">
        <div className="card-header">
          <div>
            <span className="eyebrow">РЕДАКТИРОВАНИЕ ЗАПИСИ</span>
            <h2>Операция <span className="mono">#{id}</span></h2>
          </div>
        </div>

        {loading ? (
          <div className="skeleton-list">
            <div className="skeleton-row" />
            <div className="skeleton-row" />
          </div>
        ) : error ? (
          <div className="alert-error">{error}</div>
        ) : (
          <form onSubmit={handleUpdate} className="modern-form">
            <div className="two-cols">
              <div className="input-group">
                <label>Сумма (₽)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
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
                <label>Дата</label>
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
              </div>

              <div className="input-group">
                <label>Комментарий</label>
                <input type="text" value={comment} onChange={(e) => setComment(e.target.value)} />
              </div>
            </div>

            <button type="submit" className="btn-glow full">Сохранить изменения</button>
          </form>
        )}
      </section>
    </div>
  );
}
