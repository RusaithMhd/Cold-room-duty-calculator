'use me';
'use client';

import React, { useState, useMemo } from 'react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ColdRoomVisualizer from '@/components/visualizer/ColdRoomVisualizer';
import InteractiveBOMBuilder from '@/components/cpq/InteractiveBOMBuilder';
import CostSummaryCards from '@/components/cpq/CostSummaryCards';
import {
  calculateRoom,
  calculatePanels,
  calculateHeatLoad,
  calculateEquipment,
  calculateMaterials,
  calculateLabour,
  calculateCosts,
  calculateQuotation,
  MaterialItem
} from '@/core/engineering/services';
import {
  Building2,
  Thermometer,
  Zap,
  Cpu,
  Package,
  DollarSign,
  FileText,
  Printer,
  Share2,
  CheckCircle2,
  Sparkles,
  ChevronDown,
  ChevronUp,
  X,
  ArrowUpDown,
  ShieldCheck
} from 'lucide-react';

// Product Catalog Database for Instant Product Swapping
const CATALOG_REPLACEMENTS: Record<string, Array<{ sku: string; item: string; brand: string; cost: number; price: number; spec: string; imageUrl?: string }>> = {
  'Condensing Unit': [
    { sku: 'COCUR-0050-B1-M-1PH', item: 'ColdCo Apex Medium Back Unit 0.50HP (1PH)', brand: 'ColdCo Apex', cost: 1015, price: 1450, spec: '0.50 HP • R449A • 230V 1Ph', imageUrl: '/Apex-Condensing-unit.png' },
    { sku: 'COCUR-0067-B1-M-1PH', item: 'ColdCo Apex Medium Back Unit 0.67HP (1PH)', brand: 'ColdCo Apex', cost: 1106, price: 1580, spec: '0.67 HP • R449A • 230V 1Ph', imageUrl: '/Apex-Condensing-unit.png' },
    { sku: 'COCUR-0100-B1-M-1PH', item: 'ColdCo Apex Medium Back Unit 1.00HP (1PH)', brand: 'ColdCo Apex', cost: 1225, price: 1750, spec: '1.00 HP • R449A • 230V 1Ph', imageUrl: '/Apex-Condensing-unit.png' },
    { sku: 'COCUR-0113-B1-M-1PH', item: 'ColdCo Apex Medium Back Unit 1.13HP (1PH)', brand: 'ColdCo Apex', cost: 1323, price: 1890, spec: '1.13 HP • R449A • 230V 1Ph', imageUrl: '/Apex-Condensing-unit.png' },
    { sku: 'COCUR-0150-B1-M-1PH', item: 'ColdCo Apex Medium Back Unit 1.50HP (1PH)', brand: 'ColdCo Apex', cost: 1435, price: 2050, spec: '1.50 HP • R449A • 230V 1Ph', imageUrl: '/Apex-Condensing-unit.png' },
    { sku: 'COCUS-0200-B2-M-1PH', item: 'ColdCo Apex Medium Back Unit 2.00HP (1PH)', brand: 'ColdCo Apex', cost: 1575, price: 2250, spec: '2.00 HP • R449A • 230V 1Ph', imageUrl: '/Apex-Condensing-unit.png' },
    { sku: 'COCUS-0250-B2-M-1PH', item: 'ColdCo Apex Medium Back Unit 2.50HP (1PH)', brand: 'ColdCo Apex', cost: 1736, price: 2480, spec: '2.50 HP • R449A • 230V 1Ph', imageUrl: '/Apex-Condensing-unit.png' },
    { sku: 'COCUS-0300-B2-M-1PH', item: 'ColdCo Apex Medium Back Unit 3.00HP (1PH)', brand: 'ColdCo Apex', cost: 1995, price: 2850, spec: '3.00 HP • R449A • 230V 1Ph', imageUrl: '/Apex-Condensing-unit.png' },
    { sku: 'COCUS-0350-B2-M-1PH', item: 'ColdCo Apex Medium Back Unit 3.50HP (1PH)', brand: 'ColdCo Apex', cost: 2205, price: 3150, spec: '3.50 HP • R449A • 230V 1Ph', imageUrl: '/Apex-Condensing-unit.png' },
    { sku: 'COCUS-0400-B3-M-1PH', item: 'ColdCo Apex Medium Back Unit 4.00HP (1PH)', brand: 'ColdCo Apex', cost: 2415, price: 3450, spec: '4.00 HP • R449A • 230V 1Ph', imageUrl: '/Apex-Condensing-unit.png' },
    { sku: 'COCUS-0200-B2-M-3PH', item: 'ColdCo Apex Medium Back Unit 2.00HP (3PH)', brand: 'ColdCo Apex 3PH', cost: 1645, price: 2350, spec: '2.00 HP • 3-Phase 400V', imageUrl: '/Apex-Condensing-unit.png' },
    { sku: 'COCUS-0300-B2-M-3PH', item: 'ColdCo Apex Medium Back Unit 3.00HP (3PH)', brand: 'ColdCo Apex 3PH', cost: 2205, price: 3150, spec: '3.00 HP • 3-Phase 400V', imageUrl: '/Apex-Condensing-unit.png' },
    { sku: 'COCUS-0400-B3-M-3PH', item: 'ColdCo Apex Medium Back Unit 4.00HP (3PH)', brand: 'ColdCo Apex 3PH', cost: 2555, price: 3650, spec: '4.00 HP • 3-Phase 400V', imageUrl: '/Apex-Condensing-unit.png' },
    { sku: 'COCUS-0600-B3-M-3PH', item: 'ColdCo Apex Medium Back Unit 6.00HP (3PH)', brand: 'ColdCo Apex 3PH', cost: 3395, price: 4850, spec: '6.00 HP • 3-Phase 400V', imageUrl: '/Apex-Condensing-unit.png' }
  ],
  'Condensing Units': [
    { sku: 'COCUR-0050-B1-M-1PH', item: 'ColdCo Apex Medium Back Unit 0.50HP (1PH)', brand: 'ColdCo Apex', cost: 1015, price: 1450, spec: '0.50 HP • R449A • 230V 1Ph', imageUrl: '/Apex-Condensing-unit.png' },
    { sku: 'COCUR-0067-B1-M-1PH', item: 'ColdCo Apex Medium Back Unit 0.67HP (1PH)', brand: 'ColdCo Apex', cost: 1106, price: 1580, spec: '0.67 HP • R449A • 230V 1Ph', imageUrl: '/Apex-Condensing-unit.png' },
    { sku: 'COCUR-0100-B1-M-1PH', item: 'ColdCo Apex Medium Back Unit 1.00HP (1PH)', brand: 'ColdCo Apex', cost: 1225, price: 1750, spec: '1.00 HP • R449A • 230V 1Ph', imageUrl: '/Apex-Condensing-unit.png' },
    { sku: 'COCUR-0113-B1-M-1PH', item: 'ColdCo Apex Medium Back Unit 1.13HP (1PH)', brand: 'ColdCo Apex', cost: 1323, price: 1890, spec: '1.13 HP • R449A • 230V 1Ph', imageUrl: '/Apex-Condensing-unit.png' },
    { sku: 'COCUR-0150-B1-M-1PH', item: 'ColdCo Apex Medium Back Unit 1.50HP (1PH)', brand: 'ColdCo Apex', cost: 1435, price: 2050, spec: '1.50 HP • R449A • 230V 1Ph', imageUrl: '/Apex-Condensing-unit.png' },
    { sku: 'COCUS-0200-B2-M-1PH', item: 'ColdCo Apex Medium Back Unit 2.00HP (1PH)', brand: 'ColdCo Apex', cost: 1575, price: 2250, spec: '2.00 HP • R449A • 230V 1Ph', imageUrl: '/Apex-Condensing-unit.png' },
    { sku: 'COCUS-0250-B2-M-1PH', item: 'ColdCo Apex Medium Back Unit 2.50HP (1PH)', brand: 'ColdCo Apex', cost: 1736, price: 2480, spec: '2.50 HP • R449A • 230V 1Ph', imageUrl: '/Apex-Condensing-unit.png' },
    { sku: 'COCUS-0300-B2-M-1PH', item: 'ColdCo Apex Medium Back Unit 3.00HP (1PH)', brand: 'ColdCo Apex', cost: 1995, price: 2850, spec: '3.00 HP • R449A • 230V 1Ph', imageUrl: '/Apex-Condensing-unit.png' },
    { sku: 'COCUS-0350-B2-M-1PH', item: 'ColdCo Apex Medium Back Unit 3.50HP (1PH)', brand: 'ColdCo Apex', cost: 2205, price: 3150, spec: '3.50 HP • R449A • 230V 1Ph', imageUrl: '/Apex-Condensing-unit.png' },
    { sku: 'COCUS-0400-B3-M-1PH', item: 'ColdCo Apex Medium Back Unit 4.00HP (1PH)', brand: 'ColdCo Apex', cost: 2415, price: 3450, spec: '4.00 HP • R449A • 230V 1Ph', imageUrl: '/Apex-Condensing-unit.png' },
    { sku: 'COCUS-0200-B2-M-3PH', item: 'ColdCo Apex Medium Back Unit 2.00HP (3PH)', brand: 'ColdCo Apex 3PH', cost: 1645, price: 2350, spec: '2.00 HP • 3-Phase 400V', imageUrl: '/Apex-Condensing-unit.png' },
    { sku: 'COCUS-0300-B2-M-3PH', item: 'ColdCo Apex Medium Back Unit 3.00HP (3PH)', brand: 'ColdCo Apex 3PH', cost: 2205, price: 3150, spec: '3.00 HP • 3-Phase 400V', imageUrl: '/Apex-Condensing-unit.png' },
    { sku: 'COCUS-0400-B3-M-3PH', item: 'ColdCo Apex Medium Back Unit 4.00HP (3PH)', brand: 'ColdCo Apex 3PH', cost: 2555, price: 3650, spec: '4.00 HP • 3-Phase 400V', imageUrl: '/Apex-Condensing-unit.png' },
    { sku: 'COCUS-0600-B3-M-3PH', item: 'ColdCo Apex Medium Back Unit 6.00HP (3PH)', brand: 'ColdCo Apex 3PH', cost: 3395, price: 4850, spec: '6.00 HP • 3-Phase 400V', imageUrl: '/Apex-Condensing-unit.png' }
  ],
  'Evaporator': [
    { sku: 'COEVB-1.2/4.9M-F1B-M-1PH', item: 'COEVB 1.2kW High Efficiency Box Evaporator (1-Fan, 4.0mm)', brand: 'ColdCo COEVB', cost: 385, price: 550, spec: '1.2 kW (-10°C) • 1-Fan 1600 m³/h', imageUrl: '/Evaporators_1F.png_202608031557.jpeg' },
    { sku: 'COEVB-1.7/7.3M-F1C-M-1PH', item: 'COEVB 1.7kW High Efficiency Box Evaporator (1-Fan, 4.0mm)', brand: 'ColdCo COEVB', cost: 434, price: 620, spec: '1.7 kW (-10°C) • 1-Fan 1400 m³/h', imageUrl: '/Evaporators_1F.png_202608031557.jpeg' },
    { sku: 'COEVB-2.0/9.7M-F1D-M-1PH', item: 'COEVB 2.0kW High Efficiency Box Evaporator (1-Fan, 4.0mm)', brand: 'ColdCo COEVB', cost: 483, price: 690, spec: '2.0 kW (-10°C) • 1-Fan 1200 m³/h', imageUrl: '/Evaporators_1F.png_202608031557.jpeg' },
    { sku: 'COEVB-3.3/14.6M-F2C-M-1PH', item: 'COEVB 3.3kW High Efficiency Box Evaporator (2-Fan, 4.0mm)', brand: 'ColdCo COEVB', cost: 686, price: 980, spec: '3.3 kW (-10°C) • 2-Fan 2800 m³/h', imageUrl: '/Evaporators_2F.png_202608031556.jpeg' },
    { sku: 'COEVB-4.0/19.5M-F2D-M-1PH', item: 'COEVB 4.0kW High Efficiency Box Evaporator (2-Fan, 4.0mm)', brand: 'ColdCo COEVB', cost: 770, price: 1100, spec: '4.0 kW (-10°C) • 2-Fan 2400 m³/h', imageUrl: '/Evaporators_2F.png_202608031556.jpeg' },
    { sku: 'COEVB-4.9/21.9M-F3C-M-1PH', item: 'COEVB 4.9kW High Efficiency Box Evaporator (3-Fan, 4.0mm)', brand: 'ColdCo COEVB', cost: 980, price: 1400, spec: '4.9 kW (-10°C) • 3-Fan 4200 m³/h', imageUrl: '/Evaporators_3F.png_202608031556.jpeg' },
    { sku: 'COEVB-6.0/29.2M-F3D-M-1PH', item: 'COEVB 6.0kW High Efficiency Box Evaporator (3-Fan, 4.0mm)', brand: 'ColdCo COEVB', cost: 1120, price: 1600, spec: '6.0 kW (-10°C) • 3-Fan 3600 m³/h', imageUrl: '/Evaporators_3F.png_202608031556.jpeg' },
    { sku: 'COEVB-8.4/41.3M-F4D-M-1PH', item: 'COEVB 8.4kW High Efficiency Box Evaporator (4-Fan, 4.0mm)', brand: 'ColdCo COEVB', cost: 1470, price: 2100, spec: '8.4 kW (-10°C) • 4-Fan 4800 m³/h', imageUrl: '/Evaporators_4F.png_202608031558.jpeg' },
    { sku: 'COEVB-0.74/3.3M-F1B-L-1PH', item: 'COEVB 0.74kW Freezer Box Evaporator (1-Fan, 6.0mm)', brand: 'ColdCo COEVB', cost: 406, price: 580, spec: '0.74 kW (-25°C) • 1-Fan 1680 m³/h', imageUrl: '/Evaporators_1F.png_202608031557.jpeg' },
    { sku: 'COEVB-1.4/8.0M-F1E-L-1PH', item: 'COEVB 1.4kW Freezer Box Evaporator (1-Fan, 6.0mm)', brand: 'ColdCo COEVB', cost: 546, price: 780, spec: '1.4 kW (-25°C) • 1-Fan 1200 m³/h', imageUrl: '/Evaporators_1F.png_202608031557.jpeg' },
    { sku: 'COEVB-2.4/13.4M-F2D-L-1PH', item: 'COEVB 2.4kW Freezer Box Evaporator (2-Fan, 6.0mm)', brand: 'ColdCo COEVB', cost: 805, price: 1150, spec: '2.4 kW (-25°C) • 2-Fan 2760 m³/h', imageUrl: '/Evaporators_2F.png_202608031556.jpeg' },
    { sku: 'COEVB-3.8/20.1M-F3D-L-1PH', item: 'COEVB 3.8kW Freezer Box Evaporator (3-Fan, 6.0mm)', brand: 'ColdCo COEVB', cost: 1155, price: 1650, spec: '3.8 kW (-25°C) • 3-Fan 4140 m³/h', imageUrl: '/Evaporators_3F.png_202608031556.jpeg' },
    { sku: 'COEVB-5.3/28.4M-F4D-L-1PH', item: 'COEVB 5.3kW Freezer Box Evaporator (4-Fan, 6.0mm)', brand: 'ColdCo COEVB', cost: 1505, price: 2150, spec: '5.3 kW (-25°C) • 4-Fan 5520 m³/h', imageUrl: '/Evaporators_4F.png_202608031558.jpeg' }
  ],
  'Panels': [
    { sku: 'PIR-80MM', item: 'Coldco 80mm PIR Insulated Panels', brand: 'Kingspan / Hemsec', cost: 82, price: 97, spec: '80mm PIR • U=0.275 W/m²K', imageUrl: '/Panels.png' },
    { sku: 'PIR-100MM', item: 'Coldco 100mm PIR Insulated Panels', brand: 'Kingspan / Hemsec', cost: 95, price: 110, spec: '100mm PIR • U=0.220 W/m²K', imageUrl: '/Panels.png' },
    { sku: 'PIR-120MM', item: 'Coldco 120mm PIR Insulated Panels', brand: 'Kingspan / Hemsec', cost: 108, price: 123, spec: '120mm PIR • U=0.183 W/m²K', imageUrl: '/Panels.png' },
    { sku: 'PIR-150MM', item: 'Coldco 150mm PIR Insulated Panels', brand: 'Kingspan Deep Freeze', cost: 127.5, price: 142.5, spec: '150mm PIR • U=0.146 W/m²K', imageUrl: '/Panels.png' }
  ]
};

