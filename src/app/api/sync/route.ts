import { NextResponse } from 'next/server';
import { syncService } from '@/services/odoo/sync.service';

export async function POST() {
  try {
    const result = await syncService.syncAll();
    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Error running sync' }, { status: 500 });
  }
}
