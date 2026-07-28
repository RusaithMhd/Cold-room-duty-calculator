const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
console.log("Client created successfully:", !!prisma);
