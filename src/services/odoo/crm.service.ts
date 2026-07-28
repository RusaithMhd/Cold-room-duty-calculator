import { db } from '@/lib/db';

export interface LeadInput {
  customerId: string;
  title: string;
  description: string;
  plannedRevenue: number;
}

export const crmService = {
  createLead: async (input: LeadInput): Promise<{ success: boolean; leadId: number }> => {
    // In production, maps to object.execute_kw -> 'crm.lead' -> 'create'
    const leadId = Math.floor(20000 + Math.random() * 80000);
    await db.auditLog.create({
      data: {
        action: 'CRM_LEAD_SYNC',
        details: `Synced CRM lead ID ${leadId} for customer ${input.customerId}. Expected revenue: £${input.plannedRevenue.toLocaleString()}`,
      }
    });
    return { success: true, leadId };
  }
};
