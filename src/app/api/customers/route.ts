import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET: Fetch all customers from DB
export async function GET() {
  try {
    const customers = await db.customer.findMany();
    return NextResponse.json(customers);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch customers' }, { status: 500 });
  }
}

// POST: Create a new customer in DB & Audit Log
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, company, email, phone } = body;

    if (!name || !email) {
      return NextResponse.json({ error: 'Missing required customer name or email' }, { status: 400 });
    }

    const customer = await db.customer.create({
      data: { name, company, email, phone }
    });

    await db.auditLog.create({
      data: {
        action: 'CUSTOMER_CREATE',
        details: `Created customer ${name} (${email})`,
      }
    });

    return NextResponse.json(customer, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create customer' }, { status: 500 });
  }
}

// PUT: Update customer details in DB
export async function PUT(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const body = await request.json();

    if (!id) {
      return NextResponse.json({ error: 'Missing customer ID' }, { status: 400 });
    }

    const updated = await db.customer.update({
      where: { id },
      data: {
        name: body.name,
        company: body.company,
        email: body.email,
        phone: body.phone,
      }
    });

    await db.auditLog.create({
      data: {
        action: 'CUSTOMER_UPDATE',
        details: `Updated customer ID ${id}: ${body.name} (${body.email})`,
      }
    });

    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update customer' }, { status: 500 });
  }
}

// DELETE: Delete customer from DB
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Missing customer ID' }, { status: 400 });
    }

    await db.customer.delete({ where: { id } });

    await db.auditLog.create({
      data: {
        action: 'CUSTOMER_DELETE',
        details: `Deleted customer ID: ${id}`,
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete customer' }, { status: 500 });
  }
}
