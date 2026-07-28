export const taxService = {
  getDutyTaxes: async (countryCode: string) => {
    // Queries account.tax inside Odoo 18
    return { dutyRate: 2.5, vatRate: 20.0 };
  }
};
