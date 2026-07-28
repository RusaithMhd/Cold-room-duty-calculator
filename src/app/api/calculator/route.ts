import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const calculations = await db.calculation.findMany();
    return NextResponse.json(calculations);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch calculations' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const calculation = await db.calculation.create({
      data: {
        productType: body.productType,
        dimensions: body.dimensions ? JSON.stringify(body.dimensions) : null,
        countryCode: body.countryCode,
        incoterm: body.incoterm,
        shippingMode: body.shippingMode,
        productValue: parseFloat(body.productValue),
        currency: body.currency,
        freightCost: parseFloat(body.freightCost),
        insuranceCost: parseFloat(body.insuranceCost),
        dutyCost: parseFloat(body.dutyCost),
        vatCost: parseFloat(body.vatCost),
        otherCharges: parseFloat(body.otherCharges),
        totalLandedCost: parseFloat(body.totalLandedCost),
      }
    });

    await db.auditLog.create({
      data: {
        action: 'CALCULATION_SAVE',
        details: `Saved new landed cost calculation for ${body.productType} from country ${body.countryCode}. Total cost: £${parseFloat(body.totalLandedCost).toLocaleString()}`,
      }
    });

    return NextResponse.json(calculation, { status: 201 });
  } catch (error) {
    console.error('Save calculation error:', error);
    return NextResponse.json({ error: 'Failed to save calculation' }, { status: 500 });
  }
}
