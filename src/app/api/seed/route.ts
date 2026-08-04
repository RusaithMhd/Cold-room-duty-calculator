import { NextResponse } from 'next/server';

/**
 * POST /api/seed
 * Seeds the Supabase production database with required default data.
 * Protected by a secret key — call with ?secret=SEED_SECRET in Vercel env.
 */
export async function POST(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const secret = searchParams.get('secret');

    // Protect the seed endpoint with a secret key
    const expectedSecret = process.env.SEED_SECRET || 'coldco-seed-2026';
    if (secret !== expectedSecret) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { db } = await import('@/lib/db');
    const results: Record<string, string> = {};

    // ── 1. Admin User ──────────────────────────────────────────────
    try {
      const existing = await db.user.findUnique({ where: { email: 'social@coldco.com' } });
      if (!existing) {
        await db.user.create({
          data: {
            id: 'u1',
            email: 'social@coldco.com',
            password: 'ColdCo@7253',
            name: 'ColdCo Admin',
            role: 'admin',
          },
        });
        results.adminUser = 'created';
      } else {
        results.adminUser = 'already exists';
      }
    } catch (e: any) {
      results.adminUser = `error: ${e?.message}`;
    }

    return NextResponse.json({
      success: true,
      message: 'Database seeded successfully',
      results,
    });
  } catch (error: any) {
    console.error('Seed error:', error);
    return NextResponse.json({ error: 'Seed failed', details: error?.message }, { status: 500 });
  }
}
