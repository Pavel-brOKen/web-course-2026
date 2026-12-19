'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';

export default function HomePage() {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({ type: '', category_id: '', from: '', to: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  async function loadData(activeFilters = filters) {
    try {
      setError('');
      setLoading(true);
      const params = new URLSearchParams();
      if (activeFilters.type) params.set('type', activeFilters.type);
      if (activeFilters.category_id) params.set('category_id', activeFilters.category_id);
      if (activeFilters.from) params.set('from', activeFilters.from);
      if (activeFilters.to) params.set('to', activeFilters.to);

      const query = params.toString();
      const [catRes, txRes] = await Promise.all([
        fetch('/api/categories'),
        fetch(`/api/transactions${query ? `?${query}` : ''}`),
      ]);

      if (!catRes.ok || !txRes.ok) throw new Error('Не удалось загрузить данные с сервера');

      const [catData, txData] = await Promise.all([catRes.json(), txRes.json()]);
      setCategories(catData);
      setTransactions(txData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleDelete(id) {
    try {
      setError('');
      const res = await fetch(`/api/transactions/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Ошибка удаления');
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  function handleFilterSubmit(e) {
    e.preventDefault();
    loadData(filters);
  }

  function handleFilterReset() {
    const empty = { type: '', category_id: '', from: '', to: '' };
    setFilters(empty);
    loadData(empty);
  }

  const stats = useMemo(() => {
    const income = transactions
      .filter((t) => t.type === 'income')
      .reduce((s, t) => s + t.amount, 0);
    const expense = transactions
      .filter((t) => t.type === 'expense')
      .reduce((s, t) => s + t.amount, 0);
    const balance = income - expense;
    const totalVolume = income + expense;
    const incomeShare = totalVolume > 0 ? Math.round((income / totalVolume) * 100) : 50;

    const expenseByCategory = {};
    transactions
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        expenseByCategory[t.category_name] = (expenseByCategory[t.category_name] || 0) + t.amount;
      });

    const topCategories = Object.entries(expenseByCategory)
      .map(([name, amount]) => ({
        name,
        amount,
        percent: expense > 0 ? Math.round((amount / expense) * 100) : 0,
      }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 4);

    return { income, expense, balance, incomeShare, topCategories };
  }, [transactions]);

  const formatMoney = (val) =>
    new Intl.NumberFormat('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(val);

  return (
    <div className="dashboard">
      {error && <div className="alert-error">{error}</div>}

      <section className="bento-grid">
        <div className="glass-card balance-card">
          <div className="card-header">
            <span className="eyebrow">ЧИСТЫЙ БАЛАНС</span>
            <span className={`status-pill ${stats.balance >= 0 ? 'pos' : 'neg'}`}>
              {stats.balance >= 0 ? 'Профицит' : 'Дефицит'}
            </span>
          </div>
          <div className="hero-amount">
            {formatMoney(stats.balance)} <span className="currency">₽</span>
          </div>
          <div className="ratio-block">
            <div className="ratio-labels">
              <span>Поступления {stats.incomeShare}%</span>
              <span>Траты {100 - stats.incomeShare}%</span>
            </div>
            <div className="ratio-track">
              <div className="ratio-fill" style={{ width: `${stats.incomeShare}%` }} />
            </div>
          </div>
        </div>

        <div className="kpi-column">
          <div className="glass-card kpi-card income">
            <div className="kpi-icon">↗</div>
            <div>
              <span className="eyebrow">ДОХОДЫ</span>
              <div className="kpi-value">+{formatMoney(stats.income)} ₽</div>
            </div>
          </div>

          <div className="glass-card kpi-card expense">
            <div className="kpi-icon">↘</div>
            <div>
              <span className="eyebrow">РАСХОДЫ</span>
              <div className="kpi-value">−{formatMoney(stats.expense)} ₽</div>
            </div>
          </div>
        </div>

        <div className="glass-card breakdown-card">
          <div className="card-header">
            <span className="eyebrow">СТРУКТУРА РАСХОДОВ</span>
            <span className="muted-sm">{transactions.length} оп.</span>
          </div>
          {stats.topCategories.length === 0 ? (
            <div className="empty-mini">Нет расходов за выбранный период</div>
          ) : (
            <div className="cat-bars">
              {stats.topCategories.map((cat) => (
                <div key={cat.name} className="cat-bar-item">
                  <div className="cat-bar-top">
                    <span>{cat.name}</span>
                    <span className="mono">{formatMoney(cat.amount)} ₽ ({cat.percent}%)</span>
                  </div>
                  <div className="mini-track">
                    <div className="mini-fill" style={{ width: `${cat.percent}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="glass-card filter-section">
        <form onSubmit={handleFilterSubmit} className="filter-grid">
          <div className="input-group">
            <label>Тип потока</label>
            <select
              value={filters.type}
              onChange={(e) => setFilters({ ...filters, type: e.target.value })}
            >
              <option value="">Все операции</option>
              <option value="income">Только доходы</option>
              <option value="expense">Только расходы</option>
            </select>
          </div>

          <div className="input-group">
            <label>Категория</label>
            <select
              value={filters.category_id}
              onChange={(e) => setFilters({ ...filters, category_id: e.target.value })}
            >
              <option value="">Все категории</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="input-group">
            <label>Период с</label>
            <input
              type="date"
              value={filters.from}
              onChange={(e) => setFilters({ ...filters, from: e.target.value })}
            />
          </div>

          <div className="input-group">
            <label>Период по</label>
            <input
              type="date"
              value={filters.to}
              onChange={(e) => setFilters({ ...filters, to: e.target.value })}
            />
          </div>

          <div className="filter-actions">
            <button type="submit" className="btn-glow">Применить</button>
            <button type="button" onClick={handleFilterReset} className="btn-ghost">Сброс</button>
          </div>
        </form>
      </section>

      <section className="glass-card ledger-section">
        <div className="card-header">
          <div>
            <h2>История транзакций</h2>
            <p className="muted-sm">Нажмите на «Открыть», чтобы отредактировать запись</p>
          </div>
        </div>

        {loading ? (
          <div className="skeleton-list">
            <div className="skeleton-row" />
            <div className="skeleton-row" />
            <div className="skeleton-row" />
          </div>
        ) : transactions.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">◈</div>
            <h3>Операций не найдено</h3>
            <p>Добавьте первую транзакцию или измените параметры фильтра</p>
            <Link href="/add" className="btn-glow">+ Добавить операцию</Link>
          </div>
        ) : (
          <div className="tx-list">
            {transactions.map((t) => {
              const isIncome = t.type === 'income';
              return (
                <div key={t.id} className="tx-row">
                  <div className="tx-left">
                    <div className={`tx-badge ${isIncome ? 'inc' : 'exp'}`}>
                      {isIncome ? '↓' : '↑'}
                    </div>
                    <div className="tx-info">
                      <div className="tx-title">
                        <span className="cat-chip">{t.category_name}</span>
                        <span className="tx-comment">{t.comment || 'Без комментария'}</span>
                      </div>
                      <span className="tx-date mono">{t.date}</span>
                    </div>
                  </div>

                  <div className="tx-right">
                    <span className={`tx-amount mono ${isIncome ? 'inc' : 'exp'}`}>
                      {isIncome ? '+' : '−'}{formatMoney(t.amount)} ₽
                    </span>
                                        <div className="tx-controls">
                      <Link href={`/transaction/${t.id}`} className="btn-ghost sm">
                        Открыть
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(t.id)}
                        className="btn-danger sm"
                        title="Удалить"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
