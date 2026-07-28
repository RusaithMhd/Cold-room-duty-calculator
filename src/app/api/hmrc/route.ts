import { NextResponse } from 'next/server';

interface HMRCCommodityInfo {
  commodityCode: string;
  matchedCategory: string;
  dutyRate: number;
  vatRate: number;
  restrictions: string;
  documents: string;
}

const HMRC_DATABASE: Record<string, HMRCCommodityInfo> = {
  '8418.69.00': {
    commodityCode: '8418.69.00',
    matchedCategory: 'Commercial Refrigerating/Freezing Equipment (Other)',
    dutyRate: 2.2,
    vatRate: 20.0,
    restrictions: 'F-Gas (Fluorinated greenhouse gases) regulations apply. Import requires registry in EU/UK F-Gas portal if pre-charged.',
    documents: 'Commercial Invoice, Packing List, Bill of Lading, F-Gas declaration (if applicable), EUR.1 / GSP Certificate of Origin (for preferential tariff).',
  },
  '8418.50.00': {
    commodityCode: '8418.50.00',
    matchedCategory: 'Refrigerated/Freezing Display Cabinets & Counters',
    dutyRate: 2.2,
    vatRate: 20.0,
    restrictions: 'Eco-design energy labeling standards apply in the UK.',
    documents: 'CE/UKCA declaration of conformity, UK energy efficiency label, standard import declaration.',
  },
  '3921.13.10': {
    commodityCode: '3921.13.10',
    matchedCategory: 'Polyurethane Insulation Panels (Rigid Cellular PU)',
    dutyRate: 6.5,
    vatRate: 20.0,
    restrictions: 'Fire rating classification certificate (BS EN 13501-1) required for UK building materials compliance.',
    documents: 'Fire test certification, CE/UKCA structural declaration of performance.',
  },
  '7308.30.00': {
    commodityCode: '7308.30.00',
    matchedCategory: 'Doors, Windows & Frames of Iron/Steel',
    dutyRate: 0.0,
    vatRate: 20.0,
    restrictions: 'None.',
    documents: 'Standard commercial customs clearance documentation.',
  },
  '8415.90.00': {
    commodityCode: '8415.90.00',
    matchedCategory: 'Parts of Air Conditioning/Refrigeration Condensing Units',
    dutyRate: 2.7,
    vatRate: 20.0,
    restrictions: 'Pressure Equipment Directive (PED) compliance verification may be audited.',
    documents: 'Pressure safety test reports, manufacturer declaration of conformity.',
  },
  '8418.99.10': {
    commodityCode: '8418.99.10',
    matchedCategory: 'Evaporators and Condensers for Refrigeration Equipment',
    dutyRate: 2.2,
    vatRate: 20.0,
    restrictions: 'None.',
    documents: 'Standard commercial customs clearance documentation.',
  },
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code') || '';
  const query = searchParams.get('query') || '';

  const headers = {
    'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=3600',
    'Content-Type': 'application/json',
  };

  // 1. Exact match by code
  if (code && HMRC_DATABASE[code]) {
    return new NextResponse(JSON.stringify({ found: true, data: HMRC_DATABASE[code] }), { status: 200, headers });
  }

  // 2. Query search
  if (query) {
    const term = query.toLowerCase();
    const match = Object.values(HMRC_DATABASE).find(
      item => item.matchedCategory.toLowerCase().includes(term) || item.commodityCode.includes(term)
    );
    if (match) {
      return new NextResponse(JSON.stringify({ found: true, data: match }), { status: 200, headers });
    }
  }

  // 3. Fallback or wildcard match
  return new NextResponse(JSON.stringify({
    found: false,
    data: {
      commodityCode: code || '8418.69.00',
      matchedCategory: 'General Refrigeration Equipment (Estimated)',
      dutyRate: 2.5,
      vatRate: 20.0,
      restrictions: 'Default import parameters applied. Double check F-Gas registry.',
      documents: 'Standard UK customs declaration.',
    }
  }), { status: 200, headers });
}
