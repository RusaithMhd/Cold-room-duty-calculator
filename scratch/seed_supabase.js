const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

// Ensure DATABASE_URL is available
let dbUrl = process.env.DATABASE_URL;
if (!dbUrl) {
  const envPath = path.resolve(__dirname, '../.env.local');
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf-8');
    const match = envContent.match(/DATABASE_URL=["']?([^"'\r\n]+)["']?/);
    if (match) dbUrl = match[1];
  }
}

const prisma = new PrismaClient({
  datasourceUrl: dbUrl
});

async function main() {
  console.log('Seeding Supabase PostgreSQL database...');

  // 1. Seed Admin User
  const adminUser = await prisma.user.upsert({
    where: { email: 'social@coldco.com' },
    update: {
      password: 'ColdCo@7253',
      name: 'ColdCo Admin',
      role: 'admin'
    },
    create: {
      id: 'u1',
      email: 'social@coldco.com',
      password: 'ColdCo@7253',
      name: 'ColdCo Admin',
      role: 'admin'
    }
  });
  console.log('✔ Admin user synced:', adminUser.email);

  // 2. Seed Default Trade Countries
  const countries = [
    { code: 'CN', name: 'China', flag: '🇨🇳', hasTradeAgreement: false, defaultDutyRate: 2.2, defaultVatRate: 20.0 },
    { code: 'IT', name: 'Italy', flag: '🇮🇹', hasTradeAgreement: true, defaultDutyRate: 0.0, defaultVatRate: 20.0 },
    { code: 'DE', name: 'Germany', flag: '🇩🇪', hasTradeAgreement: true, defaultDutyRate: 0.0, defaultVatRate: 20.0 },
    { code: 'ES', name: 'Spain', flag: '🇪🇸', hasTradeAgreement: true, defaultDutyRate: 0.0, defaultVatRate: 20.0 },
    { code: 'TR', name: 'Turkey', flag: '🇹🇷', hasTradeAgreement: true, defaultDutyRate: 0.0, defaultVatRate: 20.0 },
    { code: 'GB', name: 'United Kingdom', flag: '🇬🇧', hasTradeAgreement: true, defaultDutyRate: 0.0, defaultVatRate: 20.0 }
  ];

  for (const c of countries) {
    await prisma.country.upsert({
      where: { code: c.code },
      update: c,
      create: c
    });
  }
  console.log(`✔ ${countries.length} trade countries synced.`);

  // 3. Seed Default Categories
  const categories = [
    { code: 'PANELS', name: 'Panels', sortOrder: 1 },
    { code: 'DOORS', name: 'Doors', sortOrder: 2 },
    { code: 'CONDENSING_UNITS', name: 'Condensing Units', sortOrder: 3 },
    { code: 'EVAPORATORS', name: 'Evaporators', sortOrder: 4 },
    { code: 'CONTROLLERS', name: 'Controllers', sortOrder: 5 },
    { code: 'ELECTRICAL', name: 'Electrical', sortOrder: 6 },
    { code: 'PIPING', name: 'Piping', sortOrder: 7 },
    { code: 'ACCESSORIES', name: 'Accessories', sortOrder: 8 }
  ];

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { code: cat.code },
      update: cat,
      create: cat
    });
  }
  console.log(`✔ ${categories.length} product categories synced.`);

  console.log('🎉 Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
