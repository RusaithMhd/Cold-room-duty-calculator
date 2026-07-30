import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const country = searchParams.get('country');
    const product = searchParams.get('product');
    const status = searchParams.get('status');
    const search = searchParams.get('search');

    const calculations = await db.calculation.findMany();

    // Filter calculations
    let filtered = calculations;

    if (country) {
      filtered = filtered.filter((c: any) => c.countryCode.toUpperCase() === country.toUpperCase());
    }

    if (product) {
      filtered = filtered.filter((c: any) => c.productType.toLowerCase().includes(product.toLowerCase()));
    }

    if (status) {
      filtered = filtered.filter((c: any) => c.status === status);
    }

    if (search) {
      const lower = search.toLowerCase();
      filtered = filtered.filter((c: any) => 
        c.reference.toLowerCase().includes(lower) ||
        (c.customerName && c.customerName.toLowerCase().includes(lower)) ||
        (c.customerEmail && c.customerEmail.toLowerCase().includes(lower)) ||
        c.productType.toLowerCase().includes(lower)
      );
    }

    return NextResponse.json(filtered);
  } catch (err: any) {
    console.error('Failed to query calculation history:', err);
    return NextResponse.json({ error: err.message || 'Server error querying history' }, { status: 500 });
  }
}
