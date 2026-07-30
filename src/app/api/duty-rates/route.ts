import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const countries = await db.country.findMany();
    const rates = countries.map((c: any) => ({
      countryCode: c.code,
      countryName: c.name,
      dutyRate: c.defaultDutyRate,
      vatRate: c.defaultVatRate
    }));
    return new NextResponse(JSON.stringify(rates), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=600',
      },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Database error' }, { status: 500 });
  }
}
