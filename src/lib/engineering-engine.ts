/**
 * Enterprise Cold Room Thermodynamic, Material Sizing & Equipment Match Engine
 * Coldco Group Commercial Refrigeration Software
 */

export interface RoomSpecInput {
  roomType: 'Chiller' | 'Freezer' | 'Blast Freezer' | 'Preparation Room' | 'Ante Room' | 'Cold Storage' | 'Meat Room' | 'Fish Room';
  roomShape: 'Rectangle' | 'Square' | 'Custom';
  length: number; // meters
  width: number; // meters
  height: number; // meters
  wallThickness: number; // mm (80, 100, 120, 150, 200)
  floorThickness: number; // mm
  ceilingThickness: number; // mm
  operatingTemp: number; // °C
  ambientTemp: number; // °C
  relativeHumidity: number; // %
  doorQty: number;
  doorType: 'Hinged' | 'Sliding' | 'High Speed Roll Up' | 'Double Hinged';
  lightingRequirement: 'Standard LED' | 'High Output IP65' | 'ATEX Explosion Proof';
  operatingHours: number; // hrs/day
  location: 'Indoor' | 'Outdoor';
  safetyFactor: number; // % (default 15%)
}

export interface EngineeringValidation {
  type: 'info' | 'warning' | 'error';
  message: string;
}

export interface EngineeringCalculations {
  roomVolume: number; // m3
  wallArea: number; // m2
  ceilingArea: number; // m2
  floorArea: number; // m2
  perimeter: number; // m
  doorOpeningArea: number; // m2
  netWallArea: number; // m2
  panelArea: number; // m2
  panelQuantity: number; // units
  cornerProfiles: number; // m
  jointProfiles: number; // m
  siliconeTubes: number; // tubes
  camlockQuantity: number; // pcs
  fasteners: number; // pcs
  supportChannels: number; // m
  floorFinish: string;
  chequerPlateArea: number; // m2
  skirtingLength: number; // m
  drainCovers: number; // pcs
  validations: EngineeringValidation[];
}

export interface HeatLoadCalculations {
  transmissionLoadKw: number;
  productLoadKw: number;
  peopleLoadKw: number;
  lightingLoadKw: number;
  equipmentLoadKw: number;
  freshAirLoadKw: number;
  subtotalKw: number;
  safetyFactorKw: number;
  requiredCapacityKw: number;
  requiredCapacityBtu: number;
  requiredCapacityTR: number;
}

export interface SelectedEquipment {
  condensingUnit: {
    sku: string;
    model: string;
    manufacturer: string;
    capacityKw: number;
    refrigerant: string;
    electrical: string;
    price: number;
    matchScore: number; // %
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
    description: string;
    price: number;
  };
  expansionValve: string;
  solenoidValve: string;
  filterDrier: string;
  sightGlass: string;
  pipeSuction: string;
  pipeLiquid: string;
  estimatedRunningCostGbp: number; // per month
  energyEfficiency: 'A+++' | 'A++' | 'A+' | 'A' | 'B';
}

export interface BOMItem {
  id: string;
  sku: string;
  item: string;
  description: string;
  category: string;
  manufacturer: string;
  qty: number;
  unit: string;
  unitPrice: number;
  discount: number; // %
  vatRate: number; // %
  cost: number;
  margin: number; // %
  lineTotal: number;
  profit: number;
}

/**
 * 1. Automatic Engineering & Material Sizing Calculations
 */
