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
      return NextResponse.json({ success: true, orderId: Math.floor(50000 + Math.random() * 50000), mode: 'demo' });
    }

    const uid = await odooService.callOdoo(config, 'common', 'authenticate', [
      config.dbName,
      config.username,
      config.apiKey,
      {}
    ]);

    const orderId = await odooService.callOdoo(config, 'object', 'execute_kw', [
      config.dbName,
      uid,
      config.apiKey,
      'sale.order',
      'create',
      [{
        partner_id: partnerId,
        x_studio_calculation_reference: calc.reference,
        x_studio_estimated_landed_cost: calc.totalLandedCost
      }]
    ]);

    // Search for product to add a line item
    const productIds = await odooService.callOdoo(config, 'object', 'execute_kw', [
      config.dbName,
      uid,
      config.apiKey,
      'product.product',
      'search',
      [[['default_code', '=', calc.sku || 'CR-3X3-STD']]]
    ]);
    const productId = productIds[0];

    if (productId) {
      await odooService.callOdoo(config, 'object', 'execute_kw', [
        config.dbName,
        uid,
        config.apiKey,
        'sale.order.line',
        'create',
        [{
          order_id: orderId,
          product_id: productId,
          product_uom_qty: 1,
          price_unit: calc.totalLandedCost,
          name: `Landed Cost Estimate [${calc.reference}]: ${calc.productType}`
        }]
      ]);
    }

    return NextResponse.json({ success: true, orderId });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Error creating Sale Order' }, { status: 500 });
  }
}
