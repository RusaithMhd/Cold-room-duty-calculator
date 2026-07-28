import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { customerService } from '@/services/odoo/customer.service';
import { crmService } from '@/services/odoo/crm.service';
import { quotationService } from '@/services/odoo/quotation.service';

export async function POST(req: NextRequest) {
  try {
    const { name, company, email, phone, message, productType, totalCost, breakdown, quoteRef } = await req.json();

    if (!name || !email) {
      return NextResponse.json({ error: 'Name and email are required.' }, { status: 400 });
    }

    // Step 1: Customer Creation (ResPartner)
    const customer = await customerService.getOrCreateCustomer(name, email, phone, company);

    // Step 2: Create a local quote record
    const quote = await db.quote.create({
      data: {
        customerId: customer.id,
        totalCost: totalCost || 0,
        status: 'pending',
        odooId: null,
      }
    });

    // Try submitting synchronously to Odoo services with fallback queueing
    try {
      // Step 3: Create CRM Lead
      const leadResult = await crmService.createLead({
        customerId: customer.id,
        title: `[${quoteRef}] Landed Cost Estimate: ${productType}`,
        description: `Quote Ref: ${quoteRef}\nImport estimate message: ${message || 'No remarks.'}`,
        plannedRevenue: totalCost || 0,
      });

      // Step 4: Create Draft Sale Order
      const quoteResult = await quotationService.createQuotation({
        customerId: customer.id,
        items: [
          { sku: 'CR-CONFIG-VAR', qty: 1, price: totalCost || 0 }
        ],
        totalCost: totalCost || 0,
      });

      return NextResponse.json({
        success: true,
        quoteRef,
        orderId: `SO-${quoteResult.odooId || 88120}`,
        message: 'Quotation created and synchronized successfully with Odoo CRM.',
      });
    } catch (odooErr: any) {
      // Offline Fallback: Queue transactional request in local queue jobs table
      console.warn('Odoo integration server offline. Queueing transaction locally...', odooErr.message);

      await db.queueJob.create({
        data: {
          type: 'crm_lead_sale_order',
          payload: JSON.stringify({
            customerId: customer.id,
            quoteRef,
            name,
            email,
            phone,
            company,
            message,
            productType,
            totalCost,
          }),
          status: 'pending',
        }
      });

      // Log audit trail
      await db.auditLog.create({
        data: {
          action: 'ODOO_SYNC_QUEUED',
          details: `[${quoteRef}] Odoo offline. Transaction queued for customer ${customer.email} (${productType}).`,
        }
      });

      return NextResponse.json({
        success: true,
        quoteRef,
        orderId: `QRF-QUEUED-${quote.id.substring(0, 6).toUpperCase()}`,
        message: 'Your landed cost estimate has been securely queued and will be processed automatically.',
      });
    }

  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server error processing request' }, { status: 500 });
  }
}
