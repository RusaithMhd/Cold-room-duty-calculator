/**
 * Room Geometry & Surface Area Calculation Service
 * Version 2.0 - Coldco Group Engineering Engine
 */

export interface RoomInput {
  length: number; // meters
  width: number; // meters
  height: number; // meters
  doorWidth?: number; // meters (default 1.0)
  doorHeight?: number; // meters (default 2.1)
  doorQty?: number;
}

export interface RoomCalculationResult {
  length: number;
  width: number;
  height: number;
  roomVolume: number; // m3
  grossWallArea: number; // m2
  doorOpeningArea: number; // m2
  netWallArea: number; // m2
  ceilingArea: number; // m2
  floorArea: number; // m2
  totalSurfaceArea: number; // m2
  perimeter: number; // m
}

export function calculateRoom(input: RoomInput): RoomCalculationResult {
  const L = Math.max(0.5, input.length || 1);
  const W = Math.max(0.5, input.width || 1);
  const H = Math.max(1.8, input.height || 2);
  const dQty = Math.max(1, input.doorQty || 1);
  const dW = input.doorWidth || 1.0;
  const dH = input.doorHeight || 2.1;

  const roomVolume = parseFloat((L * W * H).toFixed(2));
  const grossWallArea = parseFloat((2 * (L * H + W * H)).toFixed(2));
  const doorOpeningArea = parseFloat((dQty * dW * dH).toFixed(2));
  const netWallArea = Math.max(0, parseFloat((grossWallArea - doorOpeningArea).toFixed(2)));
  const ceilingArea = parseFloat((L * W).toFixed(2));
  const floorArea = parseFloat((L * W).toFixed(2));
  const totalSurfaceArea = parseFloat((netWallArea + ceilingArea + floorArea).toFixed(2));
  const perimeter = parseFloat((2 * (L + W)).toFixed(2));

  return {
    length: L,
    width: W,
    height: H,
    roomVolume,
    grossWallArea,
    doorOpeningArea,
    netWallArea,
    ceilingArea,
    floorArea,
    totalSurfaceArea,
    perimeter
  };
}
