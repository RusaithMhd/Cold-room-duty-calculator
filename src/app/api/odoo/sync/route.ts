import { NextRequest, NextResponse } from 'next/server';
import { queueProcessor } from '@/lib/queue';
import { db } from '@/lib/db';

// Retrieve all queued sync jobs
export async function GET() {
  try {
    const queueJobs = await db.queueJob.findMany();
    return NextResponse.json({ queueJobs });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Error fetching queue jobs' }, { status: 500 });
  }
}

// Trigger background sync processing
export async function POST() {
  try {
    const result = await queueProcessor.processQueue();
    return NextResponse.json({
      success: true,
      processedCount: result.processedCount,
      successCount: result.successCount
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Queue sync processing failed' }, { status: 500 });
  }
}
