/**
 * Raw Materials & Installation Accessories Calculation Service
 * Version 2.0 - Coldco Group Engineering Engine (CPQ Enabled)
 */

import { RoomCalculationResult } from './room-calc.service';
import { PanelsCalculationResult } from './panels-calc.service';
import { EquipmentRecommendation } from './equipment-calc.service';

export interface MaterialItem {
  id: string;
  sku: string;
  item: string;
  category: string;
  brand?: string;
  variant?: string;
  spec?: string;
  qty: number;
  unit: string;
  unitCost: number;
  unitPrice: number;
  discountPct?: number; // e.g. 5%
  lineTotal: number;
  isExpanded?: boolean;
  imageUrl?: string;
}

export function getProductImage(sku?: string, category?: string): string {
  const cat = (category || '').toLowerCase();
  const s = (sku || '').toLowerCase();

  if (cat.includes('panel') || s.includes('panel') || s.includes('pir')) return '/Panels.png';
  if (cat.includes('door') || s.includes('door')) {
    if (s.includes('sliding') || s.includes('freez') || s.includes('heated')) return '/Sliding-Doors.png';
    return '/HingedDoors.png';
  }
  if (cat.includes('shelv') || s.includes('shelv') || s.includes('wire')) return '/Wire-Shelving copy.png';
  if (cat.includes('evap') || s.includes('evap') || s.includes('cooler')) {
    if (s.includes('1f') || s.includes('1-fan') || s.includes('small') || s.includes('slim')) return '/Evaporators_1F.png_202608031557.jpeg';
    if (s.includes('3f') || s.includes('3-fan') || s.includes('heavy')) return '/Evaporators_3F.png_202608031556.jpeg';
    if (s.includes('4f') || s.includes('4-fan') || s.includes('industrial')) return '/Evaporators_4F.png_202608031558.jpeg';
    return '/Evaporators_2F.png_202608031556.jpeg';
  }
  if (cat.includes('ctrl') || cat.includes('control') || s.includes('ctrl') || s.includes('dixell') || s.includes('carel')) return '/Controller.png';
  if (cat.includes('piping') || cat.includes('pipe') || s.includes('pipe') || s.includes('copper')) return '/Piping.png';
  if (cat.includes('sealant') || cat.includes('silicone') || s.includes('sealant') || s.includes('silicone')) return '/Sealants.png';
  if (cat.includes('light') || cat.includes('electric') || s.includes('light') || s.includes('led')) return '/Lighting.png';
  if (s.includes('apex') || s.includes('cocur') || s.includes('cocus') || s.includes('remote')) return '/Apex-Condensing-unit.png';
  if (cat.includes('condens') || cat.includes('unit') || s.includes('condens') || s.includes('mono') || s.includes('combw')) return '/Mono-Block.png';

  return '/Mono-Block.png';
}

