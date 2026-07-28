import { NextRequest, NextResponse } from 'next/server';
import { crmService } from '@/services/odoo/crm.service';

export async function POST(req: NextRequest) {
  try {
    const { customerId, title, description, plannedRevenue } = await req.json();
    if (!customerId || !title) {
      return NextResponse.json({ error: 'customerId and title are required.' }, { status: 400 });
    }

    const lead = await crmService.createLead({
      customerId,
      title,
      description: description || '',
      plannedRevenue: plannedRevenue || 0,
    });
    return NextResponse.json(lead);
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Error creating CRM lead' }, { status: 500 });
  }
}
