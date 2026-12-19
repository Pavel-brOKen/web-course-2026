import { NextResponse } from 'next/server';
import db from '../../../lib/db';

export async function GET() {
  try {
    const categories = db.prepare('SELECT * FROM categories ORDER BY id ASC').all();
    return NextResponse.json(categories);
  } catch (err) {
    return NextResponse.json({ error: 'Ошибка при получении категорий' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { name, type } = body;

    if (!name || typeof name !== 'string' || !name.trim()) {
      return NextResponse.json({ error: 'Название категории обязательно' }, { status: 400 });
    }
    if (type !== 'income' && type !== 'expense') {
      return NextResponse.json({ error: 'Тип должен быть income или expense' }, { status: 400 });
    }

    const info = db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)').run(name.trim(), type);
    const created = db.prepare('SELECT * FROM categories WHERE id = ?').get(info.lastInsertRowid);
    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: 'Ошибка при создании категории' }, { status: 500 });
  }
}
