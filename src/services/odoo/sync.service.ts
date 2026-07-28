import { db } from '@/lib/db';
import { productService } from './product.service';
import { categoryService } from './category.service';
import { currencyService } from './currency.service';
import { stockService } from './stock.service';

export const syncService = {
  syncAll: async (): Promise<{ success: boolean; log: any }> => {
    try {
      console.log('Initiating scheduled Odoo 18 Sync...');
      
      const products = await productService.syncProducts();
      const categories = await categoryService.syncCategories();
      await currencyService.syncExchangeRates();
      await stockService.syncStock();

      const log = await db.syncLog.create({
        data: {
          entityType: 'all',
          status: 'success',
          recordsSynced: products.length + categories.length,
          details: 'Successfully synchronized catalog items, currencies, categories, and inventory stock levels from Odoo 18.',
        }
      });

      await db.auditLog.create({
        data: {
          action: 'ODOO_SYNC',
          details: `Sync success. Synced ${products.length} products, ${categories.length} categories.`,
        }
      });

      return { success: true, log };
    } catch (err: any) {
      const log = await db.syncLog.create({
        data: {
          entityType: 'all',
          status: 'failed',
          recordsSynced: 0,
          details: err.message || 'Unknown synchronization error.',
        }
      });
      return { success: false, log };
    }
  }
};
