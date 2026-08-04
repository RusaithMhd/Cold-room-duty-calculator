const fs = require('fs');
const path = require('path');

const files = [
  path.join(__dirname, '..', 'src', 'core', 'catalog', 'product-registry.ts'),
  path.join(__dirname, '..', 'src', 'lib', 'db.ts'),
  path.join(__dirname, '..', 'prisma', 'dev.json'),
  path.join(__dirname, '..', 'src', 'app', 'page.tsx'),
  path.join(__dirname, '..', 'src', 'app', 'catalog', 'page.tsx'),
  path.join(__dirname, '..', 'src', 'app', 'admin', 'page.tsx')
];

files.forEach(filePath => {
  if (!fs.existsSync(filePath)) return;
  let content = fs.readFileSync(filePath, 'utf8');

  // Replace any Apex product entry imageUrl with /Apex-Condensing-unit.png
  // Pattern 1: object literal JS/TS
  content = content.replace(/(sku:\s*['"]COCU[RS][^'"]+['"][\s\S]*?imageUrl:\s*['"])[^'"]+(['"])/g, '$1/Apex-Condensing-unit.png$2');

  // Pattern 2: JSON
  content = content.replace(/("sku":\s*"COCU[RS][^"]+"[\s\S]*?"imageUrl":\s*")[^"]+(")/g, '$1/Apex-Condensing-unit.png$2');

  fs.writeFileSync(filePath, content, 'utf8');
  console.log('Successfully updated Apex image URLs in:', path.basename(filePath));
});
