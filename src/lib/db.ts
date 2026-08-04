import fs from 'fs';
import path from 'path';

// Safely load PrismaClient + pg adapter if available
let PrismaClientClass: any = null;
let PrismaPgAdapter: any = null;
let PgPool: any = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const prismaModule = require('@prisma/client');
  PrismaClientClass = prismaModule.PrismaClient || null;
} catch {
  PrismaClientClass = null;
}
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  PrismaPgAdapter = require('@prisma/adapter-pg').PrismaPg;
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  PgPool = require('pg').Pool;
} catch {
  PrismaPgAdapter = null;
  PgPool = null;
}

const DB_FILE = path.join(process.cwd(), 'prisma', 'dev.json');

// Interface structures for application mapping
export interface User {
  id: string;
  email: string;
  password?: string;
  name: string | null;
  role: string;
  createdAt: string;
}

export interface Product {
  id: string;
  odooId: number | null;
  name: string;
  category: string;
  sku: string;
  price: number;
  currency: string;
  imageUrl: string | null;
  hsCode: string | null;
  stockQty: number;
  createdAt: string;
}

export interface Category {
  id: string;
  odooId: number | null;
  name: string;
  code: string;
}

export interface Country {
  id: string;
  code: string;
  name: string;
  flag: string | null;
  hasTradeAgreement: boolean;
  defaultDutyRate: number;
  defaultVatRate: number;
}

export interface Currency {
  id: string;
  code: string;
  rate: number; // exchange rate to GBP
}

export interface Customer {
  id: string;
  odooId: number | null;
  name: string;
  company: string | null;
  email: string;
  phone: string | null;
  createdAt: string;
}

export interface Quote {
  id: string;
  customerId: string;
  odooId: number | null;
  status: string; // "draft" | "synced" | "failed" | "pending"
  totalCost: number;
  createdAt: string;
}

export interface QuoteItem {
  id: string;
  quoteId: string;
  productSku: string;
  qty: number;
  unitPrice: number;
}

export interface SyncLog {
  id: string;
  entityType: string; // "products" | "categories" | "currencies" | "all"
  status: string;
  recordsSynced: number;
  details: string;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  action: string;
  details: string;
  createdAt: string;
}

