import { db } from '@/lib/db';

export const salesService = {
  getOrderDetails: async (orderId: number) => {
    // Queries sale.order and sale.order.line
    console.log(`Getting order details for Odoo Order: ${orderId}`);
    return { id: orderId, name: `SO-${orderId}`, state: 'sale' };
  }
};
