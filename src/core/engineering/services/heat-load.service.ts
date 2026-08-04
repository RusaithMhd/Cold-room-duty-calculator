/**
 * Thermodynamic Heat Gain & Cooling Capacity Calculation Service
 * Version 2.0 - Coldco Group Engineering Engine
 */

import { RoomCalculationResult } from './room-calc.service';

export interface HeatLoadInput {
  operatingTempC: number; // e.g. +2°C for Chiller, -20°C for Freezer
  ambientTempC: number; // e.g. 32°C peak summer
  wallThicknessMm: number; // 80, 100, 120, 150
  operatingHoursPerDay?: number; // default 18 hrs
  safetyFactorPercent?: number; // default 15%
  isFreezer: boolean;
}

export interface HeatLoadResult {
  uValueWPerM2K: number;
  tempDeltaC: number;
  transmissionLoadKw: number;
  productLoadKw: number;
  peopleLoadKw: number;
  lightingLoadKw: number;
  equipmentLoadKw: number;
  airInfiltrationKw: number;
  subtotalKw: number;
  safetyFactorKw: number;
  requiredCapacityKw: number;
  requiredCapacityBtu: number;
  requiredCapacityTR: number;
}

export function calculateHeatLoad(
  room: RoomCalculationResult,
  input: HeatLoadInput
): HeatLoadResult {
  const tempDeltaC = Math.max(5, input.ambientTempC - input.operatingTempC);
  const thicknessM = (input.wallThicknessMm || 100) / 1000;
  
  // U-Value based on PIR thermal conductivity (k = 0.022 W/mK)
  const uValueWPerM2K = parseFloat((0.022 / thicknessM).toFixed(4));

  // 1. Transmission Heat Gain (kW)
  const transmissionW = uValueWPerM2K * room.totalSurfaceArea * tempDeltaC;
  const transmissionLoadKw = parseFloat((transmissionW / 1000).toFixed(2));

  // 2. Product Pull-down Heat Gain (kW)
  const productDensityKgM3 = input.isFreezer ? 180 : 120;
  const dailyMassKg = room.roomVolume * productDensityKgM3 * 0.25; // 25% turnover
  const cp = input.operatingTempC < 0 ? 1.8 : 3.6; // kJ/kg K
  const productKw = (dailyMassKg * cp * tempDeltaC) / (24 * 3600);
  const productLoadKw = parseFloat(Math.max(0.4, productKw).toFixed(2));

  // 3. Occupancy Heat Gain (kW)
  const peopleCount = Math.max(1, Math.floor(room.roomVolume / 40));
  const heatPerPersonW = input.isFreezer ? 320 : 240;
  const opHours = input.operatingHoursPerDay || 18;
  const peopleLoadKw = parseFloat(((peopleCount * heatPerPersonW * (opHours / 24)) / 1000).toFixed(2));

  // 4. Lighting Heat Gain (kW)
  const wattsPerM2 = 8;
  const lightingW = room.floorArea * wattsPerM2 * (opHours / 24);
  const lightingLoadKw = parseFloat((lightingW / 1000).toFixed(2));

  // 5. Equipment Defrost & Fan Heat Gain (kW)
  const equipmentLoadKw = parseFloat((input.isFreezer ? 0.85 : 0.40).toFixed(2));

  // 6. Air Infiltration Heat Gain (kW)
  const airChangesPerDay = Math.max(4, 20 - room.roomVolume * 0.05);
  const airKw = (room.roomVolume * airChangesPerDay * 1.2 * 1.005 * tempDeltaC) / (24 * 3600);
  const airInfiltrationKw = parseFloat(Math.max(0.2, airKw).toFixed(2));

  // Subtotal & Safety Margin
  const subtotalKw = parseFloat((
    transmissionLoadKw + productLoadKw + peopleLoadKw + lightingLoadKw + equipmentLoadKw + airInfiltrationKw
  ).toFixed(2));

  const safetyPct = input.safetyFactorPercent || 15;
  const safetyFactorKw = parseFloat((subtotalKw * (safetyPct / 100)).toFixed(2));
  const requiredCapacityKw = parseFloat((subtotalKw + safetyFactorKw).toFixed(2));

  const requiredCapacityBtu = Math.round(requiredCapacityKw * 3412.14);
  const requiredCapacityTR = parseFloat((requiredCapacityKw / 3.517).toFixed(2));

  return {
    uValueWPerM2K,
    tempDeltaC,
    transmissionLoadKw,
    productLoadKw,
    peopleLoadKw,
    lightingLoadKw,
    equipmentLoadKw,
    airInfiltrationKw,
    subtotalKw,
    safetyFactorKw,
    requiredCapacityKw,
    requiredCapacityBtu,
    requiredCapacityTR
  };
}