export function calculateEngineering(spec: RoomSpecInput): EngineeringCalculations {
  const L = Math.max(0.5, spec.length);
  const W = Math.max(0.5, spec.width);
  const H = Math.max(1.8, spec.height);

  const roomVolume = parseFloat((L * W * H).toFixed(2));
  const wallArea = parseFloat((2 * (L * H + W * H)).toFixed(2));
  const ceilingArea = parseFloat((L * W).toFixed(2));
  const floorArea = parseFloat((L * W).toFixed(2));
  const perimeter = parseFloat((2 * (L + W)).toFixed(2));

  const doorWidth = spec.doorType === 'Sliding' ? 1.5 : 1.0;
  const doorHeight = 2.1;
  const doorOpeningArea = parseFloat((spec.doorQty * doorWidth * doorHeight).toFixed(2));
  const netWallArea = Math.max(0, parseFloat((wallArea - doorOpeningArea).toFixed(2)));

  const panelArea = parseFloat((netWallArea + ceilingArea + floorArea).toFixed(2));
  
  // Standard PIR panel sheet width 1.15m x height H
  const panelQuantity = Math.ceil(panelArea / (1.15 * Math.min(H, 3.0)));

  const cornerProfiles = parseFloat((4 * H + 2 * (L + W)).toFixed(2));
  const jointProfiles = parseFloat((panelArea * 0.55).toFixed(2));
  const siliconeTubes = Math.max(2, Math.ceil(panelArea / 10));
  const camlockQuantity = Math.ceil(panelArea * 1.75);
  const fasteners = Math.ceil(panelArea * 5.5);
  const supportChannels = parseFloat((perimeter * 1.15).toFixed(2));

  const floorFinish = spec.roomType.includes('Freezer') || spec.roomType === 'Meat Room' || spec.roomType === 'Fish Room'
    ? 'Reinforced Concrete with 5mm Aluminium Chequer Plate'
    : 'Standard Concrete Slab with Hygienic PVC Flooring';

  const chequerPlateArea = spec.roomType.includes('Freezer') ? floorArea : 0;
  const skirtingLength = perimeter;
  const drainCovers = spec.doorQty;

  const validations: EngineeringValidation[] = [];
  
  if (spec.operatingTemp < 0 && spec.wallThickness < 100) {
    validations.push({ type: 'error', message: `Critical: ${spec.wallThickness}mm PIR is insufficient for freezer temperatures (${spec.operatingTemp}°C). Minimum 100mm required, 120mm recommended.` });
  } else if (spec.operatingTemp < -10 && spec.wallThickness < 120) {
    validations.push({ type: 'warning', message: `Warning: ${spec.wallThickness}mm PIR may cause condensation at ${spec.operatingTemp}°C. 120mm or 150mm recommended.` });
  } else if (spec.operatingTemp > 0 && spec.wallThickness >= 120) {
    validations.push({ type: 'info', message: `Optimization: ${spec.wallThickness}mm is over-specified for a chiller (${spec.operatingTemp}°C). 80mm or 100mm is sufficient.` });
  }

  if (spec.ambientTemp > 35) {
    validations.push({ type: 'warning', message: `High Ambient (${spec.ambientTemp}°C) detected. Condensing unit capacity will be derated. Ensure adequate ventilation.` });
  }

  if (spec.doorQty > 2) {
    validations.push({ type: 'warning', message: `High Door Frequency: ${spec.doorQty} doors will significantly increase air infiltration load and frost build-up.` });
  }

  return {
    roomVolume,
    wallArea,
    ceilingArea,
    floorArea,
    perimeter,
    doorOpeningArea,
    netWallArea,
    panelArea,
    panelQuantity,
    cornerProfiles,
    jointProfiles,
    siliconeTubes,
    camlockQuantity,
    fasteners,
    supportChannels,
    floorFinish,
    chequerPlateArea,
    skirtingLength,
    drainCovers,
    validations
  };
}

/**
 * 2. Automatic Thermodynamic Heat Load Calculations
 */
