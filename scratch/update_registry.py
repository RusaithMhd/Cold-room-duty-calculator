content = '''/**
 * Master Product Catalog & Variant Registry
 * Version 2.0 - Coldco Group Engineering Suite
 */

export interface CatalogProduct {
  sku: string;
  item: string;
  category: 'Panels' | 'Doors' | 'Condensing Unit' | 'Evaporator' | 'Shelving' | 'Controller' | 'Electrical' | 'Piping' | 'Accessories';
  brand: string;
  variant: string;
  costPrice: number;
  unitPrice: number;
  unit: string;
  spec: string;
  stockStatus: 'In Stock' | 'Lead Time 2 Days' | 'Lead Time 3 Days' | 'Lead Time 5 Days';
  imageUrl?: string;
}

export const MASTER_PRODUCT_CATALOG: CatalogProduct[] = [
  // 1. PANELS (PIR INSULATION) - COLDCO CATALOGUE PAGE 4 & 5
  {
    sku: 'PANEL-PIR-80-1000X2000',
    item: 'Coldco 80mm PIR Insulated Panel (1000x2000mm)',
    category: 'Panels',
    brand: 'Coldco PIR',
    variant: '1000x2000x80mm',
    costPrice: 68.00,
    unitPrice: 97.00,
    unit: 'sheets',
    spec: '80mm PIR Flat Finish • EN 14509 Standard • High Thermal Efficiency',
    stockStatus: 'In Stock',
    imageUrl: '/Panels.png'
  },
  {
    sku: 'PANEL-PIR-80-1000X2300',
    item: 'Coldco 80mm PIR Insulated Panel (1000x2300mm)',
    category: 'Panels',
    brand: 'Coldco PIR',
    variant: '1000x2300x80mm',
    costPrice: 75.00,
    unitPrice: 108.00,
    unit: 'sheets',
    spec: '80mm PIR Flat Finish • EN 14509 Standard • High Thermal Efficiency',
    stockStatus: 'In Stock',
    imageUrl: '/Panels.png'
  },
  {
    sku: 'PANEL-PIR-80-1000X2500',
    item: 'Coldco 80mm PIR Insulated Panel (1000x2500mm)',
    category: 'Panels',
    brand: 'Coldco PIR',
    variant: '1000x2500x80mm',
    costPrice: 82.00,
    unitPrice: 118.00,
    unit: 'sheets',
    spec: '80mm PIR Flat Finish • EN 14509 Standard • High Thermal Efficiency',
    stockStatus: 'In Stock',
    imageUrl: '/Panels.png'
  },
  {
    sku: 'PANEL-PIR-80-1000X3000',
    item: 'Coldco 80mm PIR Insulated Panel (1000x3000mm)',
    category: 'Panels',
    brand: 'Coldco PIR',
    variant: '1000x3000x80mm',
    costPrice: 96.00,
    unitPrice: 138.00,
    unit: 'sheets',
    spec: '80mm PIR Flat Finish • EN 14509 Standard • High Thermal Efficiency',
    stockStatus: 'In Stock',
    imageUrl: '/Panels.png'
  },
  {
    sku: 'PANEL-PIR-80-1000X4000',
    item: 'Coldco 80mm PIR Insulated Panel (1000x4000mm)',
    category: 'Panels',
    brand: 'Coldco PIR',
    variant: '1000x4000x80mm',
    costPrice: 124.00,
    unitPrice: 178.00,
    unit: 'sheets',
    spec: '80mm PIR Flat Finish • EN 14509 Standard • High Thermal Efficiency',
    stockStatus: 'In Stock',
    imageUrl: '/Panels.png'
  },
  {
    sku: 'PANEL-PIR-80-1000X5000',
    item: 'Coldco 80mm PIR Insulated Panel (1000x5000mm)',
    category: 'Panels',
    brand: 'Coldco PIR',
    variant: '1000x5000x80mm',
    costPrice: 152.00,
    unitPrice: 218.00,
    unit: 'sheets',
    spec: '80mm PIR Flat Finish • EN 14509 Standard • High Thermal Efficiency',
    stockStatus: 'In Stock',
    imageUrl: '/Panels.png'
  },
  {
    sku: 'PANEL-PIR-80-1000X5980',
    item: 'Coldco 80mm PIR Insulated Panel (1000x5980mm)',
    category: 'Panels',
    brand: 'Coldco PIR',
    variant: '1000x5980x80mm',
    costPrice: 180.00,
    unitPrice: 258.00,
    unit: 'sheets',
    spec: '80mm PIR Flat Finish • EN 14509 Standard • High Thermal Efficiency',
    stockStatus: 'In Stock',
    imageUrl: '/Panels.png'
  },
  {
    sku: 'PIR-60MM',
    item: 'Coldco 60mm PIR Insulated Panels',
    category: 'Panels',
    brand: 'Kingspan / Hemsec',
    variant: '60mm PIR',
    costPrice: 65.00,
    unitPrice: 85.00,
    unit: 'sheets',
    spec: '60mm PIR • U=0.366 W/m²K • Food Safe White Laminate',
    stockStatus: 'In Stock',
    imageUrl: '/Panels.png'
  },
  {
    sku: 'PIR-100MM',
    item: 'Coldco 100mm PIR Insulated Panels',
    category: 'Panels',
    brand: 'Kingspan / Hemsec',
    variant: '100mm PIR',
    costPrice: 88.00,
    unitPrice: 110.00,
    unit: 'sheets',
    spec: '100mm PIR • U=0.220 W/m²K • Standard Chiller/Freezer',
    stockStatus: 'In Stock',
    imageUrl: '/Panels.png'
  },
  {
    sku: 'PIR-120MM',
    item: 'Coldco 120mm PIR Insulated Panels',
    category: 'Panels',
    brand: 'Kingspan / Hemsec',
    variant: '120mm PIR',
    costPrice: 98.00,
    unitPrice: 123.00,
    unit: 'sheets',
    spec: '120mm PIR • U=0.183 W/m²K • Deep Freezer Specification',
    stockStatus: 'In Stock',
    imageUrl: '/Panels.png'
  },
  {
    sku: 'PIR-150MM',
    item: 'Coldco 150mm PIR Insulated Panels',
    category: 'Panels',
    brand: 'Kingspan Deep Freeze',
    variant: '150mm PIR',
    costPrice: 115.00,
    unitPrice: 142.50,
    unit: 'sheets',
    spec: '150mm PIR • U=0.146 W/m²K • Ultra Deep Freeze Core',
    stockStatus: 'In Stock',
    imageUrl: '/Panels.png'
  },

  // 2. DOORS - COLDCO CATALOGUE PAGE 6
  {
    sku: 'DOOR-HINGED-STD',
    item: 'Coldco Standard Hinged Cold Room Door',
    category: 'Doors',
    brand: 'Coldco Hygienic',
    variant: 'Standard Hinged',
    costPrice: 680.00,
    unitPrice: 980.00,
    unit: 'set',
    spec: 'Hygienic Gasket • Frame Included • Keyed Latch Release',
    stockStatus: 'In Stock',
    imageUrl: '/HingedDoors.png'
  },
  {
    sku: 'DOOR-HINGED-HEATED',
    item: 'Coldco Heated Hinged Freezer Door',
    category: 'Doors',
    brand: 'Coldco Hygienic',
    variant: 'Heated Hinged',
    costPrice: 820.00,
    unitPrice: 1150.00,
    unit: 'set',
    spec: '230V Perimeter Heater Wire • Anti-Condensation Gasket',
    stockStatus: 'In Stock',
    imageUrl: '/HingedDoors.png'
  },
  {
    sku: 'DOOR-SLIDING-STD',
    item: 'Coldco Heavy-Duty Sliding Cold Room Door',
    category: 'Doors',
    brand: 'Coldco Industrial',
    variant: 'Standard Sliding',
    costPrice: 890.00,
    unitPrice: 1250.00,
    unit: 'set',
    spec: 'Anodized Aluminium Track • Heavy Duty Counterweight',
    stockStatus: 'In Stock',
    imageUrl: '/Sliding-Doors.png'
  },
  {
    sku: 'DOOR-SLIDING-HEATED',
    item: 'Coldco Heavy-Duty Heated Sliding Freezer Door',
    category: 'Doors',
    brand: 'Coldco Industrial',
    variant: 'Heated Sliding',
    costPrice: 1000.00,
    unitPrice: 1450.00,
    unit: 'set',
    spec: 'Heated Frame & Sill • Automatic Track Lowering Mechanism',
    stockStatus: 'In Stock',
    imageUrl: '/Sliding-Doors.png'
  },

  // 3. WIRE SHELVING - COLDCO CATALOGUE PAGE 7
  {
    sku: 'SHELF-4T-900X350',
    item: '4 Tiers Heavy Duty Wire Shelving 900x350xH1800',
    category: 'Shelving',
    brand: 'Coldco Steel',
    variant: '900x350x1800mm',
    costPrice: 100.00,
    unitPrice: 145.00,
    unit: 'unit',
    spec: 'Galvanized Steel • 4-Tier Free-Standing • 10cm Groove Height Marking',
    stockStatus: 'In Stock',
    imageUrl: '/Wire-Shelving copy.png'
  },
  {
    sku: 'SHELF-4T-900X450',
    item: '4 Tiers Heavy Duty Wire Shelving 900x450xH1800',
    category: 'Shelving',
    brand: 'Coldco Steel',
    variant: '900x450x1800mm',
    costPrice: 115.00,
    unitPrice: 165.00,
    unit: 'unit',
    spec: 'Galvanized Steel • 4-Tier Free-Standing • 10cm Groove Height Marking',
    stockStatus: 'In Stock',
    imageUrl: '/Wire-Shelving copy.png'
  },
  {
    sku: 'SHELF-4T-1200X350',
    item: '4 Tiers Heavy Duty Wire Shelving 1200x350xH1800',
    category: 'Shelving',
    brand: 'Coldco Steel',
    variant: '1200x350x1800mm',
    costPrice: 120.00,
    unitPrice: 175.00,
    unit: 'unit',
    spec: 'Galvanized Steel • 4-Tier Free-Standing • 10cm Groove Height Marking',
    stockStatus: 'In Stock',
    imageUrl: '/Wire-Shelving copy.png'
  },
  {
    sku: 'SHELF-4T-1200X450',
    item: '4 Tiers Heavy Duty Wire Shelving 1200x450xH1800',
    category: 'Shelving',
    brand: 'Coldco Steel',
    variant: '1200x450x1800mm',
    costPrice: 135.00,
    unitPrice: 195.00,
    unit: 'unit',
    spec: 'Galvanized Steel • 4-Tier Free-Standing • 10cm Groove Height Marking',
    stockStatus: 'In Stock',
    imageUrl: '/Wire-Shelving copy.png'
  },
  {
    sku: 'SHELF-4T-1500X350',
    item: '4 Tiers Heavy Duty Wire Shelving 1500x350xH1800',
    category: 'Shelving',
    brand: 'Coldco Steel',
    variant: '1500x350x1800mm',
    costPrice: 150.00,
    unitPrice: 215.00,
    unit: 'unit',
    spec: 'Galvanized Steel • 4-Tier Free-Standing • 10cm Groove Height Marking',
    stockStatus: 'In Stock',
    imageUrl: '/Wire-Shelving copy.png'
  },
  {
    sku: 'SHELF-4T-1500X450',
    item: '4 Tiers Heavy Duty Wire Shelving 1500x450xH1800',
    category: 'Shelving',
    brand: 'Coldco Steel',
    variant: '1500x450x1800mm',
    costPrice: 165.00,
    unitPrice: 235.00,
    unit: 'unit',
    spec: 'Galvanized Steel • 4-Tier Free-Standing • 10cm Groove Height Marking',
    stockStatus: 'In Stock',
    imageUrl: '/Wire-Shelving copy.png'
  },
  {
    sku: 'SHELF-4T-1800X350',
    item: '4 Tiers Heavy Duty Wire Shelving 1800x350xH1800',
    category: 'Shelving',
    brand: 'Coldco Steel',
    variant: '1800x350x1800mm',
    costPrice: 180.00,
    unitPrice: 255.00,
    unit: 'unit',
    spec: 'Galvanized Steel • 4-Tier Free-Standing • 10cm Groove Height Marking',
    stockStatus: 'In Stock',
    imageUrl: '/Wire-Shelving copy.png'
  },
  {
    sku: 'SHELF-4T-1800X450',
    item: '4 Tiers Heavy Duty Wire Shelving 1800x450xH1800',
    category: 'Shelving',
    brand: 'Coldco Steel',
    variant: '1800x450x1800mm',
    costPrice: 195.00,
    unitPrice: 275.00,
    unit: 'unit',
    spec: 'Galvanized Steel • 4-Tier Free-Standing • 10cm Groove Height Marking',
    stockStatus: 'In Stock',
    imageUrl: '/Wire-Shelving copy.png'
  },

  // 4. MONOBLOCK CONDENSING UNITS (+2°C & -20°C) - COLDCO CATALOGUE PAGE 9
  {
    sku: 'COMBW-050-B1-M-1PH',
    item: 'Monoblock Chiller Unit COMBW-050-B1-M (1PH, 7m³)',
    category: 'Condensing Unit',
    brand: 'ColdCo Monoblock',
    variant: 'Chiller 7m³',
    costPrice: 1150.00,
    unitPrice: 1650.00,
    unit: 'unit',
    spec: 'Wall-Mounted Monoblock • +2°C Operating Temp • 7m³ Volume Capacity',
    stockStatus: 'In Stock',
    imageUrl: '/Mono-Block.png'
  },
  {
    sku: 'COMBW-075-B1-M-1PH',
    item: 'Monoblock Chiller Unit COMBW-075-B1-M (1PH, 9m³)',
    category: 'Condensing Unit',
    brand: 'ColdCo Monoblock',
    variant: 'Chiller 9m³',
    costPrice: 1290.00,
    unitPrice: 1850.00,
    unit: 'unit',
    spec: 'Wall-Mounted Monoblock • +2°C Operating Temp • 9m³ Volume Capacity',
    stockStatus: 'In Stock',
    imageUrl: '/Mono-Block.png'
  },
  {
    sku: 'COMBW-100-B1-M-1PH',
    item: 'Monoblock Chiller Unit COMBW-100-B1-M (1PH, 13m³)',
    category: 'Condensing Unit',
    brand: 'ColdCo Monoblock',
    variant: 'Chiller 13m³',
    costPrice: 1470.00,
    unitPrice: 2100.00,
    unit: 'unit',
    spec: 'Wall-Mounted Monoblock • +2°C Operating Temp • 13m³ Volume Capacity',
    stockStatus: 'In Stock',
    imageUrl: '/Mono-Block.png'
  },
  {
    sku: 'COMBW-150-B2-M-1PH',
    item: 'Monoblock Chiller Unit COMBW-150-B2-M (1PH, 21m³)',
    category: 'Condensing Unit',
    brand: 'ColdCo Monoblock',
    variant: 'Chiller 21m³',
    costPrice: 1715.00,
    unitPrice: 2450.00,
    unit: 'unit',
    spec: 'Wall-Mounted Monoblock • +2°C Operating Temp • 21m³ Volume Capacity',
    stockStatus: 'In Stock',
    imageUrl: '/Mono-Block.png'
  },
  {
    sku: 'COMBW-200-B2-M-1PH',
    item: 'Monoblock Chiller Unit COMBW-200-B2-M (1PH, 32m³)',
    category: 'Condensing Unit',
    brand: 'ColdCo Monoblock',
    variant: 'Chiller 32m³',
    costPrice: 2065.00,
    unitPrice: 2950.00,
    unit: 'unit',
    spec: 'Wall-Mounted Monoblock • +2°C Operating Temp • 32m³ Volume Capacity',
    stockStatus: 'In Stock',
    imageUrl: '/Mono-Block.png'
  },
  {
    sku: 'COMBW-300-B2-M-1PH',
    item: 'Monoblock Chiller Unit COMBW-300-B2-M (1PH, 48m³)',
    category: 'Condensing Unit',
    brand: 'ColdCo Monoblock',
    variant: 'Chiller 48m³',
    costPrice: 2520.00,
    unitPrice: 3600.00,
    unit: 'unit',
    spec: 'Wall-Mounted Monoblock • +2°C Operating Temp • 48m³ Volume Capacity',
    stockStatus: 'In Stock',
    imageUrl: '/Mono-Block.png'
  },
  {
    sku: 'COMBW-075-B1-L-1PH',
    item: 'Monoblock Freezer Unit COMBW-075-B1-L (1PH, 4m³)',
    category: 'Condensing Unit',
    brand: 'ColdCo Monoblock',
    variant: 'Freezer 4m³',
    costPrice: 1500.00,
    unitPrice: 2150.00,
    unit: 'unit',
    spec: 'Wall-Mounted Monoblock • -20°C Operating Temp • 4m³ Volume Capacity',
    stockStatus: 'In Stock',
    imageUrl: '/Mono-Block.png'
  },
  {
    sku: 'COMBW-100-B1-L-1PH',
    item: 'Monoblock Freezer Unit COMBW-100-B1-L (1PH, 6m³)',
    category: 'Condensing Unit',
    brand: 'ColdCo Monoblock',
    variant: 'Freezer 6m³',
    costPrice: 1715.00,
    unitPrice: 2450.00,
    unit: 'unit',
    spec: 'Wall-Mounted Monoblock • -20°C Operating Temp • 6m³ Volume Capacity',
    stockStatus: 'In Stock',
    imageUrl: '/Mono-Block.png'
  },
  {
    sku: 'COMBW-150-B2-L-1PH',
    item: 'Monoblock Freezer Unit COMBW-150-B2-L (1PH, 11m³)',
    category: 'Condensing Unit',
    brand: 'ColdCo Monoblock',
    variant: 'Freezer 11m³',
    costPrice: 2065.00,
    unitPrice: 2950.00,
    unit: 'unit',
    spec: 'Wall-Mounted Monoblock • -20°C Operating Temp • 11m³ Volume Capacity',
    stockStatus: 'In Stock',
    imageUrl: '/Mono-Block.png'
  },
  {
    sku: 'COMBW-200-B2-L-1PH',
    item: 'Monoblock Freezer Unit COMBW-200-B2-L (1PH, 20m³)',
    category: 'Condensing Unit',
    brand: 'ColdCo Monoblock',
    variant: 'Freezer 20m³',
    costPrice: 2415.00,
    unitPrice: 3450.00,
    unit: 'unit',
    spec: 'Wall-Mounted Monoblock • -20°C Operating Temp • 20m³ Volume Capacity',
    stockStatus: 'In Stock',
    imageUrl: '/Mono-Block.png'
  },
  {
    sku: 'COMBW-300-B2-L-1PH',
    item: 'Monoblock Freezer Unit COMBW-300-B2-L (1PH, 25m³)',
    category: 'Condensing Unit',
    brand: 'ColdCo Monoblock',
    variant: 'Freezer 25m³',
    costPrice: 2940.00,
    unitPrice: 4200.00,
    unit: 'unit',
    spec: 'Wall-Mounted Monoblock • -20°C Operating Temp • 25m³ Volume Capacity',
    stockStatus: 'In Stock',
    imageUrl: '/Mono-Block.png'
  },

  // 5. APEX & VPACK REMOTE CONDENSING UNITS - COLDCO CATALOGUE PAGE 10 & 11
  {
    sku: 'COCUR-0050-B1-M-1PH',
    item: 'Apex Medium Back Pressure Condensing Unit 0.5HP 1PH',
    category: 'Condensing Unit',
    brand: 'ColdCo Apex',
    variant: '0.5HP 1PH',
    costPrice: 1015.00,
    unitPrice: 1450.00,
    unit: 'unit',
    spec: 'Wall-Mounted Remote • Medium Back Pressure • Low Noise',
    stockStatus: 'In Stock',
    imageUrl: '/Mono-Block.png'
  },
  {
    sku: 'COCUR-0100-B1-M-1PH',
    item: 'Apex Medium Back Pressure Condensing Unit 1.0HP 1PH',
    category: 'Condensing Unit',
    brand: 'ColdCo Apex',
    variant: '1.0HP 1PH',
    costPrice: 1225.00,
    unitPrice: 1750.00,
    unit: 'unit',
    spec: 'Wall-Mounted Remote • Medium Back Pressure • Low Noise',
    stockStatus: 'In Stock',
    imageUrl: '/Mono-Block.png'
  },
  {
    sku: 'COCUS-0200-B2-M-1PH',
    item: 'Apex Medium Back Pressure Condensing Unit 2.0HP 1PH',
    category: 'Condensing Unit',
    brand: 'ColdCo Apex',
    variant: '2.0HP 1PH',
    costPrice: 1575.00,
    unitPrice: 2250.00,
    unit: 'unit',
    spec: 'Wall-Mounted Remote • Medium Back Pressure • Low Noise',
    stockStatus: 'In Stock',
    imageUrl: '/Mono-Block.png'
  },
  {
    sku: 'COCUS-0300-B2-M-3PH',
    item: 'Apex Medium Back Pressure Condensing Unit 3.0HP 3PH',
    category: 'Condensing Unit',
    brand: 'ColdCo Apex',
    variant: '3.0HP 3PH',
    costPrice: 2205.00,
    unitPrice: 3150.00,
    unit: 'unit',
    spec: 'Wall-Mounted Remote • 3-Phase Medium Back Pressure • High Duty',
    stockStatus: 'In Stock',
    imageUrl: '/Mono-Block.png'
  },
  {
    sku: 'VPACK-REMOTE-W09',
    item: 'ColdCo VPACK Remote Condensing Unit w/ Controller',
    category: 'Condensing Unit',
    brand: 'ColdCo VPACK',
    variant: 'VPACK W09',
    costPrice: 2660.00,
    unitPrice: 3800.00,
    unit: 'unit',
    spec: 'Preset Fan-Speed Controller • Main Safety Switch • Quiet Residential Use',
    stockStatus: 'Lead Time 2 Days',
    imageUrl: '/Mono-Block.png'
  },

  // 6. EVAPORATOR UNITS - COLDCO CATALOGUE PAGE 12
  {
    sku: 'EVAP-1F-SLIM',
    item: 'Coldco 1-Fan Slimline Commercial Evaporator',
    category: 'Evaporator',
    brand: 'ColdCo Coolers',
    variant: '1-Fan Slimline',
    costPrice: 546.00,
    unitPrice: 780.00,
    unit: 'unit',
    spec: 'High Air Throw • Slimline Ceiling Mount • Electric Defrost',
    stockStatus: 'In Stock',
    imageUrl: '/Evaporators_1F.png_202608031557.jpeg'
  },
  {
    sku: 'EVAP-2F-MED',
    item: 'Coldco 2-Fan High-Efficiency Evaporator Unit',
    category: 'Evaporator',
    brand: 'ColdCo Coolers',
    variant: '2-Fan Medium',
    costPrice: 805.00,
    unitPrice: 1150.00,
    unit: 'unit',
    spec: 'Dual Fan Air Cooler • Electric Defrost Heaters • Heavy Duty Fin Pitch',
    stockStatus: 'In Stock',
    imageUrl: '/Evaporators_2F.png_202608031556.jpeg'
  },
  {
    sku: 'EVAP-3F-HEAVY',
    item: 'Coldco 3-Fan Commercial Evaporator Cooler',
    category: 'Evaporator',
    brand: 'ColdCo Coolers',
    variant: '3-Fan Heavy',
    costPrice: 1155.00,
    unitPrice: 1650.00,
    unit: 'unit',
    spec: 'Triple Fan Cooler • Rapid Defrost • Commercial Cold Rooms',
    stockStatus: 'In Stock',
    imageUrl: '/Evaporators_3F.png_202608031556.jpeg'
  },
  {
    sku: 'EVAP-4F-INDUSTRIAL',
    item: 'Coldco 4-Fan Industrial Deep Freeze Evaporator',
    category: 'Evaporator',
    brand: 'ColdCo Coolers',
    variant: '4-Fan Industrial',
    costPrice: 1575.00,
    unitPrice: 2250.00,
    unit: 'unit',
    spec: 'Quad Fan Industrial Unit • Deep Freeze Specification • High Velocity Airflow',
    stockStatus: 'In Stock',
    imageUrl: '/Evaporators_4F.png_202608031558.jpeg'
  },

  // 7. CONTROLLERS & ACCESSORIES
  {
    sku: 'CC-CTRL-DIXELL-PRIME',
    item: 'Dixell XR60CX Dual Sensor Digital Controller',
    category: 'Controller',
    brand: 'Emerson Dixell',
    variant: 'XR60CX Prime',
    costPrice: 160.00,
    unitPrice: 240.00,
    unit: 'unit',
    spec: 'Dual NTC Probes • Defrost & Fan Management • RS485 Serial Port',
    stockStatus: 'In Stock',
    imageUrl: '/Mono-Block.png'
  },
  {
    sku: 'CC-CTRL-CAREL-SMART',
    item: 'Carel PNEUMOS Smart Touch Controller',
    category: 'Controller',
    brand: 'Carel Italia',
    variant: 'Pneumos Touch',
    costPrice: 195.00,
    unitPrice: 290.00,
    unit: 'unit',
    spec: 'Color Touch Display • HACCP Logging • Modbus Protocol',
    stockStatus: 'In Stock',
    imageUrl: '/Mono-Block.png'
  },
  {
    sku: 'COPPER-PIPE-SET',
    item: 'Insulated Copper Refrigeration Pipe (5/8" & 3/8")',
    category: 'Piping',
    brand: 'Halcor / Mueller',
    variant: '5/8 x 3/8 Set',
    costPrice: 12.00,
    unitPrice: 18.50,
    unit: 'meters',
    spec: 'Seamless Copper Tubing • Pre-Insulated UV Resistance • R448A/R449A Approved',
    stockStatus: 'In Stock',
    imageUrl: '/Mono-Block.png'
  },
  {
    sku: 'SEALANT-SILICONE-FOOD',
    item: 'Food-Grade Anti-Fungal Silicone Sealant',
    category: 'Accessories',
    brand: 'Sika / Everbuild',
    variant: '310ml Cartridge',
    costPrice: 4.20,
    unitPrice: 6.80,
    unit: 'tubes',
    spec: 'Food Safe Compliance • Mold Inhibitor • Temp Range -40°C to +120°C',
    stockStatus: 'In Stock',
    imageUrl: '/Mono-Block.png'
  },
  {
    sku: 'LIGHT-LED-IP65-COLD',
    item: 'IP65 Waterproof Sub-Zero LED Batten Light',
    category: 'Electrical',
    brand: 'Coldco Luminaire',
    variant: '5ft 40W LED',
    costPrice: 42.00,
    unitPrice: 65.00,
    unit: 'unit',
    spec: 'IP65 Rated • Polycarbonate Diffuser • Instant On at -30°C',
    stockStatus: 'In Stock',
    imageUrl: '/Mono-Block.png'
  }
];
'''

with open('src/core/catalog/product-registry.ts', 'w', encoding='utf-8') as f:
    f.write(content)
print("Updated product-registry.ts successfully.")
