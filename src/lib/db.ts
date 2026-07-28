import fs from 'fs';
import path from 'path';

const DB_FILE = path.join(process.cwd(), 'prisma', 'dev.json');

// Interface structures for Odoo 18 mapping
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

export interface CommodityCode {
  id: string;
  code: string;
  description: string;
  defaultDutyRate: number;
}

export interface DutyRate {
  id: string;
  countryCode: string;
  commodityCode: string;
  rate: number;
}

export interface VatRate {
  id: string;
  code: string;
  rate: number;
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
  status: string; // "draft" | "synced" | "failed"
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
  entityType: string; // "products" | "categories" | "currencies", etc.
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
  type: string; // "crm_lead" | "sale_order" | "customer"
  payload: string; // JSON stringified payload
  status: string; // "pending" | "processing" | "completed" | "failed"
  retries: number;
  errorDetails: string | null;
  createdAt: string;
}

interface DatabaseSchema {
  users: User[];
  products: Product[];
  categories: Category[];
  countries: Country[];
  commodityCodes: CommodityCode[];
  dutyRates: DutyRate[];
  vatRates: VatRate[];
  currencies: Currency[];
  customers: Customer[];
  quotes: Quote[];
  quoteItems: QuoteItem[];
  syncLogs: SyncLog[];
  auditLogs: AuditLog[];
  queueJobs: QueueJob[];
  calculations: Calculation[];
}

export interface Calculation {
  id: string;
  productType: string;
  dimensions: string | null;
  countryCode: string;
  incoterm: string;
  shippingMode: string;
  productValue: number;
  currency: string;
  freightCost: number;
  insuranceCost: number;
  dutyCost: number;
  vatCost: number;
  otherCharges: number;
  totalLandedCost: number;
  createdAt: string;
}

const DEFAULT_COUNTRIES: Country[] = [
  { id: 'c1', code: 'GB', name: 'United Kingdom', flag: '🇬🇧', hasTradeAgreement: true, defaultDutyRate: 0.0, defaultVatRate: 20.0 },
  { id: 'c2', code: 'IT', name: 'Italy', flag: '🇮🇹', hasTradeAgreement: true, defaultDutyRate: 2.5, defaultVatRate: 20.0 },
  { id: 'c3', code: 'DE', name: 'Germany', flag: '🇩🇪', hasTradeAgreement: true, defaultDutyRate: 2.5, defaultVatRate: 20.0 },
  { id: 'c4', code: 'CN', name: 'China', flag: '🇨🇳', hasTradeAgreement: false, defaultDutyRate: 6.0, defaultVatRate: 20.0 },
  { id: 'c5', code: 'US', name: 'United States', flag: '🇺🇸', hasTradeAgreement: false, defaultDutyRate: 4.5, defaultVatRate: 20.0 },
  { id: 'c6', code: 'IN', name: 'India', flag: '🇮🇳', hasTradeAgreement: false, defaultDutyRate: 7.5, defaultVatRate: 20.0 },
];

const DEFAULT_PRODUCTS: Product[] = [
  { id: 'p1', odooId: 101, name: 'Standard Cold Room Package (3m x 3m)', category: 'Cold Room', sku: 'CR-3X3-STD', price: 4200, currency: 'GBP', imageUrl: '/images/cold-room.jpg', hsCode: '8418.69.00', stockQty: 12, createdAt: new Date().toISOString() },
  { id: 'p2', odooId: 102, name: 'Premium Freezer Room Package (4m x 3m)', category: 'Freezer Room', sku: 'FR-4X3-PRM', price: 6500, currency: 'GBP', imageUrl: '/images/freezer-room.jpg', hsCode: '8418.50.00', stockQty: 8, createdAt: new Date().toISOString() },
  { id: 'p3', odooId: 103, name: 'Cold Room Polyurethane Panels (80mm)', category: 'Cold Room Panels', sku: 'PAN-PU80', price: 45, currency: 'GBP', imageUrl: '/images/panels.jpg', hsCode: '3921.13.10', stockQty: 450, createdAt: new Date().toISOString() },
  { id: 'p4', odooId: 104, name: 'Heavy Duty Sliding Door', category: 'Sliding Door', sku: 'DR-SL-HD', price: 950, currency: 'GBP', imageUrl: '/images/door.jpg', hsCode: '7308.30.00', stockQty: 15, createdAt: new Date().toISOString() },
  { id: 'p5', odooId: 105, name: 'Hinged Personnel Door', category: 'Hinged Door', sku: 'DR-HN-PD', price: 600, currency: 'GBP', imageUrl: '/images/door-hinge.jpg', hsCode: '7308.30.00', stockQty: 22, createdAt: new Date().toISOString() },
];