export function calculateHeatLoad(spec: RoomSpecInput, eng: EngineeringCalculations): HeatLoadCalculations {
  const tempDelta = Math.max(5, spec.ambientTemp - spec.operatingTemp);

  // U-Value based on panel thickness (PIR k = 0.022 W/mK)
  const thicknessM = (spec.wallThickness || 100) / 1000;
  const uValue = 0.022 / thicknessM; // W/m2K

  // 1. Transmission Load (kW)
  const transmissionW = uValue * eng.panelArea * tempDelta;
  const transmissionLoadKw = parseFloat((transmissionW / 1000).toFixed(2));

  // 2. Product Load (kW) - Pull down estimate
  const productDensity = spec.roomType.includes('Freezer') ? 180 : 120; // kg/m3
  const totalMassKg = eng.roomVolume * productDensity * 0.25; // 25% daily turnover
  const cp = spec.operatingTemp < 0 ? 1.8 : 3.6; // kJ/kg·K
  const productKw = (totalMassKg * cp * tempDelta) / (24 * 3600);
  const productLoadKw = parseFloat(Math.max(0.4, productKw).toFixed(2));

  // 3. People Load (kW)
  const peopleCount = Math.max(1, Math.floor(eng.roomVolume / 40));
  const heatPerPersonW = spec.operatingTemp < 0 ? 320 : 240;
  const peopleLoadKw = parseFloat(((peopleCount * heatPerPersonW * (spec.operatingHours / 24)) / 1000).toFixed(2));

  // 4. Lighting Load (kW)
  const wattsPerM2 = spec.lightingRequirement === 'High Output IP65' ? 12 : 8;
  const lightingW = eng.floorArea * wattsPerM2 * (spec.operatingHours / 24);
  const lightingLoadKw = parseFloat((lightingW / 1000).toFixed(2));

  // 5. Equipment Load (Evaporator Fans / Heaters) (kW)
  const equipKw = spec.operatingTemp < 0 ? 0.85 : 0.40;
  const equipmentLoadKw = parseFloat(equipKw.toFixed(2));

  // 6. Air Change Load (Infiltration) (kW)
  const airChangesPerDay = Math.max(4, 20 - eng.roomVolume * 0.05);
  const airDensity = 1.2; // kg/m3
  const airKw = (eng.roomVolume * airChangesPerDay * airDensity * 1.005 * tempDelta) / (24 * 3600);
  const freshAirLoadKw = parseFloat(Math.max(0.2, airKw).toFixed(2));

  // Subtotal & Safety Factor
  const subtotalKw = parseFloat((transmissionLoadKw + productLoadKw + peopleLoadKw + lightingLoadKw + equipmentLoadKw + freshAirLoadKw).toFixed(2));
  const safetyFactorKw = parseFloat((subtotalKw * ((spec.safetyFactor || 15) / 100)).toFixed(2));
  const requiredCapacityKw = parseFloat((subtotalKw + safetyFactorKw).toFixed(2));

  const requiredCapacityBtu = Math.round(requiredCapacityKw * 3412.14);
  const requiredCapacityTR = parseFloat((requiredCapacityKw / 3.517).toFixed(2));

  return {
    transmissionLoadKw,
    productLoadKw,
    peopleLoadKw,
    lightingLoadKw,
    equipmentLoadKw,
    freshAirLoadKw,
    subtotalKw,
    safetyFactorKw,
    requiredCapacityKw,
    requiredCapacityBtu,
    requiredCapacityTR
  };
}

/**
 * 3. Automatic Equipment Selection Engine
 */
