import { NextRequest, NextResponse } from 'next/server';
import { customerService } from '@/services/odoo/customer.service';

export async function POST(req: NextRequest) {
  try {
    const { name, email, phone, company } = await req.json();
    if (!name || !email) {
      return NextResponse.json({ error: 'Name and email are required.' }, { status: 400 });
    }

    const customer = await customerService.getOrCreateCustomer(name, email, phone, company);
    return NextResponse.json({ success: true, customer });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Error creating customer' }, { status: 500 });
  }
}
