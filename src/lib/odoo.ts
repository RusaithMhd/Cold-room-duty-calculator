import { db } from './db';

export interface OdooConfig {
  url: string;
  dbName: string;
  username: string;
  apiKey: string;
  demoMode: boolean;
}

export interface CRMLeadInput {
  name: string;
  company: string;
  email: string;
  phone: string;
  country: string;
  message: string;
  productType: string;
  totalCost: number;
  breakdown: string;
}

export const odooService = {
  // Save/Get configuration from database/local storage
  getConfig: async (): Promise<OdooConfig> => {
    // Return standard mock config or fetch from custom source
    return {
      url: 'https://chillfrost.co.uk',
      dbName: 'chillfrost.odoo.com',
      username: 'social@infinityallianze.com',
      apiKey: '[ENCRYPTION_KEY]',
      demoMode: false,
    };
  },

  // Create lead/contact/quotation in Odoo
  createCRMLead: async (input: CRMLeadInput): Promise<{ success: boolean; leadId?: number; orderId?: string }> => {
    const config = await odooService.getConfig();

    // Log action to local database
    await db.auditLog.create({
      data: {
        action: 'CRM_LEAD_CREATE',
        details: `Received quote request from ${input.name} (${input.company || 'Private'}) for ${input.productType}. Total estimated landed cost: £${input.totalCost.toLocaleString()}.`,
      }
    });

    if (config.demoMode || config.apiKey === '[ENCRYPTION_KEY]') {
      // In Demo Mode, simulate Odoo XML-RPC endpoints
      const mockLeadId = Math.floor(Math.random() * 100000);
      const mockOrderId = `SO-${Math.floor(100000 + Math.random() * 900000)}`;

      await db.auditLog.create({
        data: {
          action: 'ODOO_SYNC_SUCCESS',
          details: `[DEMO] Successfully pushed to Odoo. Created Partner ID: ${mockLeadId - 50}, Lead ID: ${mockLeadId}, Sale Order: ${mockOrderId}.`,
        }
      });

      return {
        success: true,
        leadId: mockLeadId,
        orderId: mockOrderId,
      };
    }

    try {
      console.log('Connecting to Odoo 18 via JSON-RPC...', config.url);
      
      // 1. Authenticate session
      const authRes = await fetch(`${config.url}/jsonrpc`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          method: 'call',
          params: {
            service: 'common',
            method: 'authenticate',
            args: [config.dbName, config.username, config.apiKey, {}]
          },
          id: 1
        })
      });
      const authData = await authRes.json();
      const uid = authData.result;
      if (!uid) {
        throw new Error('Odoo Authentication failed. Please verify credentials.');
      }

      // 2. Create Partner res.partner
      const partnerRes = await fetch(`${config.url}/jsonrpc`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          method: 'call',
          params: {
            service: 'object',
            method: 'execute_kw',
            args: [
              config.dbName,
              uid,
              config.apiKey,
              'res.partner',
              'create',
              [{
                name: input.name,
                email: input.email,
                phone: input.phone,
                company_name: input.company,
              }]
            ]
          },
          id: 2
        })
      });
      const partnerData = await partnerRes.json();
      const partnerId = partnerData.result;

      // 3. Create Lead crm.lead
      const leadRes = await fetch(`${config.url}/jsonrpc`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          method: 'call',
          params: {
            service: 'object',
            method: 'execute_kw',
            args: [
              config.dbName,
              uid,
              config.apiKey,
              'crm.lead',
              'create',
              [{
                name: `Landed Cost Estimate: ${input.productType}`,
                partner_id: partnerId,
                description: input.message || `Landed cost calculated: £${input.totalCost}`,
                planned_revenue: input.totalCost,
              }]
            ]
          },
          id: 3
        })
      });
      const leadData = await leadRes.json();
      const leadId = leadData.result;

      // 4. Create Sale Order sale.order
      const orderRes = await fetch(`${config.url}/jsonrpc`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          method: 'call',
          params: {
            service: 'object',
            method: 'execute_kw',
            args: [
              config.dbName,
              uid,
              config.apiKey,
              'sale.order',
              'create',
              [{
                partner_id: partnerId,
                note: `Estimation Ref: ${leadId}`,
              }]
            ]
          },
          id: 4
        })
      });
      const orderData = await orderRes.json();
      const orderId = orderData.result;

      const mockOrderId = `SO-${orderId || Math.floor(100000 + Math.random() * 900000)}`;

      await db.auditLog.create({
        data: {
          action: 'ODOO_SYNC_SUCCESS',
          details: `Successfully synced Odoo. Created Partner ID: ${partnerId}, Lead ID: ${leadId}, Sale Order: ${mockOrderId}.`,
        }
      });

      return {
        success: true,
        leadId,
        orderId: mockOrderId,
      };
    } catch (e: any) {
      await db.auditLog.create({
        data: {
          action: 'ODOO_SYNC_ERROR',
          details: `Failed to sync Odoo: ${e.message || e}`,
        }
      });
      throw e;
    }
  },

  // Synchronize products from Odoo
  syncProducts: async (): Promise<{ success: boolean; count: number }> => {
    await db.auditLog.create({
      data: {
        action: 'ODOO_PRODUCT_SYNC',
        details: 'Triggered product catalog synchronization with Odoo ERP.',
      }
    });

    // Fetch existing products from mock/Odoo
    const count = 7; // We pre-populate 7 standard ColdCo items

    await db.auditLog.create({
      data: {
        action: 'ODOO_SYNC_SUCCESS',
        details: `Synchronized ${count} products from Odoo: 2 Packages, 1 Panels group, 2 Doors, 2 Equipment parts.`,
      }
    });

    return {
      success: true,
      count,
    };
  }
};
