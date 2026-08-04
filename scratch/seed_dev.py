import json

products = [
    # PANELS
    { 'id': 'prod-p80-2000', 'odooId': None, 'name': 'Coldco 80mm PIR Insulated Panel (1000x2000mm)', 'category': 'Panels', 'sku': 'PANEL-PIR-80-1000X2000', 'price': 97, 'currency': 'GBP', 'imageUrl': '/Panels.png', 'hsCode': '3921.13.10', 'stockQty': 420, 'createdAt': '2026-08-03T16:00:00.000Z' },
    { 'id': 'prod-p80-2300', 'odooId': None, 'name': 'Coldco 80mm PIR Insulated Panel (1000x2300mm)', 'category': 'Panels', 'sku': 'PANEL-PIR-80-1000X2300', 'price': 108, 'currency': 'GBP', 'imageUrl': '/Panels.png', 'hsCode': '3921.13.10', 'stockQty': 380, 'createdAt': '2026-08-03T16:00:00.000Z' },
    { 'id': 'prod-p80-2500', 'odooId': None, 'name': 'Coldco 80mm PIR Insulated Panel (1000x2500mm)', 'category': 'Panels', 'sku': 'PANEL-PIR-80-1000X2500', 'price': 118, 'currency': 'GBP', 'imageUrl': '/Panels.png', 'hsCode': '3921.13.10', 'stockQty': 350, 'createdAt': '2026-08-03T16:00:00.000Z' },
    { 'id': 'prod-p80-3000', 'odooId': None, 'name': 'Coldco 80mm PIR Insulated Panel (1000x3000mm)', 'category': 'Panels', 'sku': 'PANEL-PIR-80-1000X3000', 'price': 138, 'currency': 'GBP', 'imageUrl': '/Panels.png', 'hsCode': '3921.13.10', 'stockQty': 300, 'createdAt': '2026-08-03T16:00:00.000Z' },
    { 'id': 'prod-p80-4000', 'odooId': None, 'name': 'Coldco 80mm PIR Insulated Panel (1000x4000mm)', 'category': 'Panels', 'sku': 'PANEL-PIR-80-1000X4000', 'price': 178, 'currency': 'GBP', 'imageUrl': '/Panels.png', 'hsCode': '3921.13.10', 'stockQty': 250, 'createdAt': '2026-08-03T16:00:00.000Z' },
    { 'id': 'prod-p80-5000', 'odooId': None, 'name': 'Coldco 80mm PIR Insulated Panel (1000x5000mm)', 'category': 'Panels', 'sku': 'PANEL-PIR-80-1000X5000', 'price': 218, 'currency': 'GBP', 'imageUrl': '/Panels.png', 'hsCode': '3921.13.10', 'stockQty': 200, 'createdAt': '2026-08-03T16:00:00.000Z' },
    { 'id': 'prod-p80-5980', 'odooId': None, 'name': 'Coldco 80mm PIR Insulated Panel (1000x5980mm)', 'category': 'Panels', 'sku': 'PANEL-PIR-80-1000X5980', 'price': 258, 'currency': 'GBP', 'imageUrl': '/Panels.png', 'hsCode': '3921.13.10', 'stockQty': 150, 'createdAt': '2026-08-03T16:00:00.000Z' },
    { 'id': 'prod-p60', 'odooId': None, 'name': 'Coldco 60mm PIR Insulated Panels', 'category': 'Panels', 'sku': 'PIR-PANEL-60MM', 'price': 85, 'currency': 'GBP', 'imageUrl': '/Panels.png', 'hsCode': '3921.13.10', 'stockQty': 350, 'createdAt': '2026-08-03T16:00:00.000Z' },
    { 'id': 'prod-p100', 'odooId': None, 'name': 'Coldco 100mm PIR Insulated Panels', 'category': 'Panels', 'sku': 'PIR-PANEL-100MM', 'price': 110, 'currency': 'GBP', 'imageUrl': '/Panels.png', 'hsCode': '3921.13.10', 'stockQty': 450, 'createdAt': '2026-08-03T16:00:00.000Z' },
    { 'id': 'prod-p120', 'odooId': None, 'name': 'Coldco 120mm Heavy-Duty Deep Freeze Panel', 'category': 'Panels', 'sku': 'PIR-PANEL-120MM', 'price': 123, 'currency': 'GBP', 'imageUrl': '/Panels.png', 'hsCode': '3921.13.10', 'stockQty': 280, 'createdAt': '2026-08-03T16:00:00.000Z' },
    { 'id': 'prod-p150', 'odooId': None, 'name': 'Coldco 150mm Ultra Deep Freeze Panel', 'category': 'Panels', 'sku': 'PIR-PANEL-150MM', 'price': 142.5, 'currency': 'GBP', 'imageUrl': '/Panels.png', 'hsCode': '3921.13.10', 'stockQty': 190, 'createdAt': '2026-08-03T16:00:00.000Z' },

    # DOORS
    { 'id': 'prod-dh-std', 'odooId': None, 'name': 'Coldco Standard Hinged Cold Room Door', 'category': 'Doors', 'sku': 'DOOR-HINGED-STD', 'price': 980, 'currency': 'GBP', 'imageUrl': '/HingedDoors.png', 'hsCode': '7308.30.00', 'stockQty': 35, 'createdAt': '2026-08-03T16:00:00.000Z' },
    { 'id': 'prod-dh-htd', 'odooId': None, 'name': 'Coldco Heated Hinged Freezer Door', 'category': 'Doors', 'sku': 'DOOR-HINGED-HEATED', 'price': 1150, 'currency': 'GBP', 'imageUrl': '/HingedDoors.png', 'hsCode': '7308.30.00', 'stockQty': 22, 'createdAt': '2026-08-03T16:00:00.000Z' },
    { 'id': 'prod-ds-std', 'odooId': None, 'name': 'Coldco Heavy-Duty Sliding Cold Room Door', 'category': 'Doors', 'sku': 'DOOR-SLIDING-STD', 'price': 1250, 'currency': 'GBP', 'imageUrl': '/Sliding-Doors.png', 'hsCode': '7308.30.00', 'stockQty': 20, 'createdAt': '2026-08-03T16:00:00.000Z' },
    { 'id': 'prod-ds-htd', 'odooId': None, 'name': 'Coldco Heavy-Duty Heated Sliding Freezer Door', 'category': 'Doors', 'sku': 'DOOR-SLIDING-HEATED', 'price': 1450, 'currency': 'GBP', 'imageUrl': '/Sliding-Doors.png', 'hsCode': '7308.30.00', 'stockQty': 18, 'createdAt': '2026-08-03T16:00:00.000Z' },

    # SHELVING
    { 'id': 'prod-sh-9035', 'odooId': None, 'name': '4 Tiers Heavy Duty Wire Shelving 900x350xH1800', 'category': 'Shelving', 'sku': 'SHELF-4T-900X350', 'price': 145, 'currency': 'GBP', 'imageUrl': '/Wire-Shelving copy.png', 'hsCode': '7326.90.98', 'stockQty': 100, 'createdAt': '2026-08-03T16:00:00.000Z' },
    { 'id': 'prod-sh-9045', 'odooId': None, 'name': '4 Tiers Heavy Duty Wire Shelving 900x450xH1800', 'category': 'Shelving', 'sku': 'SHELF-4T-900X450', 'price': 165, 'currency': 'GBP', 'imageUrl': '/Wire-Shelving copy.png', 'hsCode': '7326.90.98', 'stockQty': 90, 'createdAt': '2026-08-03T16:00:00.000Z' },
    { 'id': 'prod-sh-1235', 'odooId': None, 'name': '4 Tiers Heavy Duty Wire Shelving 1200x350xH1800', 'category': 'Shelving', 'sku': 'SHELF-4T-1200X350', 'price': 175, 'currency': 'GBP', 'imageUrl': '/Wire-Shelving copy.png', 'hsCode': '7326.90.98', 'stockQty': 85, 'createdAt': '2026-08-03T16:00:00.000Z' },
    { 'id': 'prod-sh-1245', 'odooId': None, 'name': '4 Tiers Heavy Duty Wire Shelving 1200x450xH1800', 'category': 'Shelving', 'sku': 'SHELF-4T-1200X450', 'price': 195, 'currency': 'GBP', 'imageUrl': '/Wire-Shelving copy.png', 'hsCode': '7326.90.98', 'stockQty': 80, 'createdAt': '2026-08-03T16:00:00.000Z' },
    { 'id': 'prod-sh-1535', 'odooId': None, 'name': '4 Tiers Heavy Duty Wire Shelving 1500x350xH1800', 'category': 'Shelving', 'sku': 'SHELF-4T-1500X350', 'price': 215, 'currency': 'GBP', 'imageUrl': '/Wire-Shelving copy.png', 'hsCode': '7326.90.98', 'stockQty': 75, 'createdAt': '2026-08-03T16:00:00.000Z' },
    { 'id': 'prod-sh-1545', 'odooId': None, 'name': '4 Tiers Heavy Duty Wire Shelving 1500x450xH1800', 'category': 'Shelving', 'sku': 'SHELF-4T-1500X450', 'price': 235, 'currency': 'GBP', 'imageUrl': '/Wire-Shelving copy.png', 'hsCode': '7326.90.98', 'stockQty': 70, 'createdAt': '2026-08-03T16:00:00.000Z' },
    { 'id': 'prod-sh-1835', 'odooId': None, 'name': '4 Tiers Heavy Duty Wire Shelving 1800x350xH1800', 'category': 'Shelving', 'sku': 'SHELF-4T-1800X350', 'price': 255, 'currency': 'GBP', 'imageUrl': '/Wire-Shelving copy.png', 'hsCode': '7326.90.98', 'stockQty': 65, 'createdAt': '2026-08-03T16:00:00.000Z' },
    { 'id': 'prod-sh-1845', 'odooId': None, 'name': '4 Tiers Heavy Duty Wire Shelving 1800x450xH1800', 'category': 'Shelving', 'sku': 'SHELF-4T-1800X450', 'price': 275, 'currency': 'GBP', 'imageUrl': '/Wire-Shelving copy.png', 'hsCode': '7326.90.98', 'stockQty': 60, 'createdAt': '2026-08-03T16:00:00.000Z' },

    # MONOBLOCK CONDENSING UNITS (CHILLER +2C)
    { 'id': 'prod-mb-c050', 'odooId': None, 'name': 'Monoblock Chiller Unit COMBW-050-B1-M (1PH, 7m³)', 'category': 'Condensing Units', 'sku': 'COMBW-050-B1-M-1PH', 'price': 1650, 'currency': 'GBP', 'imageUrl': '/Mono-Block.png', 'hsCode': '8415.90.00', 'stockQty': 15, 'createdAt': '2026-08-03T16:00:00.000Z' },
    { 'id': 'prod-mb-c075', 'odooId': None, 'name': 'Monoblock Chiller Unit COMBW-075-B1-M (1PH, 9m³)', 'category': 'Condensing Units', 'sku': 'COMBW-075-B1-M-1PH', 'price': 1850, 'currency': 'GBP', 'imageUrl': '/Mono-Block.png', 'hsCode': '8415.90.00', 'stockQty': 14, 'createdAt': '2026-08-03T16:00:00.000Z' },
    { 'id': 'prod-mb-c100', 'odooId': None, 'name': 'Monoblock Chiller Unit COMBW-100-B1-M (1PH, 13m³)', 'category': 'Condensing Units', 'sku': 'COMBW-100-B1-M-1PH', 'price': 2100, 'currency': 'GBP', 'imageUrl': '/Mono-Block.png', 'hsCode': '8415.90.00', 'stockQty': 12, 'createdAt': '2026-08-03T16:00:00.000Z' },
    { 'id': 'prod-mb-c150', 'odooId': None, 'name': 'Monoblock Chiller Unit COMBW-150-B2-M (1PH, 21m³)', 'category': 'Condensing Units', 'sku': 'COMBW-150-B2-M-1PH', 'price': 2450, 'currency': 'GBP', 'imageUrl': '/Mono-Block.png', 'hsCode': '8415.90.00', 'stockQty': 10, 'createdAt': '2026-08-03T16:00:00.000Z' },
    { 'id': 'prod-mb-c200', 'odooId': None, 'name': 'Monoblock Chiller Unit COMBW-200-B2-M (1PH, 32m³)', 'category': 'Condensing Units', 'sku': 'COMBW-200-B2-M-1PH', 'price': 2950, 'currency': 'GBP', 'imageUrl': '/Mono-Block.png', 'hsCode': '8415.90.00', 'stockQty': 8, 'createdAt': '2026-08-03T16:00:00.000Z' },
    { 'id': 'prod-mb-c300', 'odooId': None, 'name': 'Monoblock Chiller Unit COMBW-300-B2-M (1PH, 48m³)', 'category': 'Condensing Units', 'sku': 'COMBW-300-B2-M-1PH', 'price': 3600, 'currency': 'GBP', 'imageUrl': '/Mono-Block.png', 'hsCode': '8415.90.00', 'stockQty': 6, 'createdAt': '2026-08-03T16:00:00.000Z' },

    # MONOBLOCK CONDENSING UNITS (FREEZER -20C)
    { 'id': 'prod-mb-f075', 'odooId': None, 'name': 'Monoblock Freezer Unit COMBW-075-B1-L (1PH, 4m³)', 'category': 'Condensing Units', 'sku': 'COMBW-075-B1-L-1PH', 'price': 2150, 'currency': 'GBP', 'imageUrl': '/Mono-Block.png', 'hsCode': '8415.90.00', 'stockQty': 12, 'createdAt': '2026-08-03T16:00:00.000Z' },
    { 'id': 'prod-mb-f100', 'odooId': None, 'name': 'Monoblock Freezer Unit COMBW-100-B1-L (1PH, 6m³)', 'category': 'Condensing Units', 'sku': 'COMBW-100-B1-L-1PH', 'price': 2450, 'currency': 'GBP', 'imageUrl': '/Mono-Block.png', 'hsCode': '8415.90.00', 'stockQty': 10, 'createdAt': '2026-08-03T16:00:00.000Z' },
    { 'id': 'prod-mb-f150b1', 'odooId': None, 'name': 'Monoblock Freezer Unit COMBW-150-B1-L (1PH, 11m³)', 'category': 'Condensing Units', 'sku': 'COMBW-150-B1-L-1PH', 'price': 2850, 'currency': 'GBP', 'imageUrl': '/Mono-Block.png', 'hsCode': '8415.90.00', 'stockQty': 8, 'createdAt': '2026-08-03T16:00:00.000Z' },
    { 'id': 'prod-mb-f150b2', 'odooId': None, 'name': 'Monoblock Freezer Unit COMBW-150-B2-L (1PH, 11m³)', 'category': 'Condensing Units', 'sku': 'COMBW-150-B2-L-1PH', 'price': 2950, 'currency': 'GBP', 'imageUrl': '/Mono-Block.png', 'hsCode': '8415.90.00', 'stockQty': 8, 'createdAt': '2026-08-03T16:00:00.000Z' },
    { 'id': 'prod-mb-f200', 'odooId': None, 'name': 'Monoblock Freezer Unit COMBW-200-B2-L (1PH, 20m³)', 'category': 'Condensing Units', 'sku': 'COMBW-200-B2-L-1PH', 'price': 3450, 'currency': 'GBP', 'imageUrl': '/Mono-Block.png', 'hsCode': '8415.90.00', 'stockQty': 6, 'createdAt': '2026-08-03T16:00:00.000Z' },
    { 'id': 'prod-mb-f300', 'odooId': None, 'name': 'Monoblock Freezer Unit COMBW-300-B2-L (1PH, 25m³)', 'category': 'Condensing Units', 'sku': 'COMBW-300-B2-L-1PH', 'price': 4200, 'currency': 'GBP', 'imageUrl': '/Mono-Block.png', 'hsCode': '8415.90.00', 'stockQty': 5, 'createdAt': '2026-08-03T16:00:00.000Z' },

    # APEX REMOTE CONDENSING UNITS
    { 'id': 'prod-cu-0050', 'odooId': None, 'name': 'Apex Medium Back Pressure Condensing Unit 0.5HP 1PH', 'category': 'Condensing Units', 'sku': 'COCUR-0050-B1-M-1PH', 'price': 1450, 'currency': 'GBP', 'imageUrl': '/Mono-Block.png', 'hsCode': '8415.90.00', 'stockQty': 10, 'createdAt': '2026-08-03T16:00:00.000Z' },
    { 'id': 'prod-cu-0100', 'odooId': None, 'name': 'Apex Medium Back Pressure Condensing Unit 1.0HP 1PH', 'category': 'Condensing Units', 'sku': 'COCUR-0100-B1-M-1PH', 'price': 1750, 'currency': 'GBP', 'imageUrl': '/Mono-Block.png', 'hsCode': '8415.90.00', 'stockQty': 10, 'createdAt': '2026-08-03T16:00:00.000Z' },
    { 'id': 'prod-cu-0200', 'odooId': None, 'name': 'Apex Medium Back Pressure Condensing Unit 2.0HP 1PH', 'category': 'Condensing Units', 'sku': 'COCUS-0200-B2-M-1PH', 'price': 2250, 'currency': 'GBP', 'imageUrl': '/Mono-Block.png', 'hsCode': '8415.90.00', 'stockQty': 8, 'createdAt': '2026-08-03T16:00:00.000Z' },
    { 'id': 'prod-cu-0300-3ph', 'odooId': None, 'name': 'Apex Medium Back Pressure Condensing Unit 3.0HP 3PH', 'category': 'Condensing Units', 'sku': 'COCUS-0300-B2-M-3PH', 'price': 3150, 'currency': 'GBP', 'imageUrl': '/Mono-Block.png', 'hsCode': '8415.90.00', 'stockQty': 6, 'createdAt': '2026-08-03T16:00:00.000Z' },

    # EVAPORATORS
    { 'id': 'prod-ev-1f', 'odooId': None, 'name': 'Coldco 1-Fan Slimline Commercial Evaporator', 'category': 'Evaporators', 'sku': 'EVAP-1F-SLIM', 'price': 780, 'currency': 'GBP', 'imageUrl': '/Evaporators_1F.png_202608031557.jpeg', 'hsCode': '8418.99.10', 'stockQty': 25, 'createdAt': '2026-08-03T16:00:00.000Z' },
    { 'id': 'prod-ev-2f', 'odooId': None, 'name': 'Coldco 2-Fan High-Efficiency Evaporator Unit', 'category': 'Evaporators', 'sku': 'EVAP-2F-MED', 'price': 1150, 'currency': 'GBP', 'imageUrl': '/Evaporators_2F.png_202608031556.jpeg', 'hsCode': '8418.99.10', 'stockQty': 20, 'createdAt': '2026-08-03T16:00:00.000Z' },
    { 'id': 'prod-ev-3f', 'odooId': None, 'name': 'Coldco 3-Fan Commercial Evaporator Cooler', 'category': 'Evaporators', 'sku': 'EVAP-3F-HEAVY', 'price': 1650, 'currency': 'GBP', 'imageUrl': '/Evaporators_3F.png_202608031556.jpeg', 'hsCode': '8418.99.10', 'stockQty': 15, 'createdAt': '2026-08-03T16:00:00.000Z' },
    { 'id': 'prod-ev-4f', 'odooId': None, 'name': 'Coldco 4-Fan Industrial Deep Freeze Evaporator', 'category': 'Evaporators', 'sku': 'EVAP-4F-INDUSTRIAL', 'price': 2250, 'currency': 'GBP', 'imageUrl': '/Evaporators_4F.png_202608031558.jpeg', 'hsCode': '8418.99.10', 'stockQty': 12, 'createdAt': '2026-08-03T16:00:00.000Z' },

    # CONTROLLERS & ACCESSORIES
    { 'id': 'prod-ctrl-dixell', 'odooId': None, 'name': 'Dixell XR60CX Dual Sensor Digital Controller', 'category': 'Controllers', 'sku': 'CC-CTRL-DIXELL-PRIME', 'price': 240, 'currency': 'GBP', 'imageUrl': '/Mono-Block.png', 'hsCode': '9032.10.00', 'stockQty': 85, 'createdAt': '2026-08-03T16:00:00.000Z' },
    { 'id': 'prod-ctrl-carel', 'odooId': None, 'name': 'Carel PNEUMOS Smart Touch Controller', 'category': 'Controllers', 'sku': 'CC-CTRL-CAREL-SMART', 'price': 290, 'currency': 'GBP', 'imageUrl': '/Mono-Block.png', 'hsCode': '9032.10.00', 'stockQty': 60, 'createdAt': '2026-08-03T16:00:00.000Z' },
    { 'id': 'prod-acc-pipe', 'odooId': None, 'name': 'Insulated Copper Refrigeration Pipe (5/8" & 3/8")', 'category': 'Accessories', 'sku': 'COPPER-PIPE-SET', 'price': 18.5, 'currency': 'GBP', 'imageUrl': '/Mono-Block.png', 'hsCode': '7411.10.10', 'stockQty': 500, 'createdAt': '2026-08-03T16:00:00.000Z' },
    { 'id': 'prod-acc-sealant', 'odooId': None, 'name': 'Food-Grade Anti-Fungal Silicone Sealant', 'category': 'Accessories', 'sku': 'SEALANT-SILICONE-FOOD', 'price': 6.8, 'currency': 'GBP', 'imageUrl': '/Mono-Block.png', 'hsCode': '3214.10.10', 'stockQty': 600, 'createdAt': '2026-08-03T16:00:00.000Z' },
    { 'id': 'prod-acc-light', 'odooId': None, 'name': 'IP65 Waterproof Sub-Zero LED Batten Light', 'category': 'Accessories', 'sku': 'LIGHT-LED-IP65-COLD', 'price': 65, 'currency': 'GBP', 'imageUrl': '/Mono-Block.png', 'hsCode': '9405.11.00', 'stockQty': 140, 'createdAt': '2026-08-03T16:00:00.000Z' },
]

with open('prisma/dev.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

data['products'] = products

with open('prisma/dev.json', 'w', encoding='utf-8') as f:
    json.dump(data, f, indent=2)

print(f'Successfully updated dev.json with {len(products)} catalogue products.')
