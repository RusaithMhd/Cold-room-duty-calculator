import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { z } from 'zod';

const calculationSchema = z.object({
  productType: z.string(),
  sku: z.string().optional(),
  hsCode: z.string().optional(),
  productValue: z.number().min(0),
  currency: z.string(),
  exchangeRate: z.number().default(1.0),
  dimensions: z.any().optional(),
  roomVolume: z.number().optional(),
  coolingCapacity: z.number().optional(),
  panelQty: z.number().optional(),
  suggestedCondenser: z.string().optional(),
  suggestedEvaporator: z.string().optional(),
  countryCode: z.string(),
  incoterm: z.string(),
  shippingMode: z.string(),
  freightCost: z.number().default(0),
  insuranceCost: z.number().default(0),
  portCharges: z.number().default(0),
  clearanceCost: z.number().default(0),
  otherCharges: z.number().default(0),
  transitTime: z.number().optional(),
  dutyCost: z.number().default(0),
  vatCost: z.number().default(0),
  totalLandedCost: z.number().min(0),
  customerName: z.string().optional(),
  customerCompany: z.string().optional(),
  customerEmail: z.string().optional(),
  customerPhone: z.string().optional(),
  address: z.string().optional(),
  websiteSessionId: z.string().optional(),
  sourceChannel: z.string().default('Website'),
  browserInfo: z.string().optional(),
  ipAddress: z.string().optional(),
  language: z.string().optional(),
  savingsSuggestions: z.string().optional(),
  aiRecommendations: z.string().optional(),
  formulaSnapshot: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validatedData = calculationSchema.parse(body);

    const calculation = await db.calculation.create({
      data: {
        ...validatedData,
        status: 'draft',
      }
    });

    await db.auditLog.create({
      data: {
        action: 'CALCULATION_CREATE',
        details: `Saved draft landed cost calculation for ${validatedData.productType}. Reference: ${calculation.reference} (v${calculation.version}). Total: £${calculation.totalLandedCost.toLocaleString()}`,
      }
    });

    return NextResponse.json(calculation, { status: 201 });
  } catch (err: any) {
    console.error('Calculation creation failed:', err);
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation failed', details: err.issues }, { status: 400 });
    }
    return NextResponse.json({ error: err.message || 'Server error saving calculation' }, { status: 500 });
  }
}

export async function GET() {
  try {
    const calculations = await db.calculation.findMany();
    return NextResponse.json(calculations);
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to retrieve calculations' }, { status: 500 });
  }
}