export interface QueueJob {
  id: string;
  type: string; // "crm_lead" | "sale_order" | "customer" | "all"
  payload: string; // JSON stringified payload
  status: string; // "pending" | "processing" | "completed" | "failed"
  retries: number;
  errorDetails: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Calculation {
  id: string;
  reference: string; // e.g. CAL_XXXXXXXX
  status: string; // "draft" | "calculated" | "reviewed" | "quote_requested" | "quotation_created" | "sales_order" | "completed" | "archived"
  version: number;
  parentReference: string | null;
  userId: string | null;

  // Product Details
  productType: string;
  sku: string | null;
  hsCode: string | null;
  productValue: number;
  currency: string;
  exchangeRate: number;

  // Room Configuration
  dimensions: string | null; // JSON stringified dimensions (length, width, height, panelThickness, doorType, floorType, temperature)
  roomVolume: number | null;
  coolingCapacity: number | null;
  panelQty: number | null;
  suggestedCondenser: string | null;
  suggestedEvaporator: string | null;

  // Shipping Details
  countryCode: string;
  incoterm: string;
  shippingMode: string;
  freightCost: number;
  insuranceCost: number;
  portCharges: number;
  clearanceCost: number;
  otherCharges: number;
  transitTime: number | null;

  // Calculated HMRC Taxes & Final Cost
  dutyCost: number;
  vatCost: number;
  totalLandedCost: number;

  // Metadata & Customer Info
  customerName: string | null;
  customerCompany: string | null;
  customerEmail: string | null;
  customerPhone: string | null;
  address: string | null;
  websiteSessionId: string | null;
  sourceChannel: string;
  browserInfo: string | null;
  ipAddress: string | null;
  language: string | null;
  pdfUrl: string | null;

  // AI Insights
  savingsSuggestions: string | null;
  aiRecommendations: string | null;
  formulaSnapshot: string | null;

  // Odoo Sync IDs
  odooLeadId: number | null;
  odooQuotationId: number | null;
  odooPartnerId: number | null;

  createdAt: string;
  updatedAt: string;
}

interface DatabaseSchema {
  users: User[];
  products: Product[];
  categories: Category[];
  countries: Country[];
  currencies: Currency[];
  customers: Customer[];
  quotes: Quote[];
  quoteItems: QuoteItem[];
  syncLogs: SyncLog[];
  auditLogs: AuditLog[];
  queueJobs: QueueJob[];
  calculations: Calculation[];
}

// Generate Enterprise Sequential IDs (e.g., CAL-2026-0001, CAL-2026-0002)
export const generateReferenceId = (prefix: string): string => {
  const year = new Date().getFullYear();
  const dbData = readDB();

  let maxNum = 0;
  if (prefix === 'CAL') {
    const list = dbData.calculations || [];
    for (const c of list) {
      const ref = c.reference || c.id || '';
      const numMatch = ref.match(/(\d+)/g);
      if (numMatch && numMatch.length > 0) {
        const lastNum = parseInt(numMatch[numMatch.length - 1], 10);
        if (!isNaN(lastNum) && lastNum < 999999) {
          maxNum = Math.max(maxNum, lastNum);
        }
      }
    }
  } else if (prefix === 'QTE') {
    const list = dbData.quotes || [];
    for (const q of list) {
      const numMatch = (q.id || '').match(/(\d+)/g);
      if (numMatch && numMatch.length > 0) {
        const lastNum = parseInt(numMatch[numMatch.length - 1], 10);
        if (!isNaN(lastNum) && lastNum < 999999) maxNum = Math.max(maxNum, lastNum);
      }
    }
  } else if (prefix === 'CUS') {
    const list = dbData.customers || [];
    for (const c of list) {
      const numMatch = (c.id || '').match(/(\d+)/g);
      if (numMatch && numMatch.length > 0) {
        const lastNum = parseInt(numMatch[numMatch.length - 1], 10);
        if (!isNaN(lastNum) && lastNum < 999999) maxNum = Math.max(maxNum, lastNum);
      }
    }
  }

  const nextSeq = maxNum + 1;
  const formattedSeq = String(nextSeq).padStart(4, '0');
  return `${prefix}-${year}-${formattedSeq}`;
};

// Initialize Prisma safely
let prisma: any = null;
const dbUrl = process.env.DATABASE_URL || '';
const isValidDbUrl =
  dbUrl.length > 25 &&
  (dbUrl.startsWith('postgresql://') || dbUrl.startsWith('postgres://')) &&
  !dbUrl.includes('[YOUR-PASSWORD]') &&
  !dbUrl.includes('[PASSWORD]') &&
  !dbUrl.includes('YOUR_ACTUAL_PASSWORD') &&
  !dbUrl.includes('YOUR-PASSWORD') &&
  !dbUrl.includes('xxx');

if (isValidDbUrl && PrismaClientClass) {
  try {
    if (PrismaPgAdapter && PgPool) {
      // v7+ requires a driver adapter for direct PostgreSQL connections
      const pool = new PgPool({ connectionString: dbUrl });
      const adapter = new PrismaPgAdapter(pool);
      prisma = new PrismaClientClass({ adapter });
    } else {
      prisma = new PrismaClientClass();
    }
    console.log('Prisma Client connected to PostgreSQL (Supabase).');
  } catch (e: any) {
    console.error('Prisma connection failed, falling back to JSON DB:', e?.message);
    prisma = null;
  }
} else {
  console.log('Prisma running in JSON file DB mode (DATABASE_URL not set).');
}

// Fallback JSON-based mock DB logic
const DEFAULT_COUNTRIES: Country[] = [
  { id: 'c1', code: 'GB', name: 'United Kingdom', flag: '🇬🇧', hasTradeAgreement: true, defaultDutyRate: 0.0, defaultVatRate: 20.0 },
  { id: 'c2', code: 'IT', name: 'Italy', flag: '🇮🇹', hasTradeAgreement: true, defaultDutyRate: 2.2, defaultVatRate: 20.0 },
  { id: 'c3', code: 'DE', name: 'Germany', flag: '🇩🇪', hasTradeAgreement: true, defaultDutyRate: 2.2, defaultVatRate: 20.0 },
  { id: 'c4', code: 'CN', name: 'China', flag: '🇨🇳', hasTradeAgreement: false, defaultDutyRate: 6.0, defaultVatRate: 20.0 },
  { id: 'c5', code: 'US', name: 'United States', flag: '🇺🇸', hasTradeAgreement: false, defaultDutyRate: 4.5, defaultVatRate: 20.0 },
  { id: 'c6', code: 'IN', name: 'India', flag: '🇮🇳', hasTradeAgreement: false, defaultDutyRate: 7.5, defaultVatRate: 20.0 },
];

const DEFAULT_PRODUCTS: Product[] = [
  { id: 'prod-p80-2000', odooId: null, name: 'Coldco 80mm PIR Insulated Panel (1000x2000mm)', category: 'Panels', sku: 'PANEL-PIR-80-1000X2000', price: 97, currency: 'GBP', imageUrl: '/Panels.png', hsCode: '3921.13.10', stockQty: 420, createdAt: new Date().toISOString() },
  { id: 'prod-p80-2500', odooId: null, name: 'Coldco 80mm PIR Insulated Panel (1000x2500mm)', category: 'Panels', sku: 'PANEL-PIR-80-1000X2500', price: 118, currency: 'GBP', imageUrl: '/Panels.png', hsCode: '3921.13.10', stockQty: 350, createdAt: new Date().toISOString() },
  { id: 'prod-p80-3000', odooId: null, name: 'Coldco 80mm PIR Insulated Panel (1000x3000mm)', category: 'Panels', sku: 'PANEL-PIR-80-1000X3000', price: 138, currency: 'GBP', imageUrl: '/Panels.png', hsCode: '3921.13.10', stockQty: 300, createdAt: new Date().toISOString() },
  { id: 'prod-dh-std', odooId: null, name: 'Coldco Standard Hinged Cold Room Door', category: 'Doors', sku: 'DOOR-HINGED-STD', price: 980, currency: 'GBP', imageUrl: '/HingedDoors.png', hsCode: '7308.30.00', stockQty: 35, createdAt: new Date().toISOString() },
  { id: 'prod-ds-htd', odooId: null, name: 'Coldco Heavy-Duty Heated Sliding Freezer Door', category: 'Doors', sku: 'DOOR-SLIDING-HEATED', price: 1450, currency: 'GBP', imageUrl: '/Sliding-Doors.png', hsCode: '7308.30.00', stockQty: 18, createdAt: new Date().toISOString() },
  { id: 'prod-sh-1245', odooId: null, name: '4 Tiers Heavy Duty Wire Shelving 1200x450xH1800', category: 'Shelving', sku: 'SHELF-4T-1200X450', price: 195, currency: 'GBP', imageUrl: '/Wire-Shelving copy.png', hsCode: '7326.90.98', stockQty: 80, createdAt: new Date().toISOString() },
  { id: 'prod-mb-c075', odooId: null, name: 'Monoblock Chiller Unit COMBW-075-B1-M (1PH, 9m³)', category: 'Condensing Units', sku: 'COMBW-075-B1-M-1PH', price: 1850, currency: 'GBP', imageUrl: '/Mono-Block.png', hsCode: '8415.90.00', stockQty: 14, createdAt: new Date().toISOString() },
  { id: 'prod-mb-f150', odooId: null, name: 'Monoblock Freezer Unit COMBW-150-B2-L (1PH, 11m³)', category: 'Condensing Units', sku: 'COMBW-150-B2-L-1PH', price: 2950, currency: 'GBP', imageUrl: '/Mono-Block.png', hsCode: '8415.90.00', stockQty: 8, createdAt: new Date().toISOString() },
  { id: 'prod-ev-2f', odooId: null, name: 'Coldco 2-Fan High-Efficiency Evaporator Unit', category: 'Evaporators', sku: 'EVAP-2F-MED', price: 1150, currency: 'GBP', imageUrl: '/Evaporators_2F.png_202608031556.jpeg', hsCode: '8418.99.10', stockQty: 20, createdAt: new Date().toISOString() },
  { id: 'prod-ctrl-dixell', odooId: null, name: 'Dixell XR60CX Dual Sensor Digital Controller', category: 'Controllers', sku: 'CC-CTRL-DIXELL-PRIME', price: 240, currency: 'GBP', imageUrl: '/Controller.png', hsCode: '9032.10.00', stockQty: 85, createdAt: new Date().toISOString() },
  { id: 'prod-acc-pipe', odooId: null, name: 'Insulated Copper Refrigeration Pipe (5/8" & 3/8")', category: 'Accessories', sku: 'COPPER-PIPE-SET', price: 18.5, currency: 'GBP', imageUrl: '/Piping.png', hsCode: '7411.10.10', stockQty: 500, createdAt: new Date().toISOString() },
  { id: 'prod-acc-sealant', odooId: null, name: 'Food-Grade Anti-Fungal Silicone Sealant', category: 'Accessories', sku: 'SEALANT-SILICONE-FOOD', price: 6.8, currency: 'GBP', imageUrl: '/Sealants.png', hsCode: '3214.10.10', stockQty: 600, createdAt: new Date().toISOString() },
  { id: 'prod-acc-light', odooId: null, name: 'IP65 Waterproof Sub-Zero LED Batten Light', category: 'Accessories', sku: 'LIGHT-LED-IP65-COLD', price: 65, currency: 'GBP', imageUrl: '/Lighting.png', hsCode: '9405.11.00', stockQty: 140, createdAt: new Date().toISOString() },

  { id: 'prod-apex-cocur-0050-b1-m-1ph', odooId: null, name: 'ColdCo Apex Medium Back Pressure Unit 0.50HP (1PH)', category: 'Condensing Units', sku: 'COCUR-0050-B1-M-1PH', price: 1450, currency: 'GBP', imageUrl: '/Apex-Condensing-unit.png', hsCode: '8415.90.00', stockQty: 10, createdAt: new Date().toISOString() },
  { id: 'prod-apex-cocur-0067-b1-m-1ph', odooId: null, name: 'ColdCo Apex Medium Back Pressure Unit 0.67HP (1PH)', category: 'Condensing Units', sku: 'COCUR-0067-B1-M-1PH', price: 1580, currency: 'GBP', imageUrl: '/Apex-Condensing-unit.png', hsCode: '8415.90.00', stockQty: 10, createdAt: new Date().toISOString() },
  { id: 'prod-apex-cocur-0100-b1-m-1ph', odooId: null, name: 'ColdCo Apex Medium Back Pressure Unit 1.00HP (1PH)', category: 'Condensing Units', sku: 'COCUR-0100-B1-M-1PH', price: 1750, currency: 'GBP', imageUrl: '/Apex-Condensing-unit.png', hsCode: '8415.90.00', stockQty: 10, createdAt: new Date().toISOString() },
  { id: 'prod-apex-cocur-0113-b1-m-1ph', odooId: null, name: 'ColdCo Apex Medium Back Pressure Unit 1.13HP (1PH)', category: 'Condensing Units', sku: 'COCUR-0113-B1-M-1PH', price: 1890, currency: 'GBP', imageUrl: '/Apex-Condensing-unit.png', hsCode: '8415.90.00', stockQty: 10, createdAt: new Date().toISOString() },
  { id: 'prod-apex-cocur-0150-b1-m-1ph', odooId: null, name: 'ColdCo Apex Medium Back Pressure Unit 1.50HP (1PH)', category: 'Condensing Units', sku: 'COCUR-0150-B1-M-1PH', price: 2050, currency: 'GBP', imageUrl: '/Apex-Condensing-unit.png', hsCode: '8415.90.00', stockQty: 10, createdAt: new Date().toISOString() },
  { id: 'prod-apex-cocus-0200-b2-m-1ph', odooId: null, name: 'ColdCo Apex Medium Back Pressure Unit 2.00HP (1PH)', category: 'Condensing Units', sku: 'COCUS-0200-B2-M-1PH', price: 2250, currency: 'GBP', imageUrl: '/Apex-Condensing-unit.png', hsCode: '8415.90.00', stockQty: 10, createdAt: new Date().toISOString() },
  { id: 'prod-apex-cocus-0250-b2-m-1ph', odooId: null, name: 'ColdCo Apex Medium Back Pressure Unit 2.50HP (1PH)', category: 'Condensing Units', sku: 'COCUS-0250-B2-M-1PH', price: 2480, currency: 'GBP', imageUrl: '/Apex-Condensing-unit.png', hsCode: '8415.90.00', stockQty: 10, createdAt: new Date().toISOString() },
  { id: 'prod-apex-cocus-0300-b2-m-1ph', odooId: null, name: 'ColdCo Apex Medium Back Pressure Unit 3.00HP (1PH)', category: 'Condensing Units', sku: 'COCUS-0300-B2-M-1PH', price: 2850, currency: 'GBP', imageUrl: '/Apex-Condensing-unit.png', hsCode: '8415.90.00', stockQty: 10, createdAt: new Date().toISOString() },
  { id: 'prod-apex-cocus-0350-b2-m-1ph', odooId: null, name: 'ColdCo Apex Medium Back Pressure Unit 3.50HP (1PH)', category: 'Condensing Units', sku: 'COCUS-0350-B2-M-1PH', price: 3150, currency: 'GBP', imageUrl: '/Apex-Condensing-unit.png', hsCode: '8415.90.00', stockQty: 10, createdAt: new Date().toISOString() },
  { id: 'prod-apex-cocus-0400-b3-m-1ph', odooId: null, name: 'ColdCo Apex Medium Back Pressure Unit 4.00HP (1PH)', category: 'Condensing Units', sku: 'COCUS-0400-B3-M-1PH', price: 3450, currency: 'GBP', imageUrl: '/Apex-Condensing-unit.png', hsCode: '8415.90.00', stockQty: 10, createdAt: new Date().toISOString() },
  { id: 'prod-apex-cocus-0200-b2-m-3ph', odooId: null, name: 'ColdCo Apex Medium Back Pressure Unit 2.00HP (3PH)', category: 'Condensing Units', sku: 'COCUS-0200-B2-M-3PH', price: 2350, currency: 'GBP', imageUrl: '/Apex-Condensing-unit.png', hsCode: '8415.90.00', stockQty: 10, createdAt: new Date().toISOString() },
  { id: 'prod-apex-cocus-0250-b2-m-3ph', odooId: null, name: 'ColdCo Apex Medium Back Pressure Unit 2.50HP (3PH)', category: 'Condensing Units', sku: 'COCUS-0250-B2-M-3PH', price: 2600, currency: 'GBP', imageUrl: '/Apex-Condensing-unit.png', hsCode: '8415.90.00', stockQty: 10, createdAt: new Date().toISOString() },
  { id: 'prod-apex-cocus-0300-b2-m-3ph', odooId: null, name: 'ColdCo Apex Medium Back Pressure Unit 3.00HP (3PH)', category: 'Condensing Units', sku: 'COCUS-0300-B2-M-3PH', price: 3150, currency: 'GBP', imageUrl: '/Apex-Condensing-unit.png', hsCode: '8415.90.00', stockQty: 10, createdAt: new Date().toISOString() },
  { id: 'prod-apex-cocus-0350-b2-m-3ph', odooId: null, name: 'ColdCo Apex Medium Back Pressure Unit 3.50HP (3PH)', category: 'Condensing Units', sku: 'COCUS-0350-B2-M-3PH', price: 3380, currency: 'GBP', imageUrl: '/Apex-Condensing-unit.png', hsCode: '8415.90.00', stockQty: 10, createdAt: new Date().toISOString() },
  { id: 'prod-apex-cocus-0400-b3-m-3ph', odooId: null, name: 'ColdCo Apex Medium Back Pressure Unit 4.00HP (3PH)', category: 'Condensing Units', sku: 'COCUS-0400-B3-M-3PH', price: 3650, currency: 'GBP', imageUrl: '/Apex-Condensing-unit.png', hsCode: '8415.90.00', stockQty: 10, createdAt: new Date().toISOString() },
  { id: 'prod-apex-cocus-0500-b3-m-3ph', odooId: null, name: 'ColdCo Apex Medium Back Pressure Unit 5.00HP (3PH)', category: 'Condensing Units', sku: 'COCUS-0500-B3-M-3PH', price: 4250, currency: 'GBP', imageUrl: '/Apex-Condensing-unit.png', hsCode: '8415.90.00', stockQty: 10, createdAt: new Date().toISOString() },
  { id: 'prod-apex-cocus-0600-b3-m-3ph', odooId: null, name: 'ColdCo Apex Medium Back Pressure Unit 6.00HP (3PH)', category: 'Condensing Units', sku: 'COCUS-0600-B3-M-3PH', price: 4850, currency: 'GBP', imageUrl: '/Apex-Condensing-unit.png', hsCode: '8415.90.00', stockQty: 10, createdAt: new Date().toISOString() },
];

const DEFAULT_CATEGORIES: Category[] = [
  { id: '1', odooId: 201, name: 'Cold Rooms', code: 'COLD_ROOMS' },
  { id: '2', odooId: 202, name: 'Freezer Rooms', code: 'FREEZER_ROOMS' },
  { id: '3', odooId: 203, name: 'Panels', code: 'PANELS' },
  { id: '4', odooId: 204, name: 'Doors', code: 'DOORS' },
  { id: '5', odooId: 205, name: 'Condensing Units', code: 'CONDENSING_UNITS' },
  { id: '6', odooId: 206, name: 'Evaporators', code: 'EVAPORATORS' },
  { id: '7', odooId: 207, name: 'Shelving', code: 'SHELVING' },
  { id: '8', odooId: 208, name: 'Controllers', code: 'CONTROLLERS' },
  { id: '9', odooId: 209, name: 'Accessories', code: 'ACCESSORIES' },
];

const DEFAULT_CURRENCIES: Currency[] = [
  { id: 'cur1', code: 'GBP', rate: 1.0 },
  { id: 'cur2', code: 'EUR', rate: 0.85 },
  { id: 'cur3', code: 'USD', rate: 0.78 },
  { id: 'cur4', code: 'CNY', rate: 0.11 },
];

const DEFAULT_CUSTOMERS: Customer[] = [
  {
    id: 'CUS-2026-0001',
    odooId: 1045,
    name: 'David Miller',
    company: 'Apex Cold Logistics Ltd',
    email: 'd.miller@apexcold.co.uk',
    phone: '+44 20 7946 0912',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'CUS-2026-0002',
    odooId: 1046,
    name: 'Hans Gruber',
    company: 'Fresh Harvest Foods GmbH',
    email: 'h.gruber@freshharvest.de',
    phone: '+49 30 123456',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'CUS-2026-0003',
    odooId: 1047,
    name: 'Marco Rossi',
    company: 'Milano Gelato Imports SRL',
    email: 'm.rossi@milanogelato.it',
    phone: '+39 02 987654',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'CUS-2026-0004',
    odooId: 1048,
    name: 'Sarah Jenkins',
    company: 'Oceanic Seafood Distribution',
    email: 's.jenkins@oceanicseafood.co.uk',
    phone: '+44 141 496 0123',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'CUS-2026-0005',
    odooId: 1049,
    name: 'Jean-Luc Dupont',
    company: 'Brasserie Cold Supply SAS',
    email: 'jl.dupont@brasserie-cold.fr',
    phone: '+33 1 42 68 55 00',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'CUS-2026-0006',
    odooId: 1050,
    name: 'Robert Vance',
    company: 'Vance Refrigeration Systems',
    email: 'r.vance@vancerefrig.co.uk',
    phone: '+44 161 832 9900',
    createdAt: new Date().toISOString(),
  }
];

function readDB(): DatabaseSchema {
  try {
    const dir = path.dirname(DB_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    if (!fs.existsSync(DB_FILE)) {
      const initial: DatabaseSchema = {
        users: [{ id: 'u1', email: 'social@coldco.com', password: 'ColdCo@7253', name: 'ColdCo Admin', role: 'admin', createdAt: new Date().toISOString() }],
        products: DEFAULT_PRODUCTS,
        categories: DEFAULT_CATEGORIES,
        countries: DEFAULT_COUNTRIES,
        currencies: DEFAULT_CURRENCIES,
        customers: DEFAULT_CUSTOMERS,
        quotes: [],
        quoteItems: [],
        syncLogs: [],
        auditLogs: [{ id: 'a1', action: 'DB_INIT', details: 'Database initialized', createdAt: new Date().toISOString() }],
        queueJobs: [],
        calculations: [],
      };
      fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf-8');
      return initial;
    }
    const data = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(data);

    // Auto-update / reset admin credentials to production values
    if (parsed.users && Array.isArray(parsed.users)) {
      parsed.users = parsed.users.filter((u: any) => u.email !== 'rusa.rock72@gmail.com');
      const adminIdx = parsed.users.findIndex((u: any) => u.role === 'admin' || u.email === 'admin@coldco.com' || u.email === 'social@coldco.com');
      if (adminIdx !== -1) {
        parsed.users[adminIdx].email = 'social@coldco.com';
        parsed.users[adminIdx].password = 'ColdCo@7253';
        parsed.users[adminIdx].name = 'ColdCo Admin';
      } else {
        parsed.users.push({ id: 'u1', email: 'social@coldco.com', password: 'ColdCo@7253', name: 'ColdCo Admin', role: 'admin', createdAt: new Date().toISOString() });
      }
    } else {
      parsed.users = [{ id: 'u1', email: 'social@coldco.com', password: 'ColdCo@7253', name: 'ColdCo Admin', role: 'admin', createdAt: new Date().toISOString() }];
    }

    if (!parsed.categories) parsed.categories = DEFAULT_CATEGORIES;
    if (!parsed.currencies) parsed.currencies = DEFAULT_CURRENCIES;
    if (!parsed.customers || parsed.customers.length === 0) parsed.customers = DEFAULT_CUSTOMERS;
    if (!parsed.quotes) parsed.quotes = [];
    if (!parsed.quoteItems) parsed.quoteItems = [];
    if (!parsed.syncLogs) parsed.syncLogs = [];
    if (!parsed.queueJobs) parsed.queueJobs = [];
    if (!parsed.calculations) parsed.calculations = [];

    return parsed as DatabaseSchema;
  } catch (e) {
    console.error('Error reading database file:', e);
    return {
      users: [], products: [], categories: [], countries: [],
      currencies: [], customers: [], quotes: [], quoteItems: [],
      syncLogs: [], auditLogs: [], queueJobs: [], calculations: []
    };
  }
}

function writeDB(data: DatabaseSchema) {
  try {
    const dir = path.dirname(DB_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (e) {
    console.error('Error writing database file:', e);
  }
}

// UUID helper for JSON database fallback
const uuid = () => Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

export const db = {
  user: {
    findUnique: async ({ where }: { where: { email: string } }) => {
      if (prisma) return prisma.user.findUnique({ where }) as any;
      const data = readDB();
      return data.users.find(u => u.email === where.email) || null;
    },
    findMany: async () => {
      if (prisma) return prisma.user.findMany() as any;
      const data = readDB();
      return data.users;
    },
    create: async ({ data }: { data: any }) => {
      if (prisma) return prisma.user.create({ data }) as any;
      const dbData = readDB();
      const newUser: User = {
        id: uuid(),
        email: data.email,
        password: data.password,
        name: data.name || null,
        role: data.role || 'user',
        createdAt: new Date().toISOString(),
      };
      dbData.users.push(newUser);
      writeDB(dbData);
      return newUser;
    },
    delete: async ({ where }: { where: { id: string } }) => {
      if (prisma) return prisma.user.delete({ where }) as any;
      const dbData = readDB();
      dbData.users = dbData.users.filter(u => u.id !== where.id);
      writeDB(dbData);
      return { id: where.id };
    },
  },

  product: {
    findMany: async () => {
      if (prisma) return prisma.product.findMany() as any;
      const data = readDB();
      return data.products;
    },
    findFirst: async ({ where }: { where: { sku?: string; id?: string } }) => {
      if (prisma) return prisma.product.findFirst({ where: where as any }) as any;
      const data = readDB();
      if (where.sku) return data.products.find(p => p.sku === where.sku) || null;
      if (where.id) return data.products.find(p => p.id === where.id) || null;
      return null;
    },
    create: async ({ data }: { data: any }) => {
      if (prisma) return prisma.product.create({ data }) as any;
      const dbData = readDB();
      const newProduct: Product = {
        id: uuid(),
        odooId: data.odooId || null,
        name: data.name,
        category: data.category,
        sku: data.sku,
        price: Number(data.price),
        currency: data.currency || 'GBP',
        imageUrl: data.imageUrl || null,
        hsCode: data.hsCode || null,
        stockQty: data.stockQty || 0,
        createdAt: new Date().toISOString(),
      };
      dbData.products.push(newProduct);
      writeDB(dbData);
      return newProduct;
    },
    update: async ({ where, data }: { where: { id: string }; data: Partial<Product> }) => {
      if (prisma) return prisma.product.update({ where, data: data as any }) as any;
      const dbData = readDB();
      const product = dbData.products.find(p => p.id === where.id);
      if (product) {
        Object.assign(product, data);
        writeDB(dbData);
      }
      return product || null;
    },
    delete: async ({ where }: { where: { id: string } }) => {
      if (prisma) return prisma.product.delete({ where }) as any;
      const dbData = readDB();
      dbData.products = dbData.products.filter(p => p.id !== where.id);
      writeDB(dbData);
      return { id: where.id };
    },
  },

  category: {
    findMany: async () => {
      const data = readDB();
      // Ensure clean numeric categories 1 through 9
      if (!data.categories || data.categories.length === 0 || data.categories.some(c => c.id.includes('cat') || c.id.length > 5)) {
        data.categories = DEFAULT_CATEGORIES;
        writeDB(data);
      }
      return data.categories;
    },
    create: async ({ data }: { data: any }) => {
      if (prisma) return prisma.category.create({ data }) as any;
      const dbData = readDB();
      const newCategory: Category = {
        id: uuid(),
        odooId: data.odooId || null,
        name: data.name,
        code: data.code,
      };
      dbData.categories.push(newCategory);
      writeDB(dbData);
      return newCategory;
    },
    update: async ({ where, data }: { where: { id: string }; data: Partial<Category> }) => {
      if (prisma) return prisma.category.update({ where, data }) as any;
      const dbData = readDB();
      const cat = dbData.categories.find((c: Category) => c.id === where.id);
      if (cat) {
        Object.assign(cat, data);
        writeDB(dbData);
      }
      return cat || null;
    },
    delete: async ({ where }: { where: { id: string } }) => {
      if (prisma) return prisma.category.delete({ where }) as any;
      const dbData = readDB();
      dbData.categories = dbData.categories.filter((c: Category) => c.id !== where.id);
      writeDB(dbData);
      return { id: where.id };
    },
  },

  country: {
    findMany: async () => {
      if (prisma) return prisma.country.findMany() as any;
      const data = readDB();
      return data.countries;
    },
    findUnique: async ({ where }: { where: { code: string } }) => {
      if (prisma) return prisma.country.findUnique({ where }) as any;
      const data = readDB();
      return data.countries.find(c => c.code.toUpperCase() === where.code.toUpperCase()) || null;
    },
    create: async ({ data }: { data: any }) => {
      if (prisma) return prisma.country.create({ data }) as any;
      const dbData = readDB();
      const newCountry: Country = {
        id: uuid(),
        code: data.code,
        name: data.name,
        flag: data.flag || null,
        hasTradeAgreement: data.hasTradeAgreement || false,
        defaultDutyRate: Number(data.defaultDutyRate || 0),
        defaultVatRate: Number(data.defaultVatRate || 20),
      };
      dbData.countries.push(newCountry);
      writeDB(dbData);
      return newCountry;
    },
    update: async ({ where, data }: { where: { id: string }; data: Partial<Country> }) => {
      if (prisma) return prisma.country.update({ where, data: data as any }) as any;
      const dbData = readDB();
      const country = dbData.countries.find(c => c.id === where.id);
      if (country) {
        Object.assign(country, data);
        writeDB(dbData);
      }
      return country || null;
    },
    delete: async ({ where }: { where: { id: string } }) => {
      if (prisma) return prisma.country.delete({ where }) as any;
      const dbData = readDB();
      dbData.countries = dbData.countries.filter(c => c.id !== where.id);
      writeDB(dbData);
      return { id: where.id };
    },
  },

  currency: {
    findMany: async () => {
      if (prisma) return prisma.currency.findMany() as any;
      const data = readDB();
      return data.currencies;
    },
    update: async ({ where, data }: { where: { code: string }; data: { rate: number } }) => {
      if (prisma) return prisma.currency.update({ where, data }) as any;
      const dbData = readDB();
      const curr = dbData.currencies.find(c => c.code === where.code);
      if (curr) {
        curr.rate = data.rate;
        writeDB(dbData);
      }
      return curr || null;
    },
  },

  customer: {
    findMany: async () => {
      if (prisma) return prisma.customer.findMany() as any;
      const data = readDB();
      return data.customers;
    },
    findFirst: async ({ where }: { where: { email: string } }) => {
      if (prisma) return prisma.customer.findFirst({ where: where as any }) as any;
      const data = readDB();
      return data.customers.find(c => c.email === where.email) || null;
    },
    create: async ({ data }: { data: any }) => {
      if (prisma) return prisma.customer.create({ data }) as any;
      const dbData = readDB();
      const newCustomer: Customer = {
        id: generateReferenceId('CUS'),
        odooId: data.odooId || null,
        name: data.name,
        company: data.company || null,
        email: data.email,
        phone: data.phone || null,
        createdAt: new Date().toISOString(),
      };
      dbData.customers.push(newCustomer);
      writeDB(dbData);
      return newCustomer;
    },
    update: async ({ where, data }: { where: { id: string }; data: Partial<Customer> }) => {
      if (prisma) return prisma.customer.update({ where, data: data as any }) as any;
      const dbData = readDB();
      const c = dbData.customers.find(item => item.id === where.id);
      if (c) {
        Object.assign(c, data);
        writeDB(dbData);
      }
      return c || null;
    },
    delete: async ({ where }: { where: { id: string } }) => {
      if (prisma) return prisma.customer.delete({ where }) as any;
      const dbData = readDB();
      dbData.customers = dbData.customers.filter(item => item.id !== where.id);
      writeDB(dbData);
      return { id: where.id };
    },
  },

  quote: {
    findMany: async (args?: any) => {
      if (prisma) return prisma.quote.findMany(args) as any;
      const data = readDB();
      return data.quotes;
    },
    create: async ({ data }: { data: any }) => {
      if (prisma) return prisma.quote.create({ data }) as any;
      const dbData = readDB();
      const newQuote: Quote = {
        id: generateReferenceId('QTE'),
        customerId: data.customerId,
        odooId: data.odooId || null,
        status: data.status || 'draft',
        totalCost: Number(data.totalCost || 0),
        createdAt: new Date().toISOString(),
      };
      dbData.quotes.push(newQuote);
      writeDB(dbData);
      return newQuote;
    },
    update: async ({ where, data }: { where: { id: string }; data: Partial<Quote> }) => {
      if (prisma) return prisma.quote.update({ where, data: data as any }) as any;
      const dbData = readDB();
      const q = dbData.quotes.find(item => item.id === where.id);
      if (q) {
        Object.assign(q, data);
        writeDB(dbData);
      }
      return q || null;
    },
    delete: async ({ where }: { where: { id: string } }) => {
      if (prisma) return prisma.quote.delete({ where }) as any;
      const dbData = readDB();
      dbData.quotes = dbData.quotes.filter(item => item.id !== where.id);
      writeDB(dbData);
      return { id: where.id };
    }
  },

  quoteItem: {
    create: async ({ data }: { data: any }) => {
      if (prisma) return prisma.quoteItem.create({ data }) as any;
      const dbData = readDB();
      const newItem: QuoteItem = {
        id: uuid(),
        quoteId: data.quoteId,
        productSku: data.productSku,
        qty: data.qty,
        unitPrice: data.unitPrice,
      };
      dbData.quoteItems.push(newItem);
      writeDB(dbData);
      return newItem;
    },
  },

  syncLog: {
    findMany: async () => {
      if (prisma) return prisma.syncLog.findMany({ orderBy: { createdAt: 'desc' } }) as any;
      const data = readDB();
      return [...data.syncLogs].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    },
    create: async ({ data }: { data: any }) => {
      if (prisma) return prisma.syncLog.create({ data }) as any;
      const dbData = readDB();
      const newLog: SyncLog = {
        id: uuid(),
        entityType: data.entityType,
        status: data.status,
        recordsSynced: data.recordsSynced,
        details: data.details,
        createdAt: new Date().toISOString(),
      };
      dbData.syncLogs.push(newLog);
      writeDB(dbData);
      return newLog;
    },
  },

  auditLog: {
    findMany: async () => {
      if (prisma) return prisma.auditLog.findMany({ orderBy: { createdAt: 'desc' } }) as any;
      const data = readDB();
      return [...data.auditLogs].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    },
    create: async ({ data }: { data: any }) => {
      if (prisma) return prisma.auditLog.create({ data }) as any;
      const dbData = readDB();
      const newLog: AuditLog = {
        id: uuid(),
        action: data.action,
        details: data.details,
        createdAt: new Date().toISOString(),
      };
      dbData.auditLogs.push(newLog);
      writeDB(dbData);
      return newLog;
    },
  },

  queueJob: {
    findMany: async () => {
      if (prisma) return prisma.queueJob.findMany() as any;
      const data = readDB();
      return data.queueJobs;
    },
    create: async ({ data }: { data: any }) => {
      if (prisma) return prisma.queueJob.create({ data }) as any;
      const dbData = readDB();
      const newJob: QueueJob = {
        id: uuid(),
        type: data.type,
        payload: data.payload,
        status: data.status || 'pending',
        retries: 0,
        errorDetails: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      dbData.queueJobs.push(newJob);
      writeDB(dbData);
      return newJob;
    },
    update: async ({ where, data }: { where: { id: string }; data: Partial<QueueJob> }) => {
      if (prisma) return prisma.queueJob.update({ where, data }) as any;
      const dbData = readDB();
      const job = dbData.queueJobs.find(j => j.id === where.id);
      if (job) {
        Object.assign(job, data);
        job.updatedAt = new Date().toISOString();
        writeDB(dbData);
      }
      return job || null;
    },
  },

  calculation: {
    findMany: async () => {
      if (prisma) return prisma.calculation.findMany({ orderBy: { createdAt: 'desc' } }) as any;
      const data = readDB();
      return [...data.calculations].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    },
    findFirst: async ({ where }: { where: { id?: string; reference?: string; version?: number } }) => {
      if (prisma) return prisma.calculation.findFirst({ where: where as any }) as any;
      const data = readDB();
      if (where.id) return data.calculations.find(c => c.id === where.id) || null;
      if (where.reference) {
        if (where.version !== undefined) {
          return data.calculations.find(c => c.reference === where.reference && c.version === where.version) || null;
        }
        // return highest version if not specified
        const matches = data.calculations.filter(c => c.reference === where.reference);
        if (matches.length === 0) return null;
        return matches.sort((a, b) => b.version - a.version)[0];
      }
      return null;
    },
    create: async ({ data }: { data: any }) => {
      if (prisma) return prisma.calculation.create({ data }) as any;

      const dbData = readDB();
      let reference = data.reference;
      let version = data.version || 1;
      let parentReference = data.parentReference || null;

      // If version logic is needed but no reference is provided
      if (!reference) {
        // Generate new CAL identifier
        reference = generateReferenceId('CAL');
        version = 1;
      } else {
        // If reference is provided, calculate the next version automatically
        const existing = dbData.calculations.filter(c => c.reference === reference);
        if (existing.length > 0) {
          const maxVer = Math.max(...existing.map(c => c.version));
          version = maxVer + 1;
          parentReference = reference;
        }
      }

      const newCalc: Calculation = {
        id: uuid(),
        reference,
        status: data.status || 'draft',
        version,
        parentReference,
        userId: data.userId || null,

        productType: data.productType,
        sku: data.sku || null,
        hsCode: data.hsCode || null,
        productValue: Number(data.productValue || 0),
        currency: data.currency || 'GBP',
        exchangeRate: Number(data.exchangeRate || 1.0),

        dimensions: data.dimensions ? (typeof data.dimensions === 'string' ? data.dimensions : JSON.stringify(data.dimensions)) : null,
        roomVolume: data.roomVolume ? Number(data.roomVolume) : null,
        coolingCapacity: data.coolingCapacity ? Number(data.coolingCapacity) : null,
        panelQty: data.panelQty ? Number(data.panelQty) : null,
        suggestedCondenser: data.suggestedCondenser || null,
        suggestedEvaporator: data.suggestedEvaporator || null,

        countryCode: data.countryCode,
        incoterm: data.incoterm,
        shippingMode: data.shippingMode,
        freightCost: Number(data.freightCost || 0),
        insuranceCost: Number(data.insuranceCost || 0),
        portCharges: Number(data.portCharges || 0),
        clearanceCost: Number(data.clearanceCost || 0),
        otherCharges: Number(data.otherCharges || 0),
        transitTime: data.transitTime ? Number(data.transitTime) : null,

        dutyCost: Number(data.dutyCost || 0),
        vatCost: Number(data.vatCost || 0),
        totalLandedCost: Number(data.totalLandedCost || 0),

        customerName: data.customerName || null,
        customerCompany: data.customerCompany || null,
        customerEmail: data.customerEmail || null,
        customerPhone: data.customerPhone || null,
        address: data.address || null,
        websiteSessionId: data.websiteSessionId || null,
        sourceChannel: data.sourceChannel || 'Website',
        browserInfo: data.browserInfo || null,
        ipAddress: data.ipAddress || null,
        language: data.language || null,
        pdfUrl: data.pdfUrl || null,

        savingsSuggestions: data.savingsSuggestions || null,
        aiRecommendations: data.aiRecommendations || null,
        formulaSnapshot: data.formulaSnapshot || null,

        odooLeadId: data.odooLeadId || null,
        odooQuotationId: data.odooQuotationId || null,
        odooPartnerId: data.odooPartnerId || null,

        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      dbData.calculations.push(newCalc);
      writeDB(dbData);
      return newCalc;
    },
    update: async ({ where, data }: { where: { id: string }; data: Partial<Calculation> }) => {
      if (prisma) return prisma.calculation.update({ where, data: data as any }) as any;
      const dbData = readDB();
      const calc = dbData.calculations.find(c => c.id === where.id);
      if (calc) {
        Object.assign(calc, data);
        calc.updatedAt = new Date().toISOString();
        writeDB(dbData);
      }
      return calc || null;
    }
  }
};
