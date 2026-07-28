import { db } from '@/lib/db';

export const stockService = {
  syncStock: async (): Promise<void> => {
    // Queries stock.quant inside Odoo
    const products = await db.product.findMany();
    for (const p of products) {
      // Simulate random fluctuations from Odoo inventory
      const change = Math.floor(Math.random() * 5) - 2;
      p.stockQty = Math.max(0, p.stockQty + change);
    }
  }
};
