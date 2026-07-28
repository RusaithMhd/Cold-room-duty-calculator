import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const categories = await db.category.findMany();
    return NextResponse.json(categories);
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Database error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body.name || !body.code) {
      return NextResponse.json({ error: 'Name and code are required.' }, { status: 400 });
    }
    const category = await db.category.create({ data: { name: body.name, code: body.code.toUpperCase(), odooId: null } });
    await db.auditLog.create({ data: { action: 'CATEGORY_CREATE', details: `Created product category: ${category.name} (${category.code})` } });
    return NextResponse.json(category, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });
    const body = await req.json();
    const updated = await db.category.update({ where: { id }, data: { name: body.name, code: body.code?.toUpperCase() } });
    await db.auditLog.create({ data: { action: 'CATEGORY_UPDATE', details: `Updated category: ${updated?.name} (${updated?.code})` } });
    return NextResponse.json(updated);
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });
    await db.category.delete({ where: { id } });
    await db.auditLog.create({ data: { action: 'CATEGORY_DELETE', details: `Deleted product category ID: ${id}` } });
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}
