const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '../prisma/dev.json');
const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));

data.users = [
  {
    id: 'u1',
    email: 'social@coldco.com',
    password: 'ColdCo@7253',
    name: 'ColdCo Admin',
    role: 'admin',
    createdAt: new Date().toISOString()
  }
];

fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
console.log('dev.json users array updated successfully!');
