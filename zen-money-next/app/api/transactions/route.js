import { NextResponse } from 'next/server';
import db from '../../../lib/db';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const category_id = searchParams.get('category_id');
    const type = searchParams.get('type');
    const from = searchParams.get('from');
    const to = searchParams.get('to');

    let sql = `
      SELECT t.id, t.amount, t.category_id, t.date, t.comment,
             c.name AS category_name, c.type AS type
      FROM transactions t
      JOIN categories c ON t.category_id = c.id
    `;
    const conditions = [];
    const params = [];

    if (category_id) {
      conditions.push('t.category_id = ?');
      params.push(Number(category_id));
    }
    if (type) {
      conditions.push('c.type = ?');
      params.push(type);
    }
    if (from) {
      conditions.push('t.date >= ?');
      params.push(from);
    }
    if (to) {
      conditions.push('t.date <= ?');
      params.push(to);
    }

    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }
    sql += ' ORDER BY t.date DESC, t.id DESC';

    const list = db.prepare(sql).all(...params);
    return NextResponse.json(list);
  } catch (err) {
    return NextResponse.json({ error: 'Ошибка при получении операций' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const amount = Number(body.amount);
    const categoryId = Number(body.category_id);
    const { date, comment } = body;

    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json({ error: 'Сумма должна быть числом больше 0' }, { status: 400 });
    }
    const category = db.prepare('SELECT id FROM categories WHERE id = ?').get(categoryId);
    if (!Number.isInteger(categoryId) || !category) {
      return NextResponse.json({ error: 'Указанная категория не существует' }, { status: 400 });
    }
    if (!date || typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json({ error: 'Дата должна быть в формате YYYY-MM-DD' }, { status: 400 });
    }

    const info = db
      .prepare('INSERT INTO transactions (amount, category_id, date, comment) VALUES (?, ?, ?, ?)')
      .run(amount, categoryId, date, comment ? String(comment).trim() : '');

    const created = db.prepare(`
      SELECT t.id, t.amount, t.category_id, t.date, t.comment,
             c.name AS category_name, c.type AS type
      FROM transactions t
      JOIN categories c ON t.category_id = c.id
      WHERE t.id = ?
    `).get(info.lastInsertRowid);

    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: 'Ошибка при создании операции' }, { status: 500 });
  }
}