export function selectEquipment(spec: RoomSpecInput, heat: HeatLoadCalculations): SelectedEquipment {
  const reqKw = heat.requiredCapacityKw;
  const isFreezer = spec.operatingTemp < 0;

  // Condensing Unit Selection
  let condSku = 'CC-CU-CHILL-3KW';
  let condModel = 'Coldco Group Silent-Pack 3.5kW Chill';
  let condBrand = 'Embraco / Copeland';
  let condPrice = 1850;
  let unitKw = parseFloat((reqKw * 1.12).toFixed(2));

  if (isFreezer) {
    if (reqKw <= 3) {
      condSku = 'CC-CU-FREEZ-3KW';
      condModel = 'Coldco Group Ultra-Low LBP 3.2kW';
      condPrice = 2450;
    } else if (reqKw <= 7) {
      condSku = 'CC-CU-FREEZ-7KW';
      condModel = 'Coldco Group Scroll Freeze-Pro 7.5kW';
      condPrice = 3800;
      unitKw = 7.5;
    } else {
      condSku = 'CC-CU-FREEZ-12KW';
      condModel = 'Coldco Group Industrial Freeze-Master 12kW';
      condPrice = 5900;
      unitKw = 12.0;
    }
  } else {
    if (reqKw > 4 && reqKw <= 8) {
      condSku = 'CC-CU-CHILL-8KW';
      condModel = 'Coldco Group Silent-Pack 8.0kW Chill';
      condPrice = 2950;
      unitKw = 8.0;
    } else if (reqKw > 8) {
      condSku = 'CC-CU-CHILL-15KW';
      condModel = 'Coldco Group Power-Chill 15kW';
      condPrice = 4600;
      unitKw = 15.0;
    }
  }

  // Evaporator Selection
  const evapSku = isFreezer ? 'CC-EV-FREEZ-DEFROST' : 'CC-EV-CHILL-STD';
  const evapModel = isFreezer ? 'Coldco Group Heavy-Duty Electric Defrost Evaporator' : 'Coldco Group High Air Throw Slimline Evaporator';
  const evapPrice = isFreezer ? 1450 : 980;

  // Match score calculation (%)
  const matchRatio = unitKw / Math.max(0.1, reqKw);
  const matchScore = Math.min(99, Math.max(85, Math.round(100 - Math.abs(1.1 - matchRatio) * 40)));

  // Pipe Sizing
  const pipeSuction = reqKw > 6 ? '7/8" (22mm)' : '5/8" (16mm)';
  const pipeLiquid = reqKw > 6 ? '1/2" (12mm)' : '3/8" (10mm)';

  // Monthly electricity running cost estimate (£/mo)
  const kwCostPerKwh = 0.28; // UK commercial electricity average £0.28/kWh
  const dailyKwh = reqKw * 0.65 * spec.operatingHours; // 65% duty cycle
  const estimatedRunningCostGbp = Math.round(dailyKwh * 30 * kwCostPerKwh);

  return {
    condensingUnit: {
      sku: condSku,
      model: condModel,
      manufacturer: condBrand,
      capacityKw: unitKw,
      refrigerant: isFreezer ? 'R449A / R404A' : 'R134a / R513A',
      electrical: '400V / 3Ph / 50Hz',
      price: condPrice,
      matchScore
    },
    evaporator: {
      sku: evapSku,
      model: evapModel,
      manufacturer: 'LU-VE / Kelvion',
      capacityKw: parseFloat((reqKw * 1.08).toFixed(2)),
      airFlowM3h: Math.round(engVolumeToAirflow(reqKw)),
      defrostType: isFreezer ? 'Electric Defrost Heaters' : 'Off-Cycle Air Defrost',
      price: evapPrice
    },
    controller: {
      sku: 'CC-CTRL-DIXELL-PRIME',
      model: 'Dixell XR60CX Digital Dual Sensor Controller',
      manufacturer: 'Emerson Dixell',
      description: 'Hygienic IP65 Touch Thermostat with HACCP Alarm Logging & RS485 Modbus',
      price: 240
    },
    expansionValve: isFreezer ? 'Danfoss TEX 2 Thermostatic Valve' : 'Danfoss TS 2 Orifice Valve',
    solenoidValve: 'Danfoss EVR 6 Cast Valve with 240V Coil',
    filterDrier: 'Danfoss DCL 163 Solid Core Drier',
    sightGlass: 'Danfoss SGI 12s Moisture Indicator',
    pipeSuction,
    pipeLiquid,
    estimatedRunningCostGbp,
    energyEfficiency: reqKw > 6 ? 'A++' : 'A+++'
  };
}

function engVolumeToAirflow(capacityKw: number): number {
  return capacityKw * 580;
}

/**
 * 4. Automatic Bill of Materials (BOM) Generator
 */
