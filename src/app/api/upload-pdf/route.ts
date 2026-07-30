import { NextRequest, NextResponse } from 'next/server';
import { odooService } from '@/lib/odoo';
import { pdfService } from '@/services/odoo/pdf.service';
import { db } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const { quoteRef, resModel, resId } = await req.json();

    if (!quoteRef || !resModel || !resId) {
      return NextResponse.json({ error: 'quoteRef, resModel, and resId are required' }, { status: 400 });
    }

    const calc = await db.calculation.findFirst({ where: { reference: quoteRef } });
    if (!calc) {
      return NextResponse.json({ error: 'Calculation not found' }, { status: 404 });
    }

    const config = await odooService.getConfig();
    if (config.demoMode) {
      return NextResponse.json({ success: true, attachmentId: Math.floor(60000 + Math.random() * 40000), mode: 'demo' });
    }

    const uid = await odooService.callOdoo(config, 'common', 'authenticate', [
      config.dbName,
      config.username,
      config.apiKey,
      {}
    ]);

    console.log('Generating PDF buffer in upload-pdf API...');
    const pdfBuffer = await pdfService.generateCalculationPdf(calc);
    const base64Pdf = pdfBuffer.toString('base64');

    console.log(`Attaching PDF to Odoo ${resModel} with ID ${resId}...`);
    const attachmentId = await odooService.callOdoo(config, 'object', 'execute_kw', [
      config.dbName,
      uid,
      config.apiKey,
      'ir.attachment',
      'create',
      [{
        name: `Landed_Cost_Estimate_${calc.reference}.pdf`,
        type: 'binary',
        datas: base64Pdf,
        res_model: resModel,
        res_id: resId
      }]
    ]);

    return NextResponse.json({ success: true, attachmentId });
  } catch (err: any) {
    console.error('Upload PDF failed:', err);
    return NextResponse.json({ error: err.message || 'Error uploading attachment' }, { status: 500 });
  }
}