export default function ThreePanelEngineeringWorkspace() {
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showQuotationModal, setShowQuotationModal] = useState(false);
  const [swapModalTarget, setSwapModalTarget] = useState<MaterialItem | null>(null);

  // 1. Client & Project Info
  const [projectRef, setProjectRef] = useState('PRJ-2026-0001');
  const [companyName, setCompanyName] = useState('Apex Cold Logistics Ltd');
  const [contactName, setContactName] = useState('David Miller');
  const [email, setEmail] = useState('d.miller@apexcold.co.uk');
  const [phone, setPhone] = useState('+44 20 7946 0912');
  const [siteLocation, setSiteLocation] = useState('London, UK');

  // 2. Essential Room Inputs
  const [roomType, setRoomType] = useState<'Chiller' | 'Freezer'>('Chiller');
  const [length, setLength] = useState(4.0);
  const [width, setWidth] = useState(3.0);
  const [height, setHeight] = useState(2.6);
  const [operatingTemp, setOperatingTemp] = useState(2);
  const [ambientTemp, setAmbientTemp] = useState(32);
  const [doorType, setDoorType] = useState('Hinged');
  const [doorQty, setDoorQty] = useState(1);

  // 3. Commercial & Financial Parameters (Editable Overrides)
  const [installationDays, setInstallationDays] = useState<number | undefined>(undefined);
  const [engineersCountOverride, setEngineersCountOverride] = useState<number | undefined>(undefined);
  const [dailyRatePerEngineer, setDailyRatePerEngineer] = useState<number | undefined>(undefined);
  const [customLabourSellingPrice, setCustomLabourSellingPrice] = useState<number | undefined>(undefined);
  const [transportCost, setTransportCost] = useState<number | undefined>(undefined);
  const [transportSellingPrice, setTransportSellingPrice] = useState<number | undefined>(undefined);
  const [vatRatePercent, setVatRatePercent] = useState<number>(20);

  // 4. Mobile Priority Layout Tab Navigation
  const [mobileTab, setMobileTab] = useState<'all' | 'config' | 'visualizer' | 'equipment'>('all');

  // Auto-calculated PIR Panel Thickness recommendation based on temperature regime
  const autoWallThickness = useMemo(() => {
    if (operatingTemp <= -18) return 120;
    if (operatingTemp <= 0) return 100;
    return 80;
  }, [operatingTemp]);

  // E-Signature
  const [signature, setSignature] = useState('');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // ----------------------------------------------------
  // REAL-TIME REACTIVE ENGINE (0ms Delay Execution)
  // ----------------------------------------------------

  const roomCalc = useMemo(() => calculateRoom({ length, width, height, doorQty }), [length, width, height, doorQty]);
  const panelsCalc = useMemo(() => calculatePanels(roomCalc, { wallThicknessMm: autoWallThickness, roomType }), [roomCalc, autoWallThickness, roomType]);
  const heatCalc = useMemo(() => calculateHeatLoad(roomCalc, { operatingTempC: operatingTemp, ambientTempC: ambientTemp, wallThicknessMm: autoWallThickness, isFreezer: roomType === 'Freezer' }), [roomCalc, operatingTemp, ambientTemp, autoWallThickness, roomType]);
  const equipmentCalc = useMemo(() => calculateEquipment(heatCalc, roomType === 'Freezer'), [heatCalc, roomType]);

  // BOM Materials (Supports CPQ inline pricing, discounts & substitutions)
  const [customMaterials, setCustomMaterials] = useState<MaterialItem[] | null>(null);

  const baseMaterials = useMemo(() => calculateMaterials(roomCalc, panelsCalc, equipmentCalc, roomType === 'Freezer'), [roomCalc, panelsCalc, equipmentCalc, roomType]);
  const activeMaterials = customMaterials || baseMaterials;

  const labourCalc = useMemo(
    () =>
      calculateLabour(roomCalc, {
        installationDays,
        engineersCount: engineersCountOverride,
        dailyRatePerEngineerGbp: dailyRatePerEngineer,
        labourSellingPriceOverride: customLabourSellingPrice,
        transportCostOverride: transportCost,
        transportSellingPriceOverride: transportSellingPrice
      }),
    [
      roomCalc,
      installationDays,
      engineersCountOverride,
      dailyRatePerEngineer,
      customLabourSellingPrice,
      transportCost,
      transportSellingPrice
    ]
  );

  const costCalc = useMemo(() => calculateCosts(activeMaterials, labourCalc, vatRatePercent), [activeMaterials, labourCalc, vatRatePercent]);
  const quotationDoc = useMemo(() => calculateQuotation(projectRef, { companyName, contactName, email, phone, siteLocation }, roomCalc, heatCalc, equipmentCalc, activeMaterials, costCalc), [projectRef, companyName, contactName, email, phone, siteLocation, roomCalc, heatCalc, equipmentCalc, activeMaterials, costCalc]);

  // Product Swap Handler
  const handleSwapProduct = (targetId: string, replacement: { sku: string; item: string; cost: number; price: number }) => {
    const updated = activeMaterials.map(m => {
      if (m.id !== targetId) return m;
      const disc = m.discountPct || 0;
      const effectivePrice = replacement.price * (1 - disc / 100);
      return {
        ...m,
        sku: replacement.sku,
        item: replacement.item,
        unitCost: replacement.cost,
        unitPrice: replacement.price,
        lineTotal: parseFloat((m.qty * effectivePrice).toFixed(2))
      };
    });
    setCustomMaterials(updated);
    setSwapModalTarget(null);
    showToast(`Substituted product with ${replacement.item}`);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 selection:bg-[#145E36] selection:text-white pb-28 lg:pb-12">
      <Navbar />

      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed top-20 right-4 sm:right-6 z-50 bg-[#145E36] text-white px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2 text-xs font-bold animate-fade-in">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main 3-Panel Engineering Workspace */}
      <main className="max-w-[1480px] mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-5">

        {/* Minimal Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-slate-200/80 p-4 sm:p-5 rounded-2xl sm:rounded-3xl shadow-xs">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-[#145E36]/10 text-[#145E36] flex items-center justify-center font-bold shrink-0">
              <Zap className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-base sm:text-lg font-black text-slate-900 tracking-tight truncate">Cold Room Duty & Heat Load Calculator</h1>
                <span className="text-[10px] font-extrabold uppercase text-[#145E36] bg-[#145E36]/10 px-2 py-0.5 rounded-full shrink-0">ColdCo Suite v2.0</span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5 truncate">Project: <span className="font-mono font-bold text-slate-800">{projectRef}</span> • Client: <span className="font-semibold text-slate-800">{companyName}</span></p>
            </div>
          </div>

          <button
            onClick={() => setShowQuotationModal(true)}
            className="w-full sm:w-auto px-5 py-2.5 bg-[#145E36] hover:bg-[#0E4226] active:bg-[#092B19] text-white rounded-xl text-xs font-bold shadow-xs flex items-center justify-center gap-2 transition cursor-pointer shrink-0"
          >
            <FileText className="h-4 w-4" /> Generate 1-Click Quote
          </button>
        </div>

        {/* Mobile Responsive Step Switcher Segment Bar (Visible on screens < lg) */}
        <div className="flex lg:hidden bg-slate-200/80 p-1 rounded-2xl gap-1 overflow-x-auto border border-slate-300/70 sticky top-16 z-30 backdrop-blur-md shadow-xs">
          <button
            onClick={() => setMobileTab('all')}
            className={`flex-1 min-w-[70px] py-2 px-2 rounded-xl text-[11px] font-black transition cursor-pointer text-center whitespace-nowrap ${
              mobileTab === 'all' ? 'bg-[#145E36] text-white shadow-xs' : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            All Panels
          </button>
          <button
            onClick={() => setMobileTab('config')}
            className={`flex-1 min-w-[85px] py-2 px-2 rounded-xl text-[11px] font-black transition cursor-pointer text-center whitespace-nowrap ${
              mobileTab === 'config' ? 'bg-[#145E36] text-white shadow-xs' : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            1. Config
          </button>
          <button
            onClick={() => setMobileTab('visualizer')}
            className={`flex-1 min-w-[85px] py-2 px-2 rounded-xl text-[11px] font-black transition cursor-pointer text-center whitespace-nowrap ${
              mobileTab === 'visualizer' ? 'bg-[#145E36] text-white shadow-xs' : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            2. 3D Room
          </button>
          <button
            onClick={() => setMobileTab('equipment')}
            className={`flex-1 min-w-[95px] py-2 px-2 rounded-xl text-[11px] font-black transition cursor-pointer text-center whitespace-nowrap ${
              mobileTab === 'equipment' ? 'bg-[#145E36] text-white shadow-xs' : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            3. Hardware
          </button>
        </div>

        {/* THREE-PANEL WORKSPACE GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">

          {/* PANEL 1: LEFT PANEL - ESSENTIAL ROOM CONFIGURATION (3 Cols) */}
          <div className={`lg:col-span-3 bg-white border border-slate-200/80 p-4 sm:p-5 rounded-2xl sm:rounded-3xl shadow-xs space-y-5 ${
            mobileTab !== 'all' && mobileTab !== 'config' ? 'hidden lg:block' : 'block'
          }`}>
            <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
              <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <Thermometer className="h-4 w-4 text-[#145E36]" /> Room Configuration
              </h2>
              <span className="text-[10px] font-bold uppercase text-slate-400">Step 1</span>
            </div>

            {/* Essential Inputs Only */}
            <div className="space-y-4 text-xs">
              {/* Regime Selection */}
              <div>
                <label className="font-bold text-slate-700 block mb-1.5">Regime Type</label>
                <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl border border-slate-200/80">
                  <button
                    type="button"
                    onClick={() => {
                      setRoomType('Chiller');
                      setOperatingTemp(2);
                    }}
                    className={`py-2 rounded-lg text-xs font-extrabold transition cursor-pointer ${roomType === 'Chiller' ? 'bg-white text-[#145E36] shadow-xs' : 'text-slate-600 hover:text-slate-900'
                      }`}
                  >
                    Chiller (+2°C)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRoomType('Freezer');
                      setOperatingTemp(-20);
                    }}
                    className={`py-2 rounded-lg text-xs font-extrabold transition cursor-pointer ${roomType === 'Freezer' ? 'bg-[#145E36] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                      }`}
                  >
                    Freezer (-20°C)
                  </button>
                </div>
              </div>

              {/* Dimensions Input */}
              <div className="space-y-2.5 pt-1">
                <label className="font-bold text-slate-700 block">Dimensions (Meters)</label>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold block mb-1">Length</span>
                    <input
                      type="number"
                      step="0.1"
                      inputMode="decimal"
                      value={length}
                      onChange={(e) => setLength(parseFloat(e.target.value) || 1)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-slate-900 font-extrabold text-sm focus:outline-none focus:border-[#145E36]"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold block mb-1">Width</span>
                    <input
                      type="number"
                      step="0.1"
                      inputMode="decimal"
                      value={width}
                      onChange={(e) => setWidth(parseFloat(e.target.value) || 1)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-slate-900 font-extrabold text-sm focus:outline-none focus:border-[#145E36]"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold block mb-1">Height</span>
                    <input
                      type="number"
                      step="0.1"
                      inputMode="decimal"
                      value={height}
                      onChange={(e) => setHeight(parseFloat(e.target.value) || 1)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-slate-900 font-extrabold text-sm focus:outline-none focus:border-[#145E36]"
                    />
                  </div>
                </div>
              </div>

              {/* Temperatures */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Target Temp (°C)</label>
                  <input
                    type="number"
                    inputMode="decimal"
                    value={operatingTemp}
                    onChange={(e) => setOperatingTemp(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-bold focus:outline-none focus:border-[#145E36]"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Ambient (°C)</label>
                  <input
                    type="number"
                    inputMode="decimal"
                    value={ambientTemp}
                    onChange={(e) => setAmbientTemp(parseFloat(e.target.value) || 30)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-bold focus:outline-none focus:border-[#145E36]"
                  />
                </div>
              </div>

              {/* Door Configuration */}
              <div>
                <label className="font-bold text-slate-700 block mb-1">Door Specification</label>
                <select
                  value={doorType}
                  onChange={(e) => setDoorType(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-bold focus:outline-none focus:border-[#145E36]"
                >
                  <option value="Hinged">Standard Hinged Door</option>
                  <option value="Sliding">Heated Sliding Door</option>
                </select>
              </div>

              {/* Auto Recommendation Rationale Badge */}
              <div className="p-3 rounded-2xl bg-[#145E36]/5 border border-[#145E36]/15 space-y-1">
                <span className="text-[10px] font-extrabold uppercase text-[#145E36] flex items-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5" /> Auto PIR Thickness: {autoWallThickness}mm
                </span>
                <p className="text-[11px] text-slate-600 leading-snug">
                  Automatically selected for {operatingTemp}°C operating temperature to optimize thermal envelope (U = {heatCalc.uValueWPerM2K} W/m²K).
                </p>
              </div>
            </div>
          </div>

          {/* PANEL 2: CENTER PANEL - INTERACTIVE ROOM VISUALIZATION (5 Cols) */}
          <div className={`lg:col-span-5 bg-white border border-slate-200/80 p-4 sm:p-5 rounded-2xl sm:rounded-3xl shadow-xs space-y-4 ${
            mobileTab !== 'all' && mobileTab !== 'visualizer' ? 'hidden lg:block' : 'block'
          }`}>
            <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
              <div>
                <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <Package className="h-4 w-4 text-[#145E36]" /> Interactive Room Visualizer
                </h2>
                <p className="text-[11px] text-slate-500 mt-0.5">Real-time CAD render • {length}m × {width}m × {height}m ({roomCalc.roomVolume} m³)</p>
              </div>
              <span className="text-xs font-bold font-mono text-[#145E36] bg-[#145E36]/10 px-2.5 py-1 rounded-lg">
                {panelsCalc.panelSheetsCount} PIR Sheets
              </span>
            </div>

            {/* 2D/3D Canvas Visualizer */}
            <ColdRoomVisualizer
              lengthMeters={length}
              widthMeters={width}
              heightMeters={height}
              doorType={doorType}
              doorQty={doorQty}
              wallThicknessMm={autoWallThickness}
              operatingTemp={operatingTemp}
            />

            {/* Surface Area Breakdown Grid */}
            <div className="grid grid-cols-3 gap-2 text-center text-xs pt-1">
              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                <span className="text-slate-400 block text-[10px]">Net Wall Area</span>
                <span className="font-bold text-slate-800 text-sm mt-0.5 block">{roomCalc.netWallArea} m²</span>
              </div>
              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                <span className="text-slate-400 block text-[10px]">Ceiling / Floor</span>
                <span className="font-bold text-slate-800 text-sm mt-0.5 block">{roomCalc.ceilingArea} m²</span>
              </div>
              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                <span className="text-slate-400 block text-[10px]">Room Perimeter</span>
                <span className="font-bold text-slate-800 text-sm mt-0.5 block">{roomCalc.perimeter} m</span>
              </div>
            </div>
          </div>

          {/* PANEL 3: RIGHT PANEL - LIVE ENGINEERING SUMMARY & CPQ (4 Cols) */}
          <div className={`lg:col-span-4 space-y-4 ${
            mobileTab !== 'all' && mobileTab !== 'equipment' ? 'hidden lg:block' : 'block'
          }`}>

            {/* PRIORITY 1: HERO METRICS (Cooling Capacity & Total Installed Cost) */}
            <div className="bg-[#145E36] text-white p-5 sm:p-6 rounded-2xl sm:rounded-3xl shadow-md space-y-4">
              <div className="flex justify-between items-start border-b border-white/15 pb-4">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-200 block">Required Cooling Power</span>
                  <div className="text-3xl sm:text-4xl font-black tracking-tight mt-0.5">{heatCalc.requiredCapacityKw} kW</div>
                  <span className="text-xs font-mono text-emerald-100 block mt-1">{heatCalc.requiredCapacityBtu.toLocaleString()} BTU/h • {heatCalc.requiredCapacityTR} TR</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-200 block">Total Installed Cost</span>
                  <div className="text-2xl sm:text-3xl font-black mt-0.5">£{costCalc.grandTotalGbp.toLocaleString()}</div>
                  <span className="text-[10px] text-emerald-200 block mt-1">Incl 20% UK VAT</span>
                </div>
              </div>

              <button
                onClick={() => setShowQuotationModal(true)}
                className="w-full py-3 bg-white text-[#145E36] hover:bg-emerald-50 rounded-xl text-xs font-black uppercase tracking-wider shadow-sm flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <FileText className="h-4 w-4" /> Generate 1-Click Quote
              </button>
            </div>

            {/* PRIORITY 2: RECOMMENDED EQUIPMENT WITH "WHY" RATIONALE */}
            <div className="bg-white border border-slate-200/80 p-4 sm:p-5 rounded-2xl sm:rounded-3xl shadow-xs space-y-3 text-xs">
              <div className="flex justify-between items-center border-b border-slate-100 pb-2.5">
                <h3 className="font-extrabold text-slate-900 flex items-center gap-2">
                  <Cpu className="h-4 w-4 text-[#145E36]" /> Recommended Hardware
                </h3>
                <span className="text-[10px] font-bold text-slate-500">Auto-Matched</span>
              </div>

              {/* Condenser Card */}
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/80 space-y-1">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-extrabold text-[#145E36] uppercase">Condensing Unit</span>
                  <button
                    onClick={() => {
                      const item = activeMaterials.find(m => m.category === 'Condensing Unit') || activeMaterials[2];
                      setSwapModalTarget(item);
                    }}
                    className="text-[10px] font-bold text-[#145E36] hover:underline flex items-center gap-0.5 cursor-pointer"
                  >
                    <ArrowUpDown className="h-3 w-3" /> Swap
                  </button>
                </div>
                <h4 className="font-extrabold text-slate-900">{equipmentCalc.condensingUnit.model}</h4>
                <p className="text-[11px] text-slate-600 italic bg-white p-2 rounded-xl border border-slate-200/60 mt-1">
                  &quot;{equipmentCalc.condensingUnit.recommendationReason}&quot;
                </p>
              </div>

              {/* Evaporator Card */}
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/80 space-y-1">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-extrabold text-[#145E36] uppercase">Evaporator Coil</span>
                  <button
                    onClick={() => {
                      const item = activeMaterials.find(m => m.category === 'Evaporator') || activeMaterials[3];
                      setSwapModalTarget(item);
                    }}
                    className="text-[10px] font-bold text-[#145E36] hover:underline flex items-center gap-0.5 cursor-pointer"
                  >
                    <ArrowUpDown className="h-3 w-3" /> Swap
                  </button>
                </div>
                <h4 className="font-extrabold text-slate-900">{equipmentCalc.evaporator.model}</h4>
                <p className="text-[11px] text-slate-500">Defrost: {equipmentCalc.evaporator.defrostType} ({equipmentCalc.evaporator.airFlowM3h} m³/h)</p>
              </div>
            </div>

          </div>
        </div>

        {/* FULL-WIDTH INTERACTIVE CPQ QUOTATION BUILDER & COST SUMMARY */}
        <div className="space-y-5 pt-2">
          {/* Live Commercial Cost Summary Cards */}
          <CostSummaryCards
            cost={costCalc}
            installationHours={labourCalc.installationHoursTotal}
            engineersCount={labourCalc.engineersCount}
            installationDays={installationDays}
            dailyRatePerEngineer={dailyRatePerEngineer}
            customLabourSellingPrice={customLabourSellingPrice}
            transportCost={transportCost}
            transportSellingPrice={transportSellingPrice}
            vatRatePercent={vatRatePercent}
            onUpdateCommercials={(updates) => {
              if (updates.installationDays !== undefined) setInstallationDays(updates.installationDays);
              if (updates.engineersCount !== undefined) setEngineersCountOverride(updates.engineersCount);
              if (updates.dailyRatePerEngineer !== undefined) setDailyRatePerEngineer(updates.dailyRatePerEngineer);
              if (updates.customLabourSellingPrice !== undefined) setCustomLabourSellingPrice(updates.customLabourSellingPrice);
              if (updates.transportCost !== undefined) setTransportCost(updates.transportCost);
              if (updates.transportSellingPrice !== undefined) setTransportSellingPrice(updates.transportSellingPrice);
              if (updates.vatRatePercent !== undefined) setVatRatePercent(updates.vatRatePercent);
            }}
            onResetCommercials={() => {
              setInstallationDays(undefined);
              setEngineersCountOverride(undefined);
              setDailyRatePerEngineer(undefined);
              setCustomLabourSellingPrice(undefined);
              setTransportCost(undefined);
              setTransportSellingPrice(undefined);
              setVatRatePercent(20);
              showToast('Reset commercial parameters to standard defaults');
            }}
            showToast={showToast}
          />

          {/* Interactive CPQ Builder Table */}
          <InteractiveBOMBuilder
            materials={activeMaterials}
            onUpdateMaterials={(updated) => setCustomMaterials(updated)}
            showToast={showToast}
          />
        </div>

      </main>

      {/* Sticky Mobile Floating Quick Action Bar (Visible on mobile screens < lg) */}
      <div className="block lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 p-3 shadow-2xl animate-fade-in">
        <div className="flex items-center justify-between gap-3 max-w-[1480px] mx-auto">
          <div>
            <span className="text-[10px] font-extrabold uppercase text-[#145E36] block">Installed Cost (Incl VAT)</span>
            <div className="text-base font-black text-slate-900 font-mono">
              £{costCalc.grandTotalGbp.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowQuotationModal(true)}
              className="px-4 py-2.5 bg-[#145E36] active:bg-[#0E4226] text-white rounded-xl text-xs font-black shadow-sm flex items-center gap-1.5 transition cursor-pointer"
            >
              <FileText className="h-4 w-4" /> 1-Click Quote
            </button>
          </div>
        </div>
      </div>

      {/* EASY TOUCH-FRIENDLY PRODUCT SWAP MODAL */}
      {swapModalTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-t-3xl sm:rounded-3xl max-w-lg w-full max-h-[85vh] overflow-y-auto p-5 sm:p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-start border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-extrabold text-[#145E36] uppercase">Instant Product Replacement</span>
                <h3 className="text-base font-extrabold text-slate-900">Swap {swapModalTarget.category}</h3>
                <p className="text-xs text-slate-500">Currently selected: <span className="font-bold text-slate-800">{swapModalTarget.item}</span></p>
              </div>
              <button
                onClick={() => setSwapModalTarget(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Candidate Product List */}
            <div className="space-y-2.5">
              {(CATALOG_REPLACEMENTS[swapModalTarget.category] || CATALOG_REPLACEMENTS['Condensing Unit']).map((opt) => {
                const isCurrent = swapModalTarget.sku === opt.sku;
                const diff = opt.price - swapModalTarget.unitPrice;
                const diffLabel = diff === 0 ? 'Current Selection' : diff > 0 ? `+£${diff.toFixed(2)}` : `-£${Math.abs(diff).toFixed(2)}`;

                return (
                  <div
                    key={opt.sku}
                    onClick={() => !isCurrent && handleSwapProduct(swapModalTarget.id, opt)}
                    className={`p-3.5 rounded-2xl border transition cursor-pointer flex items-center justify-between gap-3 ${isCurrent
                        ? 'border-[#145E36] bg-[#145E36]/5'
                        : 'border-slate-200 bg-slate-50 hover:bg-white hover:border-slate-300'
                      }`}
                  >
                    <img
                      src={opt.imageUrl || '/Mono-Block.png'}
                      alt={opt.item}
                      className="h-12 w-12 object-contain rounded-xl border border-slate-200 bg-white p-1 shrink-0 shadow-2xs"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="font-mono font-bold text-[10px] text-[#145E36] bg-[#145E36]/10 px-1.5 py-0.5 rounded">{opt.sku}</span>
                        <span className="text-[10px] font-bold text-slate-500">{opt.brand}</span>
                      </div>
                      <h4 className="text-xs font-extrabold text-slate-900 truncate">{opt.item}</h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">{opt.spec}</p>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-xs font-black text-slate-900 block font-mono">£{opt.price.toFixed(2)}</span>
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md inline-block mt-0.5 ${isCurrent ? 'bg-[#145E36] text-white' : diff > 0 ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                        }`}>
                        {diffLabel}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 1-CLICK EXECUTIVE QUOTATION MODAL */}
      {showQuotationModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-fade-in">
          <div className="bg-white border border-slate-200 p-5 sm:p-8 rounded-2xl sm:rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto space-y-5 sm:space-y-6 shadow-2xl">
            <div className="flex justify-between items-start border-b border-slate-200 pb-4">
              <div className="flex items-center gap-3">
                <img src="/Coldco-Logo.png" alt="ColdCo Logo" className="h-10 w-auto object-contain shrink-0" />
                <div>
                  <h2 className="text-lg sm:text-xl font-black text-[#145E36] tracking-tight">ColdCo Group Ltd</h2>
                  <p className="text-[11px] font-semibold text-slate-700">Unit 10, Woodhouse Mill Industrial Estate, Retford Road, Sheffield, S13 9WH</p>
                  <p className="text-[10px] text-slate-500 font-medium">Tel: <strong className="text-slate-800">+44 114 470 1242</strong> • Email: <strong className="text-slate-800">info@coldco.com</strong> • Web: <strong className="text-[#145E36]">coldco.com</strong></p>
                </div>
              </div>
              <button
                onClick={() => setShowQuotationModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-100 transition cursor-pointer shrink-0"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Quotation Customer & Spec Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 p-4 rounded-2xl border border-slate-200">
              <div>
                <span className="text-[10px] font-bold uppercase text-slate-400 block">Customer Info</span>
                <span className="font-bold text-slate-900 block">{quotationDoc.customer.companyName}</span>
                <span className="text-slate-600 block">{quotationDoc.customer.contactName} ({quotationDoc.customer.email})</span>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase text-slate-400 block">Project Reference</span>
                <span className="font-mono font-bold text-slate-900 block">{quotationDoc.quotationRef} (v1)</span>
                <span className="text-slate-600 block">Date: {quotationDoc.issueDate}</span>
              </div>
            </div>

            {/* Quotation BOM Items */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 font-bold text-slate-700">
                    <th className="py-2">Item Description</th>
                    <th className="py-2 text-center">Qty</th>
                    <th className="py-2 text-right">Unit Price</th>
                    <th className="py-2 text-right">Line Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {activeMaterials.map(m => (
                    <tr key={m.id}>
                      <td className="py-2">
                        <span className="font-bold text-slate-900 block">{m.item}</span>
                      </td>
                      <td className="py-2 text-center">{m.qty} {m.unit}</td>
                      <td className="py-2 text-right">£{m.unitPrice.toFixed(2)}</td>
                      <td className="py-2 text-right font-bold text-slate-900">£{m.lineTotal.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Quotation Totals & Signature */}
            <div className="flex justify-end pt-4 border-t border-slate-200">
              <div className="w-64 space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-600"><span>Net Subtotal:</span><span className="font-bold text-slate-900">£{costCalc.netSubtotal.toFixed(2)}</span></div>
                <div className="flex justify-between text-slate-600"><span>UK VAT (20%):</span><span className="font-bold text-slate-900">£{costCalc.vatAmountGbp.toFixed(2)}</span></div>
                <div className="flex justify-between text-sm font-black text-slate-900 border-t border-slate-300 pt-2"><span>Grand Total:</span><span className="text-[#145E36]">£{costCalc.grandTotalGbp.toFixed(2)}</span></div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 text-xs">
              <label className="font-bold text-slate-700 block mb-1">Electronic Signature</label>
              <input
                type="text"
                placeholder="Type Full Name to Sign Quotation..."
                value={signature}
                onChange={(e) => setSignature(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 font-mono"
              />
            </div>

            {/* Modal Actions */}
            <div className="flex justify-between pt-2">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
              >
                <Printer className="h-4 w-4" /> Print PDF
              </button>
              <button
                onClick={() => {
                  showToast(`Quotation ${projectRef} export completed!`);
                  setShowQuotationModal(false);
                }}
                className="px-5 py-2 bg-[#145E36] hover:bg-[#0E4226] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition cursor-pointer"
              >
                <Share2 className="h-4 w-4" /> Download PDF Quote
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