export function generateBOM(spec: RoomSpecInput, eng: EngineeringCalculations, equip: SelectedEquipment): BOMItem[] {
  const isFreezer = spec.operatingTemp < 0;

  const items: BOMItem[] = [
    {
      id: 'bom-1',
      sku: `PIR-PANEL-${spec.wallThickness}MM`,
      item: `Coldco Group Insulated Wall & Ceiling Panels (${spec.wallThickness}mm PIR)`,
      description: `High density PIR core, 0.5mm food-safe white steel finish, B-s1,d0 fire class`,
      category: 'Panels',
      manufacturer: 'Coldco Group Panels',
      qty: eng.panelQuantity,
      unit: 'sheets',
      unitPrice: spec.wallThickness * 0.65 + 42,
      discount: 5,
      vatRate: 20,
      cost: (spec.wallThickness * 0.65 + 42) * 0.70,
      margin: 30,
      lineTotal: 0,
      profit: 0
    },
    {
      id: 'bom-2',
      sku: `DOOR-${spec.doorType.toUpperCase().replace(/\s+/g, '-')}`,
      item: `Coldco Group Commercial ${spec.doorType} Refrigeration Door`,
      description: `${isFreezer ? 'Heated frame with threshold heater,' : ''} safety internal release handle, magnetic gasket`,
      category: 'Doors',
      manufacturer: 'Coldco Group Door Systems',
      qty: spec.doorQty,
      unit: 'set',
      unitPrice: isFreezer ? 1450 : 980,
      discount: 0,
      vatRate: 20,
      cost: isFreezer ? 1000 : 680,
      margin: 31,
      lineTotal: 0,
      profit: 0
    },
    {
      id: 'bom-3',
      sku: equip.condensingUnit.sku,
      item: `Condensing Unit: ${equip.condensingUnit.model}`,
      description: `Capacity ${equip.condensingUnit.capacityKw}kW, Refrigerant ${equip.condensingUnit.refrigerant}, Low Noise Acoustic Housing`,
      category: 'Condensing Units',
      manufacturer: equip.condensingUnit.manufacturer,
      qty: 1,
      unit: 'unit',
      unitPrice: equip.condensingUnit.price,
      discount: 8,
      vatRate: 20,
      cost: equip.condensingUnit.price * 0.72,
      margin: 28,
      lineTotal: 0,
      profit: 0
    },
    {
      id: 'bom-4',
      sku: equip.evaporator.sku,
      item: `Evaporator Unit: ${equip.evaporator.model}`,
      description: `${equip.evaporator.defrostType}, Airflow ${equip.evaporator.airFlowM3h} m3/h`,
      category: 'Evaporators',
      manufacturer: equip.evaporator.manufacturer,
      qty: 1,
      unit: 'unit',
      unitPrice: equip.evaporator.price,
      discount: 5,
      vatRate: 20,
      cost: equip.evaporator.price * 0.70,
      margin: 30,
      lineTotal: 0,
      profit: 0
    },
    {
      id: 'bom-5',
      sku: equip.controller.sku,
      item: equip.controller.model,
      description: equip.controller.description,
      category: 'Controllers',
      manufacturer: equip.controller.manufacturer,
      qty: 1,
      unit: 'pc',
      unitPrice: equip.controller.price,
      discount: 0,
      vatRate: 20,
      cost: 160,
      margin: 33,
      lineTotal: 0,
      profit: 0
    },
    {
      id: 'bom-6',
      sku: 'FLASHING-CORNER-ALU',
      item: 'Aluminium Internal & External Corner Profiles',
      description: 'White food-grade polyester coated 50x50mm angle flashing',
      category: 'Hardware',
      manufacturer: 'Coldco Group Hardware',
      qty: Math.ceil(eng.cornerProfiles),
      unit: 'meters',
      unitPrice: 8.50,
      discount: 0,
      vatRate: 20,
      cost: 5.50,
      margin: 35,
      lineTotal: 0,
      profit: 0
    },
    {
      id: 'bom-7',
      sku: 'SEALANT-SILICONE-FOOD',
      item: 'Food-Grade Anti-Fungal Silicone Sealant',
      description: 'Hygienic white sealant for panel joints and flashing edges',
      category: 'Sealants',
      manufacturer: 'Sika / Dow Corning',
      qty: eng.siliconeTubes,
      unit: 'tubes',
      unitPrice: 6.80,
      discount: 0,
      vatRate: 20,
      cost: 4.20,
      margin: 38,
      lineTotal: 0,
      profit: 0
    },
    {
      id: 'bom-8',
      sku: 'LIGHT-LED-IP65-COLD',
      item: 'Cold Room Waterproof LED Batten Light',
      description: 'IP65 Tri-Proof LED 40W 5000K suitable for sub-zero temperatures',
      category: 'Lighting',
      manufacturer: 'Coldco Group LED',
      qty: Math.max(2, Math.ceil(eng.floorArea / 12)),
      unit: 'units',
      unitPrice: 65.00,
      discount: 0,
      vatRate: 20,
      cost: 42.00,
      margin: 35,
      lineTotal: 0,
      profit: 0
    }
  ];

  if (isFreezer) {
    items.push({
      id: 'bom-9',
      sku: 'PRV-HEATED-VALVE',
      item: 'Heated Pressure Relief Valve (PRV)',
      description: 'Required for freezer rooms to balance room pressure during defrost cycles',
      category: 'Accessories',
      manufacturer: 'Gorman-Rupp / Danfoss',
      qty: 1,
      unit: 'pc',
      unitPrice: 185.00,
      discount: 0,
      vatRate: 20,
      cost: 120.00,
      margin: 35,
      lineTotal: 0,
      profit: 0
    });
  }

  // Calculate totals
  return items.map(item => {
    const discountedUnitPrice = item.unitPrice * (1 - item.discount / 100);
    const lineTotal = parseFloat((item.qty * discountedUnitPrice).toFixed(2));
    const lineCost = item.qty * item.cost;
    const profit = parseFloat((lineTotal - lineCost).toFixed(2));
    const margin = lineTotal > 0 ? parseFloat(((profit / lineTotal) * 100).toFixed(1)) : 0;

    return {
      ...item,
      lineTotal,
      profit,
      margin
    };
  });
}