export function calculateMaterials(
  room: RoomCalculationResult,
  panels: PanelsCalculationResult,
  equip: EquipmentRecommendation,
  isFreezer: boolean
): MaterialItem[] {
  const items: MaterialItem[] = [
    {
      id: 'mat-1',
      sku: `PIR-${panels.wallThicknessMm}MM`,
      item: `Coldco ${panels.wallThicknessMm}mm PIR Insulated Panels`,
      category: 'Panels',
      brand: 'Kingspan / Hemsec',
      variant: `${panels.wallThicknessMm}mm PIR`,
      spec: `High Thermal Efficiency PIR • Sheet width 1.15m • U-value: ${0.022 / (panels.wallThicknessMm / 1000)} W/m²K`,
      qty: panels.panelSheetsCount,
      unit: 'sheets',
      unitCost: panels.wallThicknessMm * 0.65 + 30,
      unitPrice: panels.wallThicknessMm * 0.65 + 45,
      discountPct: 0,
      lineTotal: 0,
      imageUrl: '/Panels.png'
    },
    {
      id: 'mat-2',
      sku: isFreezer ? 'DOOR-SLIDING-HEATED' : 'DOOR-HINGED-STD',
      item: isFreezer ? 'Heated Freezer Door Assembly (1200x2200mm)' : 'Standard Hinged Chiller Door (900x2000mm)',
      category: 'Doors',
      brand: 'Coldco Hygienic',
      variant: isFreezer ? 'Heated Sliding' : 'Standard Hinged',
      spec: isFreezer ? 'Frame Heaters • Gasket Seal • Heavy Duty Track' : 'Standard Hygienic Frame • Soft Sealing Gasket',
      qty: 1,
      unit: 'set',
      unitCost: isFreezer ? 1000 : 680,
      unitPrice: isFreezer ? 1450 : 980,
      discountPct: 0,
      lineTotal: 0,
      imageUrl: isFreezer ? '/Sliding-Doors.png' : '/HingedDoors.png'
    },
    {
      id: 'mat-3',
      sku: equip.condensingUnit.sku,
      item: equip.condensingUnit.model,
      category: 'Condensing Unit',
      brand: equip.condensingUnit.manufacturer,
      variant: `${equip.condensingUnit.capacityKw} kW`,
      spec: `${equip.condensingUnit.capacityKw} kW • ${equip.condensingUnit.refrigerant} • ${equip.condensingUnit.electrical}`,
      qty: 1,
      unit: 'unit',
      unitCost: equip.condensingUnit.price * 0.72,
      unitPrice: equip.condensingUnit.price,
      discountPct: 0,
      lineTotal: 0,
      imageUrl: getProductImage(equip.condensingUnit.sku, 'Condensing Unit')
    },
    {
      id: 'mat-4',
      sku: equip.evaporator.sku,
      item: equip.evaporator.model,
      category: 'Evaporator',
      brand: equip.evaporator.manufacturer,
      variant: equip.evaporator.defrostType,
      spec: `${equip.evaporator.defrostType} • ${equip.evaporator.airFlowM3h} m³/h Airflow`,
      qty: 1,
      unit: 'unit',
      unitCost: equip.evaporator.price * 0.70,
      unitPrice: equip.evaporator.price,
      discountPct: 0,
      lineTotal: 0,
      imageUrl: getProductImage(equip.evaporator.sku, 'Evaporator')
    },
    {
      id: 'mat-5',
      sku: equip.controller.sku,
      item: equip.controller.model,
      category: 'Controller',
      brand: equip.controller.manufacturer,
      variant: 'Digital Dual Sensor',
      spec: 'Dual NTC Probe Inputs • RS485 Modbus Monitoring',
      qty: 1,
      unit: 'pc',
      unitCost: 160,
      unitPrice: equip.controller.price,
      discountPct: 0,
      lineTotal: 0,
      imageUrl: '/Controller.png'
    },
    {
      id: 'mat-6',
      sku: 'COPPER-PIPE-SET',
      item: `Insulated Copper Refrigeration Pipe (${equip.pipeSuction} / ${equip.pipeLiquid})`,
      category: 'Piping',
      brand: 'Halcor / Mueller',
      variant: 'Pre-Insulated',
      spec: `Suction ${equip.pipeSuction} • Liquid ${equip.pipeLiquid} • 13mm Insulation Wall`,
      qty: 15,
      unit: 'meters',
      unitCost: 12.00,
      unitPrice: 18.50,
      discountPct: 0,
      lineTotal: 0,
      imageUrl: '/Piping.png'
    },
    {
      id: 'mat-7',
      sku: 'SEALANT-SILICONE-FOOD',
      item: 'Food-Grade Anti-Fungal Silicone Sealant',
      category: 'Sealants',
      brand: 'Sika / Everbuild',
      variant: 'White Hygienic',
      spec: 'ISO 22196 Food Safe Standard • Sub-zero elastic bond',
      qty: panels.siliconeTubesCount,
      unit: 'tubes',
      unitCost: 4.20,
      unitPrice: 6.80,
      discountPct: 0,
      lineTotal: 0,
      imageUrl: '/Sealants.png'
    },
    {
      id: 'mat-8',
      sku: 'LIGHT-LED-IP65-COLD',
      item: 'IP65 Waterproof Sub-Zero LED Batten Light',
      category: 'Lighting',
      brand: 'Coldco Luminaire',
      variant: '4000K Neutral',
      spec: 'IP65 Waterproof • -30°C Low Temp Rated • 30W LED',
      qty: Math.max(2, Math.ceil(room.floorArea / 12)),
      unit: 'units',
      unitCost: 42.00,
      unitPrice: 65.00,
      discountPct: 0,
      lineTotal: 0,
      imageUrl: '/Lighting.png'
    }
  ];

  return items.map(item => {
    const disc = item.discountPct || 0;
    const effectivePrice = item.unitPrice * (1 - disc / 100);
    return {
      ...item,
      lineTotal: parseFloat((item.qty * effectivePrice).toFixed(2))
    };
  });
}
