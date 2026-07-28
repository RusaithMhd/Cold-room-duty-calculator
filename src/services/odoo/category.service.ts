import { db, Category } from '@/lib/db';

export const categoryService = {
  syncCategories: async (): Promise<Category[]> => {
    // Pulls from Odoo 18 product.public.category
    return await db.category.findMany();
  }
};
