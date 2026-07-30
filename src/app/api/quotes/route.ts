import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { odooService } from '@/lib/odoo';

// GET: Fetch all commercial quotes from DB
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');

    const quotes = await db.quote.findMany({
      where: status ? { status } : undefined,
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json(quotes);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch quotes' }, { status: 500 });
  }
}

// POST: Create new quotation & sync to Odoo
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { quoteRef, customerName, customerEmail, customerCompany, phone, productType, totalCost, items } = body;

    if (!customerEmail || !totalCost) {
      return NextResponse.json({ error: 'Missing required customer or quotation details' }, { status: 400 });
    }

    const ref = quoteRef || `QTE-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    const quote = await db.quote.create({
      data: {
        quoteRef: ref,
        customerId: customerEmail,
        status: 'draft',
        totalCost: parseFloat(totalCost),
        totalMargin: 30.0,
      }
    });

    let odooResult;
    try {
      odooResult = await odooService.syncLeadAndQuotation({
        customerId: customerEmail,
        quoteRef: ref,
        name: customerName || 'Valued Client',
        company: customerCompany || '',
        email: customerEmail,
        phone: phone || '',
        message: 'Coldco Group Commercial Quotation Request',
        productType: productType || 'Cold Room Suite',
        totalCost: parseFloat(totalCost),
        breakdown: items || [],
      } as any);
    } catch {
      odooResult = { success: false };
    }

    await db.auditLog.create({
      data: {
        action: 'QUOTE_CREATE',
        details: `Created quotation ${ref} for ${customerEmail} (£${totalCost})`,
      }
    });

    return NextResponse.json({
      quote,
      odooSynced: odooResult?.success || false,
      odooOrderId: odooResult?.orderId || null,
    }, { status: 201 });
  } catch (error) {
    console.error('Create quote error:', error);
    return NextResponse.json({ error: 'Failed to process quotation request' }, { status: 500 });
  }
}

// PUT: Update quotation status or details
export async function PUT(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const body = await request.json();

    if (!id) {
      return NextResponse.json({ error: 'Missing quotation ID' }, { status: 400 });
    }

    const updated = await db.quote.update({
      where: { id },
      data: {
        status: body.status,
        totalCost: body.totalCost ? parseFloat(body.totalCost) : undefined,
      }
    });

    await db.auditLog.create({
      data: {
        action: 'QUOTE_UPDATE',
        details: `Updated quotation ID ${id} status to ${body.status}`,
      }
    });

    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update quotation' }, { status: 500 });
  }
}

// DELETE: Remove quotation from DB
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Missing quotation ID' }, { status: 400 });
    }

    await db.quote.delete({ where: { id } });

    await db.auditLog.create({
      data: {
        action: 'QUOTE_DELETE',
        details: `Deleted quotation ID: ${id}`,
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete quotation' }, { status: 500 });
  }
}
