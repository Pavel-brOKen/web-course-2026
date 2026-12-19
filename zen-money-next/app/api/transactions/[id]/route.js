import { NextResponse } from 'next/server';
import db from '../../../../lib/db';

function getTxById(id) {
  return db.prepare(`
    SELECT t.id, t.amount, t.category_id, t.date, t.comment,
           c.name AS category_name, c.type AS type
    FROM transactions t
    JOIN categories c ON t.category_id = c.id
    WHERE t.id = ?
  `).get(id);
}

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const tx = getTxById(Number(id));
    if (!tx) {
      return NextResponse.json({ error: 'Операция не найдена' }, { status: 404 });
    }
    return NextResponse.json(tx);
  } catch (err) {
    return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const txId = Number(id);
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
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json({ error: 'Дата должна быть в формате YYYY-MM-DD' }, { status: 400 });
    }

    const info = db
      .prepare('UPDATE transactions SET amount = ?, category_id = ?, date = ?, comment = ? WHERE id = ?')
      .run(amount, categoryId, date, comment ? String(comment).trim() : '', txId);

    if (info.changes === 0) {
      return NextResponse.json({ error: 'Операция не найдена' }, { status: 404 });
    }
    return NextResponse.json(getTxById(txId));
  } catch (err) {
    return NextResponse.json({ error: 'Ошибка при обновлении операции' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    const info = db.prepare('DELETE FROM transactions WHERE id = ?').run(Number(id));
    if (info.changes === 0) {
      return NextResponse.json({ error: 'Операция не найдена' }, { status: 404 });
    }
    return NextResponse.json({ message: 'Операция удалена' });
  } catch (err) {
    return NextResponse.json({ error: 'Ошибка при удалении операции' }, { status: 500 });
  }
}
