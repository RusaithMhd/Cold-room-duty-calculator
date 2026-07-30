import { NextRequest, NextResponse } from 'next/server';
import { odooService } from '@/lib/odoo';
import { db } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const { partnerId, quoteRef } = await req.json();

    if (!partnerId || !quoteRef) {
      return NextResponse.json({ error: 'partnerId and quoteRef are required' }, { status: 400 });
    }

    const calc = await db.calculation.findFirst({ where: { reference: quoteRef } });
    if (!calc) {
      return NextResponse.json({ error: 'Calculation not found' }, { status: 404 });
    }

    const config = await odooService.getConfig();
    if (config.demoMode) {
      return NextResponse.json({ success: true, leadId: Math.floor(20000 + Math.random() * 80000), mode: 'demo' });
    }

    const uid = await odooService.callOdoo(config, 'common', 'authenticate', [
      config.dbName,
      config.username,
      config.apiKey,
      {}
    ]);

    const leadId = await odooService.callOdoo(config, 'object', 'execute_kw', [
      config.dbName,
      uid,
      config.apiKey,
      'crm.lead',
      'create',
      [{
        name: `[${calc.reference}] Cold Room Estimate - Lead`,
        partner_id: partnerId,
        planned_revenue: calc.totalLandedCost,
        x_studio_calculation_reference: calc.reference,
        x_studio_calculation_version: calc.version,
        x_studio_room_type: calc.productType,
        x_studio_room_volume: calc.roomVolume || 0,
        x_studio_country_of_origin: calc.countryCode,
        x_studio_commodity_code: calc.hsCode || '',
        x_studio_estimated_duty: calc.dutyCost,
        x_studio_estimated_vat: calc.vatCost,
        x_studio_estimated_landed_cost: calc.totalLandedCost,
        x_studio_calculation_date: new Date(calc.createdAt).toISOString().split('T')[0],
        x_studio_website_source: 'True',
        x_studio_external_calculation_url: `${config.url.replace('.odoo.com', '')}/admin?ref=${calc.reference}`
      }]
    ]);

    return NextResponse.json({ success: true, leadId });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Error creating CRM Lead' }, { status: 500 });
  }
}
