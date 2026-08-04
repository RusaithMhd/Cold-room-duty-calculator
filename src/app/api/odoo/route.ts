import { NextResponse } from 'next/server';
import { odooService } from '@/lib/odoo';
import { syncService } from '@/services/odoo/sync.service';
import { db } from '@/lib/db';
import fs from 'fs';
import path from 'path';

export async function GET() {
  try {
    const logs = await db.auditLog.findMany();
    return NextResponse.json(logs);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch audit logs' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action } = body;

    if (action === 'sync_products') {
      const syncResult = await syncService.syncAll();
      return NextResponse.json(syncResult);
    }

    if (action === 'clear_logs') {
      // Create a clean set of audit logs
      const dbData = {
        users: [{ id: 'u1', email: 'social@coldco.com', password: 'ColdCo@7253', name: 'ColdCo Admin', role: 'admin', createdAt: new Date().toISOString() }],
        products: await db.product.findMany(),
        countries: await db.country.findMany(),
        calculations: await db.calculation.findMany(),
        auditLogs: [{ id: 'a1', action: 'LOGS_CLEARED', details: 'Audit logs cleared by admin', createdAt: new Date().toISOString() }],
      };
      fs.writeFileSync(path.join(process.cwd(), 'prisma', 'dev.json'), JSON.stringify(dbData, null, 2), 'utf-8');
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: 'Sync operation failed' }, { status: 500 });
  }
}
