import { NextRequest, NextResponse } from 'next/server';
import { redisCache } from '@/lib/redis';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const countryCode = searchParams.get('country') || 'GB';
    const hsCode = searchParams.get('hsCode') || '';

    const cacheKey = `duty_rate_${countryCode}_${hsCode}`;
    const cached = await redisCache.get<any>(cacheKey);
    if (cached) {
      return NextResponse.json(cached);
    }

    // Default calculations mapping rules
    const country = await db.country.findUnique({ where: { code: countryCode } });
    
    let baseDutyRate = country?.defaultDutyRate || 0.0;
    const baseVatRate = country?.defaultVatRate || 20.0;

    // HS Code specific overrides
    if (hsCode.startsWith('3921')) { // Panels
      baseDutyRate = 6.5;
    } else if (hsCode.startsWith('7308')) { // Doors
      baseDutyRate = 0.0;
    } else if (hsCode.startsWith('8415')) { // Condensing
      baseDutyRate = 2.7;
    } else if (hsCode.startsWith('8418')) { // Evaporators / Fridge
      baseDutyRate = 2.2;
    }

    // Apply trade preferences
    const dutyRate = country?.hasTradeAgreement ? Math.max(0, baseDutyRate - 1.5) : baseDutyRate;

    const result = {
      countryCode,
      hsCode,
      dutyRate,
      vatRate: baseVatRate,
      hasTradeAgreement: country?.hasTradeAgreement || false
    };

    await redisCache.set(cacheKey, result, 3600); // Cache for 1 hour

    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to retrieve duty rates' }, { status: 500 });
  }
}
