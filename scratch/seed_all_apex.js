const fs = require('fs');
const path = require('path');

const masterRegistryPath = path.join(__dirname, '..', 'src', 'core', 'catalog', 'product-registry.ts');
const dbPath = path.join(__dirname, '..', 'src', 'lib', 'db.ts');
const devJsonPath = path.join(__dirname, '..', 'prisma', 'dev.json');

const masterContent = fs.readFileSync(masterRegistryPath, 'utf8');

// Extract all Apex products from MASTER_PRODUCT_CATALOG
const apexRegex = /{\s*sku:\s*'(COCU[RS][^']+)',\s*item:\s*'([^']+)',\s*category:\s*'([^']+)',\s*brand:\s*'([^']+)',\s*variant:\s*'([^']+)',\s*costPrice:\s*([\d.]+),\s*unitPrice:\s*([\d.]+),[\s\S]*?spec:\s*'([^']+)',[\s\S]*?imageUrl:\s*'([^']+)'\s*}/g;

const apexProducts = [];
let match;

while ((match = apexRegex.exec(masterContent)) !== null) {
  const [_, sku, item, category, brand, variant, costPrice, unitPrice, spec, imageUrl] = match;
  apexProducts.push({
    id: `prod-apex-${sku.toLowerCase().replace(/[^a-z0-9]/g, '-')}`,
    odooId: null,
    name: item,
    category: 'Condensing Units',
    sku: sku,
    price: parseFloat(unitPrice),
    currency: 'GBP',
    imageUrl: imageUrl,
    hsCode: '8415.90.00',
    stockQty: 10,
    createdAt: new Date().toISOString()
  });
}

console.log(`Extracted ${apexProducts.length} Apex products from MASTER_PRODUCT_CATALOG.`);

// Read dev.json
let devJson = JSON.parse(fs.readFileSync(devJsonPath, 'utf8'));

// Filter out old Apex entries and add all extracted Apex products
const nonApexDevProducts = devJson.products.filter(p => !p.sku.startsWith('COCUR') && !p.sku.startsWith('COCUS'));
devJson.products = [...nonApexDevProducts, ...apexProducts];

fs.writeFileSync(devJsonPath, JSON.stringify(devJson, null, 2), 'utf8');
console.log(`Updated prisma/dev.json with all ${apexProducts.length} Apex products.`);

// Update DEFAULT_PRODUCTS in src/lib/db.ts
let dbContent = fs.readFileSync(dbPath, 'utf8');

const defaultProdStart = dbContent.indexOf('const DEFAULT_PRODUCTS: Product[] = [');
const defaultProdEnd = dbContent.indexOf('];', defaultProdStart);

if (defaultProdStart !== -1 && defaultProdEnd !== -1) {
  const existingCode = dbContent.substring(defaultProdStart, defaultProdEnd);
  // Remove existing prod-apex entries
  const cleanExisting = existingCode.split('\n').filter(line => !line.includes('prod-apex-') && !line.includes('COCUR') && !line.includes('COCUS')).join('\n');
  
  const apexJsString = apexProducts.map(p => 
    `  { id: '${p.id}', odooId: null, name: '${p.name.replace(/'/g, "\\'")}', category: '${p.category}', sku: '${p.sku}', price: ${p.price}, currency: 'GBP', imageUrl: '${p.imageUrl}', hsCode: '8415.90.00', stockQty: 10, createdAt: new Date().toISOString() },`
  ).join('\n');

  const newCode = cleanExisting + '\n' + apexJsString + '\n';
  dbContent = dbContent.substring(0, defaultProdStart) + newCode + dbContent.substring(defaultProdEnd);
  fs.writeFileSync(dbPath, dbContent, 'utf8');
  console.log('Successfully updated src/lib/db.ts with all Apex products.');
}
