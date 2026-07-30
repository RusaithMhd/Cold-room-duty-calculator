import { db } from './db';
import { pdfService } from '@/services/odoo/pdf.service';

export interface OdooConfig {
  url: string;
  dbName: string;
  username: string;
  apiKey: string;
  demoMode: boolean;
}

export interface SyncLeadPayload {
  customerId: string;
  quoteRef: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  message: string;
  productType: string;
  totalCost: number;
  calculationId?: string;
  quoteId?: string;
}

export const odooService = {
  // Retrieve config from environment variables
  getConfig: async (): Promise<OdooConfig> => {
    return {
      url: process.env.ODOO_URL || 'https://coldco-uk.odoo.com',
      dbName: process.env.ODOO_DATABASE || 'coldco_prod',
      username: process.env.ODOO_USERNAME || 'sales@coldco.com',
      apiKey: process.env.ODOO_PASSWORD || 'secret-apiKey-12345',
      demoMode: process.env.ODOO_PASSWORD === 'secret-apiKey-12345' || !process.env.ODOO_URL,
    };
  },

  // Helper to execute JSON-RPC calls to Odoo
  callOdoo: async (config: OdooConfig, service: 'common' | 'object', method: string, args: any[]): Promise<any> => {
    const endpoint = `${config.url}/jsonrpc`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        method: 'call',
        params: {
          service,
          method,
          args,
        },
        id: Math.floor(Math.random() * 1000)
      })
    });
    
    const data = await response.json();
    if (data.error) {
      throw new Error(`Odoo API Error: ${data.error.data?.message || data.error.message}`);
    }
    return data.result;
  },

  // Synchronize Lead and Quotation flow
  syncLeadAndQuotation: async (payload: SyncLeadPayload): Promise<{ success: boolean; partnerId?: number; leadId?: number; orderId?: number; error?: string }> => {
    const config = await odooService.getConfig();

    // Audit log initialization
    await db.auditLog.create({
      data: {
        action: 'ODOO_SYNC_START',
        details: `Syncing quote request ${payload.quoteRef} for ${payload.name} (${payload.email}) to Odoo.`,
      }
    });

    // Offline / Demo fallback simulator
    if (config.demoMode) {
      console.log('Odoo in Demo Mode. Simulating Odoo Standard SaaS v19 responses...');
      const mockPartnerId = Math.floor(1000 + Math.random() * 9000);
      const mockLeadId = Math.floor(20000 + Math.random() * 80000);
      const mockOrderId = Math.floor(50000 + Math.random() * 50000);

      // Fetch calculation to check details
      const calc = await db.calculation.findFirst({ where: { reference: payload.quoteRef } });
      if (calc) {
        await db.calculation.update({
          where: { id: calc.id },
          data: {
            odooPartnerId: mockPartnerId,
            odooLeadId: mockLeadId,
            odooQuotationId: mockOrderId,
            status: 'quotation_created'
          }
        });
      }

      return {
        success: true,
        partnerId: mockPartnerId,
        leadId: mockLeadId,
        orderId: mockOrderId
      };
    }

    try {
      // 1. Authenticate with Odoo
      console.log('Authenticating with Odoo SaaS v19...');
      const uid = await odooService.callOdoo(config, 'common', 'authenticate', [
        config.dbName,
        config.username,
        config.apiKey,
        {}
      ]);

      if (!uid) {
        throw new Error('Invalid Odoo credentials. Auth failed.');
      }

      // 2. Find or Create Customer Contact (res.partner)
      console.log('Searching res.partner by email:', payload.email);
      const partnerIds = await odooService.callOdoo(config, 'object', 'execute_kw', [
        config.dbName,
        uid,
        config.apiKey,
        'res.partner',
        'search',
        [[['email', '=', payload.email]]]
      ]);

      let partnerId = partnerIds[0];
      if (!partnerId) {
        console.log('Creating res.partner in Odoo...');
        partnerId = await odooService.callOdoo(config, 'object', 'execute_kw', [
          config.dbName,
          uid,
          config.apiKey,
          'res.partner',
          'create',
          [{
            name: payload.name,
            email: payload.email,
            phone: payload.phone,
            company_name: payload.company,
            // Studio fields mapping
            x_studio_calculation_reference: payload.quoteRef
          }]
        ]);
      } else {
        console.log('Found existing partner, updating ref...');
        await odooService.callOdoo(config, 'object', 'execute_kw', [
          config.dbName,
          uid,
          config.apiKey,
          'res.partner',
          'write',
          [[partnerId], {
            x_studio_calculation_reference: payload.quoteRef
          }]
        ]);
      }

      // 3. Fetch calculation record to map specs
      const calc = await db.calculation.findFirst({ where: { reference: payload.quoteRef } });
      if (!calc) {
        throw new Error(`Calculation record not found for ref ${payload.quoteRef}`);
      }
      
      let dims: any = {};
      try {
        if (calc.dimensions) {
          dims = JSON.parse(calc.dimensions);
        }
      } catch (e) {}

      // 4. Create CRM Lead (crm.lead) with Custom Studio Fields
      console.log('Creating CRM Lead in Odoo...');
      const leadId = await odooService.callOdoo(config, 'object', 'execute_kw', [
        config.dbName,
        uid,
        config.apiKey,
        'crm.lead',
        'create',
        [{
          name: `[${payload.quoteRef}] Cold Room Estimate - ${payload.name}`,
          partner_id: partnerId,
          email_from: payload.email,
          phone: payload.phone,
          contact_name: payload.name,
          planned_revenue: calc.totalLandedCost,
          description: payload.message || `Landed cost calculated: £${calc.totalLandedCost.toFixed(2)}`,
          
          // Odoo Studio Custom Fields
          x_studio_calculation_reference: calc.reference,
          x_studio_calculation_version: calc.version,
          x_studio_room_type: calc.productType,
          x_studio_room_volume: calc.roomVolume || 0,
          x_studio_country_of_origin: calc.countryCode,
          x_studio_commodity_code: calc.hsCode || '',
          x_studio_estimated_duty: calc.dutyCost,
          x_studio_estimated_vat: calc.vatCost,
          x_studio_estimated_landed_cost: calc.totalLandedCost,
          x_studio_calculation_date: new Date(calc.createdAt).toISOString().split('T')[0],
          x_studio_website_source: 'True',
          x_studio_external_calculation_url: `${config.url.replace('.odoo.com', '')}/admin?ref=${calc.reference}`
        }]
      ]);

      // 5. Generate and attach the calculation PDF report to CRM Lead
      console.log('Generating calculation PDF report...');
      const pdfBuffer = await pdfService.generateCalculationPdf(calc);
      const base64Pdf = pdfBuffer.toString('base64');
      
      console.log('Attaching PDF report to crm.lead...');
      await odooService.callOdoo(config, 'object', 'execute_kw', [
        config.dbName,
        uid,
        config.apiKey,
        'ir.attachment',
        'create',
        [{
          name: `Landed_Cost_Estimate_${calc.reference}.pdf`,
          type: 'binary',
          datas: base64Pdf,
          res_model: 'crm.lead',
          res_id: leadId
        }]
      ]);

      // 6. Create Draft Sale Order Quotation (sale.order) with custom Studio Fields
      console.log('Creating Sale Order Quotation...');
      const orderId = await odooService.callOdoo(config, 'object', 'execute_kw', [
        config.dbName,
        uid,
        config.apiKey,
        'sale.order',
        'create',
        [{
          partner_id: partnerId,
          note: `Landed cost reference: ${calc.reference} (version ${calc.version})\nIncoterm: ${calc.incoterm}\nTransport: ${calc.shippingMode}`,
          x_studio_calculation_reference: calc.reference,
          x_studio_estimated_landed_cost: calc.totalLandedCost
        }]
      ]);

      // 7. Find standard/custom product in Odoo by SKU
      console.log('Searching product.product by SKU:', calc.sku || 'CR-3X3-STD');
      const productIds = await odooService.callOdoo(config, 'object', 'execute_kw', [
        config.dbName,
        uid,
        config.apiKey,
        'product.product',
        'search',
        [[['default_code', '=', calc.sku || 'CR-3X3-STD']]]
      ]);
      const productId = productIds[0];

      if (productId) {
        console.log('Creating sale.order.line for matching SKU product...');
        await odooService.callOdoo(config, 'object', 'execute_kw', [
          config.dbName,
          uid,
          config.apiKey,
          'sale.order.line',
          'create',
          [{
            order_id: orderId,
            product_id: productId,
            product_uom_qty: 1,
            price_unit: calc.totalLandedCost, // Final landed cost unit price
            name: `Landed Cost Estimate [${calc.reference}]: ${calc.productType} (${calc.countryCode} to UK via ${calc.shippingMode})`
          }]
        ]);
      } else {
        console.log('No matching product SKU. Creating fallback textual sale.order.line...');
        // Standard Odoo needs a product_id. Let's find any service or generic item, or search product.product for 'Service'
        const genericIds = await odooService.callOdoo(config, 'object', 'execute_kw', [
          config.dbName,
          uid,
          config.apiKey,
          'product.product',
          'search',
          [[['type', '=', 'service']]],
          { limit: 1 }
        ]);
        const genericProductId = genericIds[0];

        if (genericProductId) {
          await odooService.callOdoo(config, 'object', 'execute_kw', [
            config.dbName,
            uid,
            config.apiKey,
            'sale.order.line',
            'create',
            [{
              order_id: orderId,
              product_id: genericProductId,
              product_uom_qty: 1,
              price_unit: calc.totalLandedCost,
              name: `Landed Cost Estimate [${calc.reference}]: ${calc.productType} (${calc.countryCode} to UK via ${calc.shippingMode})`
            }]
          ]);
        }
      }

      // 8. Attach PDF report to sale.order
      console.log('Attaching PDF report to sale.order...');
      await odooService.callOdoo(config, 'object', 'execute_kw', [
        config.dbName,
        uid,
        config.apiKey,
        'ir.attachment',
        'create',
        [{
          name: `Landed_Cost_Estimate_${calc.reference}.pdf`,
          type: 'binary',
          datas: base64Pdf,
          res_model: 'sale.order',
          res_id: orderId
        }]
      ]);

      // 9. Update local database calculation record with Odoo relationships
      await db.calculation.update({
        where: { id: calc.id },
        data: {
          odooPartnerId: partnerId,
          odooLeadId: leadId,
          odooQuotationId: orderId,
          status: 'quotation_created'
        }
      });

      return {
        success: true,
        partnerId,
        leadId,
        orderId
      };
    } catch (err: any) {
      console.error('Odoo Standard Sync integration failed:', err);
      return {
        success: false,
        error: err.message || err.toString()
      };
    }
  }
};