/**
 * Standard calculation engine interfaces required by specification:
 * - calculatePanels()
 * - calculateHeatLoad()
 * - calculateEquipment()
 * - calculateBOM()
 * - calculateQuotation()
 */
export const calculatePanels = calculateEngineering;
export const calculateEquipment = selectEquipment;
export const calculateBOM = generateBOM;

export interface QuotationSummary {
  subtotal: number;
  vatAmount: number;
  grandTotal: number;
  totalCost: number;
  totalProfit: number;
  overallMargin: number;
}

export function calculateQuotation(items: BOMItem[], vatRatePercent: number = 20): QuotationSummary {
  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const totalCost = items.reduce((sum, item) => sum + item.cost * item.qty, 0);
  const totalProfit = subtotal - totalCost;
  const overallMargin = subtotal > 0 ? parseFloat(((totalProfit / subtotal) * 100).toFixed(1)) : 0;
  const vatAmount = parseFloat((subtotal * (vatRatePercent / 100)).toFixed(2));
  const grandTotal = parseFloat((subtotal + vatAmount).toFixed(2));

  return {
    subtotal: parseFloat(subtotal.toFixed(2)),
    vatAmount,
    grandTotal,
    totalCost: parseFloat(totalCost.toFixed(2)),
    totalProfit: parseFloat(totalProfit.toFixed(2)),
    overallMargin
  };
}


export interface CatalogVariantOption {
  sku: string;
  name: string;
  category: string;
  manufacturer: string;
  price: number;
  description: string;
}

