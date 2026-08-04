/**
 * PIR Insulation Panel & Accessories Sizing Calculation Service
 * Version 2.0 - Coldco Group Engineering Engine
 */

import { RoomCalculationResult } from './room-calc.service';

export interface PanelInput {
  wallThicknessMm: number; // 80, 100, 120, 150
  roomType: 'Chiller' | 'Freezer';
  sheetWidthM?: number; // default 1.15m
}

export interface PanelsCalculationResult {
  wallThicknessMm: number;
  panelSheetsCount: number;
  cornerFlashingMeters: number;
  jointProfilesMeters: number;
  siliconeTubesCount: number;
  camlocksCount: number;
  fastenersCount: number;
  supportChannelsMeters: number;
  chequerPlateAreaM2: number;
  floorFinish: string;
}

export function calculatePanels(
  room: RoomCalculationResult,
  input: PanelInput
): PanelsCalculationResult {
  const sheetW = input.sheetWidthM || 1.15;
  const isFreezer = input.roomType === 'Freezer';

  // Standard PIR panel calculation (sheet width 1.15m)
  const panelSheetsCount = Math.ceil(room.totalSurfaceArea / (sheetW * Math.min(room.height, 3.0)));

  const cornerFlashingMeters = parseFloat((4 * room.height + 2 * (room.length + room.width)).toFixed(2));
  const jointProfilesMeters = parseFloat((room.totalSurfaceArea * 0.55).toFixed(2));
  const siliconeTubesCount = Math.max(2, Math.ceil(room.totalSurfaceArea / 10));
  const camlocksCount = Math.ceil(room.totalSurfaceArea * 1.75);
  const fastenersCount = Math.ceil(room.totalSurfaceArea * 5.5);
  const supportChannelsMeters = parseFloat((room.perimeter * 1.15).toFixed(2));

  const floorFinish = isFreezer
    ? 'Reinforced Concrete with 5mm Aluminium Chequer Plate & Heater Mat'
    : 'Standard Hygienic Slip-Resistant Floor';

  const chequerPlateAreaM2 = isFreezer ? room.floorArea : 0;

  return {
    wallThicknessMm: input.wallThicknessMm,
    panelSheetsCount,
    cornerFlashingMeters,
    jointProfilesMeters,
    siliconeTubesCount,
    camlocksCount,
    fastenersCount,
    supportChannelsMeters,
    chequerPlateAreaM2,
    floorFinish
  };
}
