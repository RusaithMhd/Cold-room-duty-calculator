/**
 * Financial Costing, Profit Margin & Landed Tax Calculation Service
 * Version 2.0 - Coldco Group Engineering Engine
 */

import { MaterialItem } from './materials-calc.service';
import { LabourCalculationResult } from './labour-calc.service';

export interface CostAnalysisResult {
  materialsCostTotal: number;
  materialsSellingPriceTotal: number;
  labourSellingPriceTotal: number;
  transportSellingPriceTotal: number;
  netSubtotal: number; // Excl VAT
  totalCostPrice: number;
  netProfitGbp: number;
  profitMarginPercent: number;
  vatRatePercent: number;
  vatAmountGbp: number;
  grandTotalGbp: number;
}

export function calculateCosts(
  materials: MaterialItem[],
  labour: LabourCalculationResult,
  vatRatePercent: number = 20
): CostAnalysisResult {
  const materialsCostTotal = materials.reduce((sum, item) => sum + item.unitCost * item.qty, 0);
  const materialsSellingPriceTotal = materials.reduce((sum, item) => sum + item.lineTotal, 0);

  const netSubtotal = parseFloat((
    materialsSellingPriceTotal + labour.labourSellingPriceTotal + labour.transportSellingPriceTotal
  ).toFixed(2));

  const totalCostPrice = parseFloat((
    materialsCostTotal + labour.labourCostTotal + labour.transportCostTotal
  ).toFixed(2));

  const netProfitGbp = parseFloat((netSubtotal - totalCostPrice).toFixed(2));
  const profitMarginPercent = netSubtotal > 0
    ? parseFloat(((netProfitGbp / netSubtotal) * 100).toFixed(1))
    : 0;

  const vatAmountGbp = parseFloat((netSubtotal * (vatRatePercent / 100)).toFixed(2));
  const grandTotalGbp = parseFloat((netSubtotal + vatAmountGbp).toFixed(2));

  return {
    materialsCostTotal: parseFloat(materialsCostTotal.toFixed(2)),
    materialsSellingPriceTotal: parseFloat(materialsSellingPriceTotal.toFixed(2)),
    labourSellingPriceTotal: labour.labourSellingPriceTotal,
    transportSellingPriceTotal: labour.transportSellingPriceTotal,
    netSubtotal,
    totalCostPrice,
    netProfitGbp,
    profitMarginPercent,
    vatRatePercent,
    vatAmountGbp,
    grandTotalGbp
  };
}
