import { NextResponse } from 'next/server';
import { redisCache } from '@/lib/redis';

const DEFAULT_SHIPPING_RATES = [
  { mode: 'Sea', baseFreight: 1200, insuranceRate: 0.03, portCharges: 250, clearanceCost: 120, transitDays: 28 },
  { mode: 'Air', baseFreight: 4500, insuranceRate: 0.05, portCharges: 350, clearanceCost: 180, transitDays: 3 },
  { mode: 'Road', baseFreight: 800, insuranceRate: 0.02, portCharges: 100, clearanceCost: 90, transitDays: 5 },
  { mode: 'Rail', baseFreight: 1500, insuranceRate: 0.03, portCharges: 150, clearanceCost: 110, transitDays: 14 }
];

export async function GET() {
  try {
    const cached = await redisCache.get<any[]>('coldco_shipping_rates');
    if (cached) {
      return NextResponse.json(cached);
    }

    await redisCache.set('coldco_shipping_rates', DEFAULT_SHIPPING_RATES, 86400); // Cache for 1 day
    return NextResponse.json(DEFAULT_SHIPPING_RATES);
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to retrieve shipping rates' }, { status: 500 });
  }
}
