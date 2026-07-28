import { db, Product } from '@/lib/db';

export const productService = {
  syncProducts: async (): Promise<Product[]> => {
    // In production, this pulls from Odoo 18 using object.execute_kw -> 'product.template'
    const odooProducts = await db.product.findMany(); 
    return odooProducts;
  }
};
