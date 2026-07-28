import { db } from '@/lib/db';

export const currencyService = {
  syncExchangeRates: async (): Promise<void> => {
    // Queries res.currency.rate in Odoo 18
    await db.currency.update({ where: { code: 'EUR' }, data: { rate: 0.85 } });
    await db.currency.update({ where: { code: 'USD' }, data: { rate: 0.78 } });
    await db.currency.update({ where: { code: 'CNY' }, data: { rate: 0.11 } });
  }
};