export const CATALOG_VARIANTS: CatalogVariantOption[] = [
  // Condensing Units
  { sku: 'CC-CU-CHILL-3KW', name: 'Coldco Group Silent-Pack 3.5kW Chill Condensing Unit', category: 'Condensing Units', manufacturer: 'Copeland / Embraco', price: 1850.00, description: 'Single-phase R134a / R513A scroll condensing unit' },
  { sku: 'CC-CU-CHILL-5KW', name: 'Coldco Group Silent-Pack 5.0kW Medium-Temp Unit', category: 'Condensing Units', manufacturer: 'Copeland', price: 2450.00, description: 'Heavy-duty 5kW chiller unit for large volume cold stores' },
  { sku: 'CC-CU-FREEZ-7KW', name: 'Coldco Group Scroll Freeze-Pro 7.5kW Low-Temp Unit', category: 'Condensing Units', manufacturer: 'Copeland', price: 3800.00, description: 'Three-phase R404A/R449A deep freeze unit (-25°C)' },
  { sku: 'CC-CU-FREEZ-12KW', name: 'Coldco Group Industrial Twin-Compressor 12kW Low-Temp Pack', category: 'Condensing Units', manufacturer: 'Bitzer / Danfoss', price: 5900.00, description: 'Dual compressor pack with inverter control' },

  // Evaporators
  { sku: 'CC-EV-CHILL-STD', name: 'Coldco Group High Air Throw Slimline Evaporator Unit', category: 'Evaporators', manufacturer: 'LU-VE / Kelvion', price: 980.00, description: 'Off-cycle air defrost high throw evaporator' },
  { sku: 'CC-EV-FREEZ-ELECTRIC', name: 'Coldco Group Electric Defrost Heavy-Duty Evaporator', category: 'Evaporators', manufacturer: 'Guntner / LU-VE', price: 1450.00, description: 'Heavy-duty electric heater defrost freezer evaporator' },
  { sku: 'CC-EV-BLAST-FREEZE', name: 'Coldco Group Ultra-Speed Dual Discharge Blast Evaporator', category: 'Evaporators', manufacturer: 'Kelvion', price: 2890.00, description: 'High static pressure blast freezer cooling coil' },

  // PIR Insulation Panels
  { sku: 'PIR-PANEL-80MM', name: 'Coldco Group 80mm PIR Insulated Wall & Ceiling Panel', category: 'Panels', manufacturer: 'Coldco Group Panels', price: 94.00, description: 'High density PIR core, 0.5mm food-safe white steel finish' },
  { sku: 'PIR-PANEL-100MM', name: 'Coldco Group 100mm PIR Insulated Wall & Ceiling Panel', category: 'Panels', manufacturer: 'Coldco Group Panels', price: 107.00, description: 'Standard 100mm PIR panel, B-s1,d0 fire class' },
  { sku: 'PIR-PANEL-120MM', name: 'Coldco Group 120mm Heavy-Duty Deep Freeze Panel', category: 'Panels', manufacturer: 'Coldco Group Panels', price: 120.00, description: 'Low temperature 120mm PIR insulation panel' },
  { sku: 'PIR-PANEL-150MM', name: 'Coldco Group 150mm Ultra-Low Temperature PIR Panel', category: 'Panels', manufacturer: 'Coldco Group Panels', price: 145.00, description: '150mm PIR panel for blast freezers & cryogenic stores' },

  // Doors
  { sku: 'DOOR-HINGED-STD', name: 'Coldco Group Standard Hinged Refrigeration Door', category: 'Doors', manufacturer: 'Coldco Group Door Systems', price: 980.00, description: 'Safety internal release handle, magnetic gasket' },
  { sku: 'DOOR-SLIDING-HEAVY', name: 'Coldco Group Heavy-Duty Heated Sliding Freezer Door', category: 'Doors', manufacturer: 'Coldco Group Door Systems', price: 1850.00, description: 'Heated frame perimeter, safety bump rail, sliding track' },
  { sku: 'DOOR-ROLLUP-SPEED', name: 'Coldco Group High-Speed Automatic Insulated Roll-Up Door', category: 'Doors', manufacturer: 'Efaflex / ColdCo', price: 3400.00, description: 'Radar activated fast acting curtain door' },

  // Controllers
  { sku: 'CC-CTRL-DIXELL-PRIME', name: 'Dixell XR60CX Dual Sensor Digital Controller', category: 'Controllers', manufacturer: 'Emerson Dixell', price: 240.00, description: '2 NTC probe inputs, defrost & evaporator fan relays' },
  { sku: 'CC-CTRL-CAREL-ULTRACAP', name: 'Carel UltraCap Smart Cold Store Manager', category: 'Controllers', manufacturer: 'Carel', price: 420.00, description: 'Modbus RS485 internet connected smart cold store controller' },

  // Valves & Accessories
  { sku: 'VALVE-EXPANSION-DANFOSS', name: 'Danfoss Thermostatic Expansion Valve Kit', category: 'Valves & Line', manufacturer: 'Danfoss', price: 145.00, description: 'Matched orifice expansion valve assembly' },
  { sku: 'VALVE-SOLENOID-EVR', name: 'Danfoss EVR Solenoid Valve & Coil', category: 'Valves & Line', manufacturer: 'Danfoss', price: 95.00, description: 'Normally closed liquid line solenoid valve' },
  { sku: 'LIGHT-LED-IP65-COLD', name: 'Cold Room Waterproof LED Batten Light', category: 'Lighting', manufacturer: 'Coldco Group LED', price: 65.00, description: 'IP65 Tri-Proof LED 40W 5000K suitable for sub-zero temperatures' }
];
