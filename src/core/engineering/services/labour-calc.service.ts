/**
 * Installation Labour & Transport Expense Service
 * Version 2.0 - Coldco Group Engineering Engine
 */

import { RoomCalculationResult } from './room-calc.service';

export interface LabourInput {
  installationDays?: number;
  engineersCount?: number;
  dailyRatePerEngineerGbp?: number;
  transportDistanceKm?: number;
  labourSellingPriceOverride?: number;
  transportCostOverride?: number;
  transportSellingPriceOverride?: number;
}

export interface LabourCalculationResult {
  installationHoursTotal: number;
  engineersCount: number;
  labourCostTotal: number;
  labourSellingPriceTotal: number;
  transportCostTotal: number;
  transportSellingPriceTotal: number;
}

export function calculateLabour(
  room: RoomCalculationResult,
  input: LabourInput = {}
): LabourCalculationResult {
  const days = (input.installationDays && input.installationDays > 0)
    ? input.installationDays
    : Math.max(2, Math.ceil(room.roomVolume / 25));
  const engineersCount = (input.engineersCount && input.engineersCount > 0)
    ? input.engineersCount
    : 2;
  const dayRateCost = (input.dailyRatePerEngineerGbp && input.dailyRatePerEngineerGbp > 0)
    ? input.dailyRatePerEngineerGbp
    : 250; // £250/day cost
  const dayRateSelling = dayRateCost * 1.35; // 35% margin on labour

  const installationHoursTotal = days * 8 * engineersCount;
  const labourCostTotal = parseFloat((days * engineersCount * dayRateCost).toFixed(2));
  const calculatedLabourSelling = parseFloat((days * engineersCount * dayRateSelling).toFixed(2));

  const labourSellingPriceTotal = input.labourSellingPriceOverride !== undefined && input.labourSellingPriceOverride >= 0
    ? input.labourSellingPriceOverride
    : calculatedLabourSelling;

  const transportCostTotal = input.transportCostOverride !== undefined && input.transportCostOverride >= 0
    ? input.transportCostOverride
    : 250;
  const transportSellingPriceTotal = input.transportSellingPriceOverride !== undefined && input.transportSellingPriceOverride >= 0
    ? input.transportSellingPriceOverride
    : 350;

  return {
    installationHoursTotal,
    engineersCount,
    labourCostTotal,
    labourSellingPriceTotal,
    transportCostTotal,
    transportSellingPriceTotal
  };
}
