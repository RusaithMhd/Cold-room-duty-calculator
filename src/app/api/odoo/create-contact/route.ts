import { NextRequest, NextResponse } from 'next/server';
import { odooService } from '@/lib/odoo';

export async function POST(req: NextRequest) {
  try {
    const { name, email, phone, company, quoteRef } = await req.json();

    if (!name || !email) {
      return NextResponse.json({ error: 'Name and email are required' }, { status: 400 });
    }

    const config = await odooService.getConfig();
    if (config.demoMode) {
      return NextResponse.json({ success: true, partnerId: Math.floor(1000 + Math.random() * 9000), mode: 'demo' });
    }

    const uid = await odooService.callOdoo(config, 'common', 'authenticate', [
      config.dbName,
      config.username,
      config.apiKey,
      {}
    ]);

    const partnerId = await odooService.callOdoo(config, 'object', 'execute_kw', [
      config.dbName,
      uid,
      config.apiKey,
      'res.partner',
      'create',
      [{
        name,
        email,
        phone,
        company_name: company || '',
        x_studio_calculation_reference: quoteRef || ''
      }]
    ]);

    return NextResponse.json({ success: true, partnerId });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Error creating contact' }, { status: 500 });
  }
}
