import { db } from './db';
import { odooService } from './odoo';

const MAX_RETRIES = 5;

export const queueProcessor = {
  // Add a new job to the sync queue
  enqueue: async (type: string, payload: any): Promise<any> => {
    const job = await db.queueJob.create({
      data: {
        type,
        payload: JSON.stringify(payload),
        status: 'pending',
      }
    });

    // Run processing asynchronously without waiting for it to complete
    queueProcessor.triggerProcessing().catch(err => {
      console.error('Trigger queue processing failed:', err);
    });

    return job;
  },

  // Trigger processing asynchronously
  triggerProcessing: async (): Promise<void> => {
    // In serverless environments, this can be triggered by calling an API endpoint
    // Or running an in-memory execution. We execute it after a short delay.
    setTimeout(async () => {
      try {
        await queueProcessor.processQueue();
      } catch (err) {
        console.error('Background queue process failed:', err);
      }
    }, 1000);
  },

  // Process all pending jobs in the queue
  processQueue: async (): Promise<{ processedCount: number; successCount: number }> => {
    console.log('Running background queue processor...');
    
    // Find all jobs that are pending or failed but have remaining retries
    const jobs = await db.queueJob.findMany();
    const activeJobs = jobs.filter((j: any) => 
      j.status === 'pending' || 
      (j.status === 'failed' && j.retries < MAX_RETRIES)
    );

    let processedCount = 0;
    let successCount = 0;

    for (const job of activeJobs) {
      processedCount++;
      console.log(`Processing background queue job ${job.id} (Type: ${job.type}, Retry: ${job.retries})...`);

      // Update status to processing
      await db.queueJob.update({
        where: { id: job.id },
        data: { status: 'processing' }
      });

      try {
        const payload = JSON.parse(job.payload);

        if (job.type === 'crm_lead_sale_order') {
          // Process CRM Lead & Sale Order Quotation sync
          const odooResult = await odooService.syncLeadAndQuotation(payload);
          
          if (odooResult.success) {
            // Update job status to completed
            await db.queueJob.update({
              where: { id: job.id },
              data: { 
                status: 'completed',
                errorDetails: null 
              }
            });

            // Update original Quote status to synced
            if (payload.quoteId) {
              await db.quote.update({
                where: { id: payload.quoteId },
                data: { 
                  status: 'synced',
                  odooId: odooResult.orderId
                }
              });
            }

            // Log successful sync
            await db.auditLog.create({
              data: {
                action: 'ODOO_SYNC_SUCCESS',
                details: `Successfully processed queued sync job ${job.id} for customer ${payload.email}. Created Partner: ${odooResult.partnerId}, Lead: ${odooResult.leadId}, Sale Order: ${odooResult.orderId}.`,
              }
            });

            successCount++;
          } else {
            throw new Error(odooResult.error || 'Failed to sync lead and quotation to Odoo');
          }
        } else {
          throw new Error(`Unsupported background queue job type: ${job.type}`);
        }
      } catch (err: any) {
        const errorMsg = err.message || err.toString();
        console.error(`Queue job ${job.id} failed:`, errorMsg);

        const newRetries = job.retries + 1;
        const newStatus = newRetries >= MAX_RETRIES ? 'failed' : 'pending';

        await db.queueJob.update({
          where: { id: job.id },
          data: {
            status: newStatus,
            retries: newRetries,
            errorDetails: errorMsg
          }
        });

        await db.auditLog.create({
          data: {
            action: newStatus === 'failed' ? 'ODOO_SYNC_DEAD_LETTER' : 'ODOO_SYNC_RETRY',
            details: `Queued sync job ${job.id} failed: ${errorMsg}. Status: ${newStatus} (${newRetries}/${MAX_RETRIES} retries).`,
          }
        });
      }
    }

    return { processedCount, successCount };
  }
};
