import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
  req: NextRequest,
  segmentData: any
) {
  try {
    // Next.js 15 dynamic segment params handling
    const params = await segmentData.params;
    const id = params.id;

    if (!id) {
      return NextResponse.json({ error: 'Calculation identifier is required' }, { status: 400 });
    }

    const { searchParams } = new URL(req.url);
    const versionStr = searchParams.get('version');
    const version = versionStr ? parseInt(versionStr, 10) : undefined;

    let calculation;

    // Search by UUID first
    if (id.length > 20 && !id.startsWith('CAL_')) {
      calculation = await db.calculation.findFirst({ where: { id } });
    } else {
      // Search by human-readable reference number (e.g. CAL_XXXXXXXX)
      calculation = await db.calculation.findFirst({
        where: {
          reference: id,
          version: version
        }
      });
    }

    if (!calculation) {
      return NextResponse.json({ error: 'Calculation not found' }, { status: 404 });
    }

    // Retrieve all other versions of this calculation to display history
    const allCalcs = await db.calculation.findMany();
    const history = allCalcs
      .filter((c: any) => c.reference === calculation.reference)
      .map((c: any) => ({
        id: c.id,
        version: c.version,
        totalLandedCost: c.totalLandedCost,
        createdAt: c.createdAt,
        status: c.status
      }))
      .sort((a: any, b: any) => b.version - a.version);

    return NextResponse.json({
      calculation,
      history
    });
  } catch (err: any) {
    console.error('Failed to retrieve calculation details:', err);
    return NextResponse.json({ error: err.message || 'Server error retrieving calculation' }, { status: 500 });
  }
}
