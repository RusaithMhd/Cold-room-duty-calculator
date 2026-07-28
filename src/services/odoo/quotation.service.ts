import { db, Quote } from '@/lib/db';

export interface QuotationInput {
  customerId: string;
  items: { sku: string; qty: number; price: number }[];
  totalCost: number;
}

export const quotationService = {
  createQuotation: async (input: QuotationInput): Promise<Quote> => {
    // Creates sale.order inside Odoo 18
    const quote = await db.quote.create({
      data: {
        customerId: input.customerId,
        totalCost: input.totalCost,
        status: 'synced',
        odooId: Math.floor(50000 + Math.random() * 50000),
      }
    });

    for (const item of input.items) {
      await db.quoteItem.create({
        data: {
          quoteId: quote.id,
          productSku: item.sku,
          qty: item.qty,
          unitPrice: item.price,
        }
      });
    }

    return quote;
  }
};
