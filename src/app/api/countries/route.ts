import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

import { redisCache } from '@/lib/redis';

export async function GET() {
  try {
    const cached = await redisCache.get<any[]>('coldco_cached_countries');
    if (cached) {
      return NextResponse.json(cached);
    }

    const countries = await db.country.findMany();
    await redisCache.set('coldco_cached_countries', countries, 3600); // 1 hour TTL

    return new NextResponse(JSON.stringify(countries), {
      status: 200,
      headers: {
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=600',
        'Content-Type': 'application/json',
      },
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch countries' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, code, flag, hasTradeAgreement, defaultDutyRate, defaultVatRate } = body;
    
    if (!name || !code) {
      return NextResponse.json({ error: 'Missing country name or code' }, { status: 400 });
    }

    const country = await db.country.create({
      data: {
        name,
        code: code.toUpperCase(),
        flag,
        hasTradeAgreement: !!hasTradeAgreement,
        defaultDutyRate: parseFloat(defaultDutyRate || 0),
        defaultVatRate: parseFloat(defaultVatRate || 20),
      }
    });

    await db.auditLog.create({
      data: {
        action: 'COUNTRY_CREATE',
        details: `Added new import country: ${name} (${code})`,
      }
    });

    return NextResponse.json(country, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create country' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Missing country ID' }, { status: 400 });
    }
    
    const body = await request.json();
    const { name, code, flag, hasTradeAgreement, defaultDutyRate, defaultVatRate } = body;

    const updated = await db.country.update({
      where: { id },
      data: {
        name,
        code: code ? code.toUpperCase() : undefined,
        flag,
        hasTradeAgreement: hasTradeAgreement !== undefined ? !!hasTradeAgreement : undefined,
        defaultDutyRate: defaultDutyRate ? parseFloat(defaultDutyRate) : undefined,
        defaultVatRate: defaultVatRate ? parseFloat(defaultVatRate) : undefined,
      }
    });

    await db.auditLog.create({
      data: {
        action: 'COUNTRY_UPDATE',
        details: `Updated import country: ${name} (${code})`,
      }
    });

    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update country' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Missing country ID' }, { status: 400 });
    }

    await db.country.delete({ where: { id } });

    await db.auditLog.create({
      data: {
        action: 'COUNTRY_DELETE',
        details: `Deleted import country ID: ${id}`,
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete country' }, { status: 500 });
  }
}
