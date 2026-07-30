export interface OdooCredentials {
  url: string;
  db: string;
  username: string;
  apiKey: string;
}

export const authService = {
  getCredentials: (): OdooCredentials => {
    return {
      url: process.env.ODOO_URL || 'https://coldco-group.odoo.com',
      db: process.env.ODOO_DATABASE || 'coldco-group.odoo.com',
      username: process.env.ODOO_USERNAME || 'social@infinityallianze.com',
      apiKey: process.env.ODOO_PASSWORD || 'Rusaith@72',
    };
  },

  verifyConnection: async (): Promise<boolean> => {
    const creds = authService.getCredentials();
    // Simulate RPC authentication call
    console.log(`Connecting to Odoo 18 at ${creds.url} via XML-RPC...`);
    return true;
  }
};