const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat1', odooId: 201, name: 'Cold Rooms', code: 'COLD_ROOMS' },
  { id: 'cat2', odooId: 202, name: 'Freezer Rooms', code: 'FREEZER_ROOMS' },
  { id: 'cat3', odooId: 203, name: 'Panels', code: 'PANELS' },
  { id: 'cat4', odooId: 204, name: 'Refrigeration Doors', code: 'DOORS' },
  { id: 'cat5', odooId: 205, name: 'Equipment Parts', code: 'EQUIPMENT' },
];

const DEFAULT_CURRENCIES: Currency[] = [
  { id: 'cur1', code: 'GBP', rate: 1.0 },
  { id: 'cur2', code: 'EUR', rate: 0.85 },
  { id: 'cur3', code: 'USD', rate: 0.78 },
  { id: 'cur4', code: 'CNY', rate: 0.11 },
];

function readDB(): DatabaseSchema {
  try {
    const dir = path.dirname(DB_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    if (!fs.existsSync(DB_FILE)) {
      const initial: DatabaseSchema = {
        users: [{ id: 'u1', email: 'admin@coldco.com', password: 'admin', name: 'ColdCo Admin', role: 'admin', createdAt: new Date().toISOString() }],
        products: DEFAULT_PRODUCTS,
        categories: DEFAULT_CATEGORIES,
        countries: DEFAULT_COUNTRIES,
        commodityCodes: [],
        dutyRates: [],
        vatRates: [],
        currencies: DEFAULT_CURRENCIES,
        customers: [],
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

    // Fill in keys if they do not exist
    if (!parsed.categories) parsed.categories = DEFAULT_CATEGORIES;
    if (!parsed.currencies) parsed.currencies = DEFAULT_CURRENCIES;
    if (!parsed.customers) parsed.customers = [];
    if (!parsed.quotes) parsed.quotes = [];
    if (!parsed.quoteItems) parsed.quoteItems = [];
    if (!parsed.syncLogs) parsed.syncLogs = [];
    if (!parsed.queueJobs) parsed.queueJobs = [];
    if (!parsed.commodityCodes) parsed.commodityCodes = [];
    if (!parsed.dutyRates) parsed.dutyRates = [];
    if (!parsed.vatRates) parsed.vatRates = [];
    if (!parsed.calculations) parsed.calculations = [];

    return parsed as DatabaseSchema;
  } catch (e) {
    console.error('Error reading database file:', e);
    return {
      users: [], products: [], categories: [], countries: [],
      commodityCodes: [], dutyRates: [], vatRates: [], currencies: [],
      customers: [], quotes: [], quoteItems: [], syncLogs: [], auditLogs: [], queueJobs: [], calculations: []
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

const uuid = () => Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

export const db = {
  user: {
    findUnique: async ({ where }: { where: { email: string } }) => {
      const data = readDB();
      return data.users.find(u => u.email === where.email) || null;
    },
    findMany: async () => {
      const data = readDB();
      return data.users;
    },
    create: async ({ data }: { data: any }) => {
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
      const dbData = readDB();
      dbData.users = dbData.users.filter(u => u.id !== where.id);
      writeDB(dbData);
      return { id: where.id };
    },
  },
  product: {
    findMany: async () => {
      const data = readDB();
      return data.products;
    },
    findFirst: async ({ where }: { where: { sku?: string; id?: string } }) => {
      const data = readDB();
      if (where.sku) return data.products.find(p => p.sku === where.sku) || null;
      if (where.id) return data.products.find(p => p.id === where.id) || null;
      return null;
    },
    create: async ({ data }: { data: any }) => {
      const dbData = readDB();
      const newProduct: Product = {
        id: uuid(),
        odooId: data.odooId || null,
        name: data.name,
        category: data.category,
        sku: data.sku,
        price: data.price,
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
      const dbData = readDB();
      const product = dbData.products.find(p => p.id === where.id);
      if (product) {
        Object.assign(product, data);
        writeDB(dbData);
      }
      return product || null;
    },
    delete: async ({ where }: { where: { id: string } }) => {
      const dbData = readDB();
      dbData.products = dbData.products.filter(p => p.id !== where.id);
      writeDB(dbData);
      return { id: where.id };
    },
  },
  category: {
    findMany: async () => {
      const data = readDB();
      return data.categories;
    },
    create: async ({ data }: { data: any }) => {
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
      const dbData = readDB();
      const cat = dbData.categories.find((c: Category) => c.id === where.id);
      if (cat) {
        Object.assign(cat, data);
        writeDB(dbData);
      }
      return cat || null;
    },
    delete: async ({ where }: { where: { id: string } }) => {
      const dbData = readDB();
      dbData.categories = dbData.categories.filter((c: Category) => c.id !== where.id);
      writeDB(dbData);
      return { id: where.id };
    },
  },
  country: {
    findMany: async () => {
      const data = readDB();
      return data.countries;
    },
    findUnique: async ({ where }: { where: { code: string } }) => {
      const data = readDB();
      return data.countries.find(c => c.code.toUpperCase() === where.code.toUpperCase()) || null;
    },
    create: async ({ data }: { data: any }) => {
      const dbData = readDB();
      const newCountry: Country = {
        id: uuid(),
        code: data.code,
        name: data.name,
        flag: data.flag || null,
        hasTradeAgreement: data.hasTradeAgreement || false,
        defaultDutyRate: data.defaultDutyRate || 0.0,
        defaultVatRate: data.defaultVatRate || 20.0,
      };
      dbData.countries.push(newCountry);
      writeDB(dbData);
      return newCountry;
    },
    update: async ({ where, data }: { where: { id: string }; data: Partial<Country> }) => {
      const dbData = readDB();
      const country = dbData.countries.find(c => c.id === where.id);
      if (country) {
        Object.assign(country, data);
        writeDB(dbData);
      }
      return country || null;
    },
    delete: async ({ where }: { where: { id: string } }) => {
      const dbData = readDB();
      dbData.countries = dbData.countries.filter(c => c.id !== where.id);
      writeDB(dbData);
      return { id: where.id };
    },
  },
  currency: {
    findMany: async () => {
      const data = readDB();
      return data.currencies;
    },
    update: async ({ where, data }: { where: { code: string }; data: { rate: number } }) => {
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
    findFirst: async ({ where }: { where: { email: string } }) => {
      const data = readDB();
      return data.customers.find(c => c.email === where.email) || null;
    },
    create: async ({ data }: { data: any }) => {
      const dbData = readDB();
      const newCustomer: Customer = {
        id: uuid(),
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
  },
  quote: {
    create: async ({ data }: { data: any }) => {
      const dbData = readDB();
      const newQuote: Quote = {
        id: uuid(),
        customerId: data.customerId,
        odooId: data.odooId || null,
        status: data.status || 'draft',
        totalCost: data.totalCost,
        createdAt: new Date().toISOString(),
      };
      dbData.quotes.push(newQuote);
      writeDB(dbData);
      return newQuote;
    },
  },
  quoteItem: {
    create: async ({ data }: { data: any }) => {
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
      const data = readDB();
      return data.syncLogs;
    },
    create: async ({ data }: { data: any }) => {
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
      const data = readDB();
      return [...data.auditLogs].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    },
    create: async ({ data }: { data: any }) => {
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
      const data = readDB();
      return data.queueJobs;
    },
    create: async ({ data }: { data: any }) => {
      const dbData = readDB();
      const newJob: QueueJob = {
        id: uuid(),
        type: data.type,
        payload: data.payload,
        status: data.status || 'pending',
        retries: 0,
        errorDetails: null,
        createdAt: new Date().toISOString(),
      };
      dbData.queueJobs.push(newJob);
      writeDB(dbData);
      return newJob;
    },
    update: async ({ where, data }: { where: { id: string }; data: Partial<QueueJob> }) => {
      const dbData = readDB();
      const job = dbData.queueJobs.find(j => j.id === where.id);
      if (job) {
        Object.assign(job, data);
        writeDB(dbData);
      }
      return job || null;
    },
  },
  calculation: {
    findMany: async () => {
      const data = readDB();
      return data.calculations;
    },
    create: async ({ data }: { data: any }) => {
      const dbData = readDB();
      const nextNum = dbData.calculations.length + 1;
      const calcId = `CALC-${String(nextNum).padStart(4, '0')}`;
      const newCalc: Calculation = {
        id: calcId,
        productType: data.productType,
        dimensions: data.dimensions || null,
        countryCode: data.countryCode,
        incoterm: data.incoterm,
        shippingMode: data.shippingMode,
        productValue: data.productValue || 0,
        currency: data.currency || 'GBP',
        freightCost: data.freightCost || 0,
        insuranceCost: data.insuranceCost || 0,
        dutyCost: data.dutyCost || 0,
        vatCost: data.vatCost || 0,
        otherCharges: data.otherCharges || 0,
        totalLandedCost: data.totalLandedCost || 0,
        createdAt: new Date().toISOString(),
      };
      dbData.calculations.push(newCalc);
      writeDB(dbData);
      return newCalc;
    },
  },
};
