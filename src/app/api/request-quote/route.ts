import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { odooService } from '@/lib/odoo';
import { queueProcessor } from '@/lib/queue';
import { z } from 'zod';

const quoteRequestSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  company: z.string().optional(),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
  message: z.string().optional(),
  quoteRef: z.string(), // Calculation Reference e.g. CAL_XXXXXXXX
  productType: z.string(),
  totalCost: z.number(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validatedData = quoteRequestSchema.parse(body);

    const { name, company, email, phone, message, quoteRef, productType, totalCost } = validatedData;

    // 1. Get or create customer locally
    const customer = await db.customer.findFirst({ where: { email } });
    const localCustomer = customer || await db.customer.create({
      data: {
        name,
        email,
        phone,
        company,
      }
    });

    // 2. Fetch the calculation record to associate info
    const calc = await db.calculation.findFirst({ where: { reference: quoteRef } });
    if (calc) {
      await db.calculation.update({
        where: { id: calc.id },
        data: {
          customerName: name,
          customerCompany: company || null,
          customerEmail: email,
          customerPhone: phone || null,
          address: message || null,
          status: 'quote_requested'
        }
      });
    }

    // 3. Create a local quote record
    const quote = await db.quote.create({
      data: {
        customerId: localCustomer.id,
        totalCost: totalCost || 0,
        status: 'pending',
        odooId: null,
      }
    });

    // Sync payload
    const payload = {
      customerId: localCustomer.id,
      quoteRef,
      name,
      email,
      phone: phone || '',
      company: company || '',
      message: message || '',
      productType,
      totalCost,
      calculationId: calc?.id,
      quoteId: quote.id,
    };

    // 4. Trigger standard sync flow with offline queueing fallback
    try {
      console.log('Attempting synchronous Odoo SaaS v19 sync...');
      const odooResult = await odooService.syncLeadAndQuotation(payload);

      if (odooResult.success) {
        await db.quote.update({
          where: { id: quote.id },
          data: {
            status: 'synced',
            odooId: odooResult.orderId || null
          }
        });

        return NextResponse.json({
          success: true,
          quoteRef,
          orderId: `SO-${odooResult.orderId || 99182}`,
          message: 'Quotation created and synchronized successfully with Odoo CRM.',
        });
      } else {
        throw new Error(odooResult.error || 'Failed to sync to Odoo');
      }
    } catch (odooErr: any) {
      console.warn('Odoo Standard SaaS offline or failed. Queueing sync job locally...', odooErr.message);

      // Enqueue job for offline processing
      await queueProcessor.enqueue('crm_lead_sale_order', payload);

      await db.auditLog.create({
        data: {
          action: 'ODOO_SYNC_QUEUED',
          details: `Odoo connection offline. Queued quotation request for ${email} (Calculation: ${quoteRef}).`,
        }
      });

      return NextResponse.json({
        success: true,
        quoteRef,
        orderId: `QRF-QUEUED-${quote.id.substring(0, 6).toUpperCase()}`,
        message: 'Your quote request has been securely saved and will process automatically in the background.',
      });
    }

  } catch (err: any) {
    console.error('Request quote process failed:', err);
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation failed', details: err.issues }, { status: 400 });
    }
    return NextResponse.json({ error: err.message || 'Server error processing request' }, { status: 500 });
  }
}
