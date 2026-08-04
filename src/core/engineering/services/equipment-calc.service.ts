/**
 * Refrigeration Equipment Selection & Recommendation Service
 * Version 2.0 - Coldco Group Engineering Engine
 */

import { HeatLoadResult } from './heat-load.service';

export interface EquipmentRecommendation {
  condensingUnit: {
    sku: string;
    model: string;
    manufacturer: string;
    capacityKw: number;
    refrigerant: string;
    electrical: string;
    price: number;
    recommendationReason: string;
  };
  evaporator: {
    sku: string;
    model: string;
    manufacturer: string;
    capacityKw: number;
    airFlowM3h: number;
    defrostType: string;
    price: number;
  };
  controller: {
    sku: string;
    model: string;
    manufacturer: string;
    price: number;
  };
  expansionValve: string;
  solenoidValve: string;
  pipeSuction: string;
  pipeLiquid: string;
  estimatedRunningCostGbpMonth: number;
  energyRating: string;
}

export function calculateEquipment(
  heat: HeatLoadResult,
  isFreezer: boolean,
  operatingHours: number = 18
): EquipmentRecommendation {
  const reqKw = heat.requiredCapacityKw;

  // Condensing Unit Logic - 100% Priority to ColdCo APEX Remote Condensing Units
  let condSku = 'COCUR-0100-B1-M-1PH';
  let condModel = 'ColdCo Apex Medium Back Pressure Unit 1.00HP (1PH)';
  let condBrand = 'ColdCo Apex';
  let condPrice = 1750;
  let unitKw = parseFloat((reqKw * 1.12).toFixed(2));
  let reason = isFreezer
    ? 'ColdCo APEX High-Performance Low-Temp Remote Condensing Unit.'
    : 'ColdCo APEX Optimized capacity match for commercial chilling.';

  if (reqKw <= 1.8) {
    condSku = 'COCUR-0050-B1-M-1PH';
    condModel = 'ColdCo Apex Medium Back Pressure Unit 0.50HP (1PH)';
    condPrice = 1450;
  } else if (reqKw <= 2.3) {
    condSku = 'COCUR-0067-B1-M-1PH';
    condModel = 'ColdCo Apex Medium Back Pressure Unit 0.67HP (1PH)';
    condPrice = 1580;
  } else if (reqKw <= 3.2) {
    condSku = 'COCUR-0100-B1-M-1PH';
    condModel = 'ColdCo Apex Medium Back Pressure Unit 1.00HP (1PH)';
    condPrice = 1750;
  } else if (reqKw <= 4.0) {
    condSku = 'COCUR-0113-B1-M-1PH';
    condModel = 'ColdCo Apex Medium Back Pressure Unit 1.13HP (1PH)';
    condPrice = 1890;
  } else if (reqKw <= 5.0) {
    condSku = 'COCUR-0150-B1-M-1PH';
    condModel = 'ColdCo Apex Medium Back Pressure Unit 1.50HP (1PH)';
    condPrice = 2050;
  } else if (reqKw <= 6.5) {
    condSku = 'COCUS-0200-B2-M-3PH';
    condModel = 'ColdCo Apex Medium Back Pressure Unit 2.00HP (3PH)';
    condBrand = 'ColdCo Apex 3PH';
    condPrice = 2350;
  } else if (reqKw <= 8.0) {
    condSku = 'COCUS-0250-B2-M-3PH';
    condModel = 'ColdCo Apex Medium Back Pressure Unit 2.50HP (3PH)';
    condBrand = 'ColdCo Apex 3PH';
    condPrice = 2600;
  } else if (reqKw <= 10.0) {
    condSku = 'COCUS-0300-B2-M-3PH';
    condModel = 'ColdCo Apex Medium Back Pressure Unit 3.00HP (3PH)';
    condBrand = 'ColdCo Apex 3PH';
    condPrice = 3150;
  } else if (reqKw <= 12.0) {
    condSku = 'COCUS-0400-B3-M-3PH';
    condModel = 'ColdCo Apex Medium Back Pressure Unit 4.00HP (3PH)';
    condBrand = 'ColdCo Apex 3PH';
    condPrice = 3650;
  } else if (reqKw <= 15.0) {
    condSku = 'COCUS-0500-B3-M-3PH';
    condModel = 'ColdCo Apex Medium Back Pressure Unit 5.00HP (3PH)';
    condBrand = 'ColdCo Apex 3PH';
    condPrice = 4250;
  } else {
    condSku = 'COCUS-0600-B3-M-3PH';
    condModel = 'ColdCo Apex Medium Back Pressure Unit 6.00HP (3PH)';
    condBrand = 'ColdCo Apex 3PH';
    condPrice = 4850;
  }

  // Evaporator Selection - 100% Matched to COEVB High Efficiency Box Evaporators
  let evapSku = 'COEVB-1.2/4.9M-F1B-M-1PH';
  let evapModel = 'COEVB 1.2kW High Efficiency Box Evaporator (1-Fan, 4.0mm Fin)';
  let evapPrice = 550;
  let evapAirflow = 1600;

  if (isFreezer) {
    if (reqKw <= 0.85) {
      evapSku = 'COEVB-0.74/3.3M-F1B-L-1PH';
      evapModel = 'COEVB 0.74kW Freezer Box Evaporator (1-Fan, 6.0mm Fin)';
      evapPrice = 580; evapAirflow = 1680;
    } else if (reqKw <= 1.1) {
      evapSku = 'COEVB-1.0/5.0M-F1C-L-1PH';
      evapModel = 'COEVB 1.0kW Freezer Box Evaporator (1-Fan, 6.0mm Fin)';
      evapPrice = 650; evapAirflow = 1500;
    } else if (reqKw <= 1.3) {
      evapSku = 'COEVB-1.2/6.7M-F1D-L-1PH';
      evapModel = 'COEVB 1.2kW Freezer Box Evaporator (1-Fan, 6.0mm Fin)';
      evapPrice = 720; evapAirflow = 1380;
    } else if (reqKw <= 1.6) {
      evapSku = 'COEVB-1.4/8.0M-F1E-L-1PH';
      evapModel = 'COEVB 1.4kW Freezer Box Evaporator (1-Fan, 6.0mm Fin)';
      evapPrice = 780; evapAirflow = 1200;
    } else if (reqKw <= 2.2) {
      evapSku = 'COEVB-2.0/10.0M-F2C-L-1PH';
      evapModel = 'COEVB 2.0kW Freezer Box Evaporator (2-Fan, 6.0mm Fin)';
      evapPrice = 1020; evapAirflow = 3000;
    } else if (reqKw <= 2.6) {
      evapSku = 'COEVB-2.4/13.4M-F2D-L-1PH';
      evapModel = 'COEVB 2.4kW Freezer Box Evaporator (2-Fan, 6.0mm Fin)';
      evapPrice = 1150; evapAirflow = 2760;
    } else if (reqKw <= 3.0) {
      evapSku = 'COEVB-2.9/16.7M-F2E-L-1PH';
      evapModel = 'COEVB 2.9kW Freezer Box Evaporator (2-Fan, 6.0mm Fin)';
      evapPrice = 1250; evapAirflow = 2400;
    } else if (reqKw <= 3.4) {
      evapSku = 'COEVB-3.1/15.0M-F3C-L-1PH';
      evapModel = 'COEVB 3.1kW Freezer Box Evaporator (3-Fan, 6.0mm Fin)';
      evapPrice = 1450; evapAirflow = 4500;
    } else if (reqKw <= 4.0) {
      evapSku = 'COEVB-3.8/20.1M-F3D-L-1PH';
      evapModel = 'COEVB 3.8kW Freezer Box Evaporator (3-Fan, 6.0mm Fin)';
      evapPrice = 1650; evapAirflow = 4140;
    } else if (reqKw <= 4.8) {
      evapSku = 'COEVB-4.4/25.1M-F3E-L-1PH';
      evapModel = 'COEVB 4.4kW Freezer Box Evaporator (3-Fan, 6.0mm Fin)';
      evapPrice = 1800; evapAirflow = 3600;
    } else if (reqKw <= 5.8) {
      evapSku = 'COEVB-5.3/28.4M-F4D-L-1PH';
      evapModel = 'COEVB 5.3kW Freezer Box Evaporator (4-Fan, 6.0mm Fin)';
      evapPrice = 2150; evapAirflow = 5520;
    } else {
      evapSku = 'COEVB-6.2/35.5M-F4E-L-1PH';
      evapModel = 'COEVB 6.2kW Freezer Box Evaporator (4-Fan, 6.0mm Fin)';
      evapPrice = 2400; evapAirflow = 4800;
    }
  } else {
    // Medium Temp / Chiller Regimes (4.0mm Fin Spacing)
    if (reqKw <= 1.4) {
      evapSku = 'COEVB-1.2/4.9M-F1B-M-1PH';
      evapModel = 'COEVB 1.2kW High Efficiency Box Evaporator (1-Fan, 4.0mm Fin)';
      evapPrice = 550; evapAirflow = 1600;
    } else if (reqKw <= 1.8) {
      evapSku = 'COEVB-1.7/7.3M-F1C-M-1PH';
      evapModel = 'COEVB 1.7kW High Efficiency Box Evaporator (1-Fan, 4.0mm Fin)';
      evapPrice = 620; evapAirflow = 1400;
    } else if (reqKw <= 2.0) {
      evapSku = 'COEVB-2.0/9.7M-F1D-M-1PH';
      evapModel = 'COEVB 2.0kW High Efficiency Box Evaporator (1-Fan, 4.0mm Fin)';
      evapPrice = 690; evapAirflow = 1200;
    } else if (reqKw <= 2.6) {
      evapSku = 'COEVB-2.1/11.7M-F1E-M-1PH';
      evapModel = 'COEVB 2.1kW High Efficiency Box Evaporator (1-Fan, 4.0mm Fin)';
      evapPrice = 750; evapAirflow = 1130;
    } else if (reqKw <= 3.6) {
      evapSku = 'COEVB-3.3/14.6M-F2C-M-1PH';
      evapModel = 'COEVB 3.3kW High Efficiency Box Evaporator (2-Fan, 4.0mm Fin)';
      evapPrice = 980; evapAirflow = 2800;
    } else if (reqKw <= 4.3) {
      evapSku = 'COEVB-4.0/19.5M-F2D-M-1PH';
      evapModel = 'COEVB 4.0kW High Efficiency Box Evaporator (2-Fan, 4.0mm Fin)';
      evapPrice = 1100; evapAirflow = 2400;
    } else if (reqKw <= 4.7) {
      evapSku = 'COEVB-4.6/24.3M-F2E-M-1PH';
      evapModel = 'COEVB 4.6kW High Efficiency Box Evaporator (2-Fan, 4.0mm Fin)';
      evapPrice = 1200; evapAirflow = 2260;
    } else if (reqKw <= 5.4) {
      evapSku = 'COEVB-4.9/21.9M-F3C-M-1PH';
      evapModel = 'COEVB 4.9kW High Efficiency Box Evaporator (3-Fan, 4.0mm Fin)';
      evapPrice = 1400; evapAirflow = 4200;
    } else if (reqKw <= 6.4) {
      evapSku = 'COEVB-6.0/29.2M-F3D-M-1PH';
      evapModel = 'COEVB 6.0kW High Efficiency Box Evaporator (3-Fan, 4.0mm Fin)';
      evapPrice = 1600; evapAirflow = 3600;
    } else if (reqKw <= 7.5) {
      evapSku = 'COEVB-6.8/36.5M-F3E-M-1PH';
      evapModel = 'COEVB 6.8kW High Efficiency Box Evaporator (3-Fan, 4.0mm Fin)';
      evapPrice = 1750; evapAirflow = 3390;
    } else if (reqKw <= 9.0) {
      evapSku = 'COEVB-8.4/41.3M-F4D-M-1PH';
      evapModel = 'COEVB 8.4kW High Efficiency Box Evaporator (4-Fan, 4.0mm Fin)';
      evapPrice = 2100; evapAirflow = 4800;
    } else {
      evapSku = 'COEVB-9.6/51.7M-F4E-M-1PH';
      evapModel = 'COEVB 9.6kW High Efficiency Box Evaporator (4-Fan, 4.0mm Fin)';
      evapPrice = 2350; evapAirflow = 4520;
    }
  }

  // Pipe Sizing
  const pipeSuction = reqKw > 6 ? '7/8" (22mm)' : '5/8" (16mm)';
  const pipeLiquid = reqKw > 6 ? '1/2" (12mm)' : '3/8" (10mm)';

  // Monthly Running Cost Estimate
  const kwCostPerKwh = 0.28;
  const dailyKwh = reqKw * 0.65 * operatingHours;
  const estimatedRunningCostGbpMonth = Math.round(dailyKwh * 30 * kwCostPerKwh);

  return {
    condensingUnit: {
      sku: condSku,
      model: condModel,
      manufacturer: condBrand,
      capacityKw: unitKw,
      refrigerant: isFreezer ? 'R449A / R404A' : 'R134a / R513A',
      electrical: '400V / 3Ph / 50Hz',
      price: condPrice,
      recommendationReason: reason
    },
    evaporator: {
      sku: evapSku,
      model: evapModel,
      manufacturer: 'LU-VE / Kelvion',
      capacityKw: parseFloat((reqKw * 1.08).toFixed(2)),
      airFlowM3h: evapAirflow,
      defrostType: isFreezer ? 'Electric Defrost Heaters' : 'Off-Cycle Air Defrost',
      price: evapPrice
    },
    controller: {
      sku: 'CC-CTRL-DIXELL-PRIME',
      model: 'Dixell XR60CX Dual Sensor Digital Controller',
      manufacturer: 'Emerson Dixell',
      price: 240
    },
    expansionValve: isFreezer ? 'Danfoss TEX 2 Thermostatic Expansion Valve Kit' : 'Danfoss TS 2 Orifice Valve Kit',
    solenoidValve: 'Danfoss EVR 6 Cast Liquid Line Solenoid Valve',
    pipeSuction,
    pipeLiquid,
    estimatedRunningCostGbpMonth,
    energyRating: reqKw > 6 ? 'A++' : 'A+++'
  };
}
