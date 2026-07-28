import { db, Customer } from '@/lib/db';

export const customerService = {
  getOrCreateCustomer: async (name: string, email: string, phone?: string, company?: string): Promise<Customer> => {
    let customer = await db.customer.findFirst({ where: { email } });
    if (!customer) {
      customer = await db.customer.create({
        data: {
          name,
          email,
          phone: phone || null,
          company: company || null,
          odooId: Math.floor(1000 + Math.random() * 9000),
        }
      });
    }
    return customer;
  }
};
