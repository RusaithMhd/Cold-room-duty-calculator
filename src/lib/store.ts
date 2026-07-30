import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { calculateEngineering, calculateHeatLoad, selectEquipment, generateBOM } from './engineering-engine';

export interface CalculatorState {
  isHydrated: boolean;
  setHydrated: (hydrated: boolean) => void;
  currentStep: number;
  productType: string; // 'Cold Room' | 'Freezer Room' | 'Panels' | 'Sliding Door' | 'Hinged Door' | 'Condensing Unit' | 'Evaporator' | 'Compressor' | 'Shelving' | 'Accessories'
  config: {
    length: number;
    width: number;
    height: number;
    panelThickness: number; // in mm
    doorType: string;
    temperature: number; // in °C
    floorType: string;
  };
  country: {
    code: string;
    name: string;
    flag: string;
    hasTradeAgreement: boolean;
    dutyRate: number;
    vatRate: number;
  } | null;
  importDetails: {
    incoterm: string; // 'EXW' | 'FOB' | 'CIF' | 'DAP' | 'DDP'
    shippingMode: string; // 'Sea' | 'Air' | 'Road' | 'Rail'
    freightCost: number; // in local currency / GBP
    insuranceCost: number;
    portCharges: number;
    clearanceCost: number;
    otherCharges: number;
  };
  productValue: {
    price: number;
    currency: string; // 'GBP' | 'EUR' | 'USD' | 'CNY'
    quantity: number;
    exchangeRate: number; // rate to GBP
  };
  hmrcLookup: {
    commodityCode: string;
    matchedCategory: string;
    dutyRate: number;
    vatRate: number;
    restrictions: string;
    documents: string;
  };
  calculatedCosts: {
    customsValueGBP: number;
    dutyGBP: number;
    vatGBP: number;
    freightGBP: number;
    insuranceGBP: number;
    portChargesGBP: number;
    clearanceGBP: number;
    otherChargesGBP: number;
    productValueGBP: number;
    totalLandedCostGBP: number;
  } | null;
  
  // Actions
  setStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  setProductType: (type: string) => void;
  updateConfig: (config: Partial<CalculatorState['config']>) => void;
  setCountry: (country: CalculatorState['country']) => void;
  updateImportDetails: (details: Partial<CalculatorState['importDetails']>) => void;
  updateProductValue: (value: Partial<CalculatorState['productValue']>) => void;
  setHmrcLookup: (lookup: Partial<CalculatorState['hmrcLookup']>) => void;
  calculateLandedCost: () => void;
  resetCalculator: () => void;
  loadCalculation: (calc: any) => void;
  userRole: 'admin' | 'sales' | 'user';
  setUserRole: (role: 'admin' | 'sales' | 'user') => void;
  currentUser: { id: string; email: string; name: string; role: 'admin' | 'sales' | 'user' } | null;
  loginUser: (user: { id: string; email: string; name: string; role: 'admin' | 'sales' | 'user' }) => void;
  logoutUser: () => void;
  toasts: Array<{ id: string; message: string; type: 'success' | 'error' | 'info' }>;
  addToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  removeToast: (id: string) => void;
  confirmDialog: { message: string; onConfirm: () => void; onCancel: () => void } | null;
  showConfirm: (message: string) => Promise<boolean>;
  closeConfirm: () => void;
  calculationRef: string | null;
  calculationVersion: number;
  setCalculationRef: (ref: string | null) => void;
  setCalculationVersion: (version: number) => void;

  // Commercial Cold Room Engineering Wizard States
  wizardStep: number;
  setWizardStep: (step: number) => void;
  projectMeta: {
    projectRef: string;
    projectName: string;
    customerName: string;
    customerEmail: string;
    siteLocation: string;
    salesEngineer: string;
  };
  updateProjectMeta: (meta: Partial<CalculatorState['projectMeta']>) => void;
  roomSpec: any; // RoomSpecInput
  engineering: any; // EngineeringCalculations
  heatLoad: any; // HeatLoadCalculations
  equipment: any; // SelectedEquipment
  bomItems: any[]; // BOMItem[]
  updateRoomSpec: (spec: any) => void;
  updateBOMItem: (id: string, updates: any) => void;
  addBOMItem: (item: any) => void;
  deleteBOMItem: (id: string) => void;
  recalculateEngineering: () => void;
}

const initialConfig = {
  length: 3,
  width: 3,
  height: 2.4,
  panelThickness: 100,
  doorType: 'Hinged',
  temperature: 2,
  floorType: 'Standard Concrete',
};

const initialImportDetails = {
  incoterm: 'CIF',
  shippingMode: 'Sea',
  freightCost: 1200,
  insuranceCost: 150,
  portCharges: 250,
  clearanceCost: 120,
  otherCharges: 0,
};

const initialProductValue = {
  price: 5000,
  currency: 'GBP',
  quantity: 1,
  exchangeRate: 1.0,
};

const initialHmrcLookup = {
  commodityCode: '8418.69.00',
  matchedCategory: 'Commercial Refrigerating Equipment',
  dutyRate: 2.2,
  vatRate: 20.0,
  restrictions: 'F-Gas regulations apply to installed refrigerants.',
  documents: 'Requires Certificate of Conformity and HMRC Customs declaration.',
};

export const useCalculatorStore = create<CalculatorState>()(
  persist(
    (set, get) => ({
      isHydrated: false,
      setHydrated: (hydrated) => set({ isHydrated: hydrated }),
      currentStep: 1,
      userRole: 'admin',
      setUserRole: (role) => set({ userRole: role }),
      currentUser: null,
      loginUser: (user) => set({ currentUser: user, userRole: user.role }),
      logoutUser: () => set({ currentUser: null }),
  toasts: [],
  confirmDialog: null,
  showConfirm: (message) => new Promise<boolean>((resolve) => {
    set({
      confirmDialog: {
        message,
        onConfirm: () => { set({ confirmDialog: null }); resolve(true); },
        onCancel: () => { set({ confirmDialog: null }); resolve(false); },
      }
    });
  }),
  closeConfirm: () => set({ confirmDialog: null }),
  addToast: (message, type = 'success') => {
    const id = Math.random().toString(36).substring(2, 9);
    set((state) => ({ toasts: [...state.toasts, { id, message, type }] }));
    setTimeout(() => {
      get().removeToast(id);
    }, 4000);
  },
  removeToast: (id) => set((state) => ({ toasts: state.toasts.filter(t => t.id !== id) })),
  productType: 'Cold Room',
  config: initialConfig,
  country: { code: 'IT', name: 'Italy', flag: '🇮🇹', hasTradeAgreement: true, dutyRate: 2.2, vatRate: 20.0 },
  importDetails: initialImportDetails,
  productValue: initialProductValue,
  hmrcLookup: initialHmrcLookup,
  calculatedCosts: null,
  calculationRef: null,
  calculationVersion: 1,
  setCalculationRef: (ref) => set({ calculationRef: ref }),
  setCalculationVersion: (version) => set({ calculationVersion: version }),

  // Commercial Engineering Wizard Default States & Handlers
  wizardStep: 1,
  setWizardStep: (step) => set({ wizardStep: step }),
  projectMeta: {
    projectRef: 'PRJ-2026-0001',
    projectName: 'Coldco Group Commercial Chiller Project',
    customerName: 'Coldco Group Commercial Client',
    customerEmail: 'sales@coldco.co.uk',
    siteLocation: 'London, UK',
    salesEngineer: 'Coldco Group Lead Refrigeration Specialist',
  },
  updateProjectMeta: (meta) => set((state) => ({ projectMeta: { ...state.projectMeta, ...meta } })),
  roomSpec: {
    roomType: 'Chiller',
    roomShape: 'Rectangle',
    length: 4.0,
    width: 3.0,
    height: 2.6,
    wallThickness: 100,
    floorThickness: 100,
    ceilingThickness: 100,
    operatingTemp: 2,
    ambientTemp: 32,
    relativeHumidity: 85,
    doorQty: 1,
    doorType: 'Hinged',
    lightingRequirement: 'Standard LED',
    operatingHours: 18,
    location: 'Indoor',
    safetyFactor: 15,
  },
  engineering: calculateEngineering({
    roomType: 'Chiller',
    roomShape: 'Rectangle',
    length: 4.0,
    width: 3.0,
    height: 2.6,
    wallThickness: 100,
    floorThickness: 100,
    ceilingThickness: 100,
    operatingTemp: 2,
    ambientTemp: 32,
    relativeHumidity: 85,
    doorQty: 1,
    doorType: 'Hinged',
    lightingRequirement: 'Standard LED',
    operatingHours: 18,
    location: 'Indoor',
    safetyFactor: 15,
  }),
  heatLoad: calculateHeatLoad(
    {
      roomType: 'Chiller',
      roomShape: 'Rectangle',
      length: 4.0,
      width: 3.0,
      height: 2.6,
      wallThickness: 100,
      floorThickness: 100,
      ceilingThickness: 100,
      operatingTemp: 2,
      ambientTemp: 32,
      relativeHumidity: 85,
      doorQty: 1,
      doorType: 'Hinged',
      lightingRequirement: 'Standard LED',
      operatingHours: 18,
      location: 'Indoor',
      safetyFactor: 15,
    },
    calculateEngineering({
      roomType: 'Chiller',
      roomShape: 'Rectangle',
      length: 4.0,
      width: 3.0,
      height: 2.6,
      wallThickness: 100,
      floorThickness: 100,
      ceilingThickness: 100,
      operatingTemp: 2,
      ambientTemp: 32,
      relativeHumidity: 85,
      doorQty: 1,
      doorType: 'Hinged',
      lightingRequirement: 'Standard LED',
      operatingHours: 18,
      location: 'Indoor',
      safetyFactor: 15,
    })
  ),
  equipment: selectEquipment(
    {
      roomType: 'Chiller',
      roomShape: 'Rectangle',
      length: 4.0,
      width: 3.0,
      height: 2.6,
      wallThickness: 100,
      floorThickness: 100,
      ceilingThickness: 100,
      operatingTemp: 2,
      ambientTemp: 32,
      relativeHumidity: 85,
      doorQty: 1,
      doorType: 'Hinged',
      lightingRequirement: 'Standard LED',
      operatingHours: 18,
      location: 'Indoor',
      safetyFactor: 15,
    },
    calculateHeatLoad(
      {
        roomType: 'Chiller',
        roomShape: 'Rectangle',
        length: 4.0,
        width: 3.0,
        height: 2.6,
        wallThickness: 100,
        floorThickness: 100,
        ceilingThickness: 100,
        operatingTemp: 2,
        ambientTemp: 32,
        relativeHumidity: 85,
        doorQty: 1,
        doorType: 'Hinged',
        lightingRequirement: 'Standard LED',
        operatingHours: 18,
        location: 'Indoor',
        safetyFactor: 15,
      },
      calculateEngineering({
        roomType: 'Chiller',
        roomShape: 'Rectangle',
        length: 4.0,
        width: 3.0,
        height: 2.6,
        wallThickness: 100,
        floorThickness: 100,
        ceilingThickness: 100,
        operatingTemp: 2,
        ambientTemp: 32,
        relativeHumidity: 85,
        doorQty: 1,
        doorType: 'Hinged',
        lightingRequirement: 'Standard LED',
        operatingHours: 18,
        location: 'Indoor',
        safetyFactor: 15,
      })
    )
  ),
  bomItems: generateBOM(
    {
      roomType: 'Chiller',
      roomShape: 'Rectangle',
      length: 4.0,
      width: 3.0,
      height: 2.6,
      wallThickness: 100,
      floorThickness: 100,
      ceilingThickness: 100,
      operatingTemp: 2,
      ambientTemp: 32,
      relativeHumidity: 85,
      doorQty: 1,
      doorType: 'Hinged',
      lightingRequirement: 'Standard LED',
      operatingHours: 18,
      location: 'Indoor',
      safetyFactor: 15,
    },
    calculateEngineering({
      roomType: 'Chiller',
      roomShape: 'Rectangle',
      length: 4.0,
      width: 3.0,
      height: 2.6,
      wallThickness: 100,
      floorThickness: 100,
      ceilingThickness: 100,
      operatingTemp: 2,
      ambientTemp: 32,
      relativeHumidity: 85,
      doorQty: 1,
      doorType: 'Hinged',
      lightingRequirement: 'Standard LED',
      operatingHours: 18,
      location: 'Indoor',
      safetyFactor: 15,
    }),
    selectEquipment(
      {
        roomType: 'Chiller',
        roomShape: 'Rectangle',
        length: 4.0,
        width: 3.0,
        height: 2.6,
        wallThickness: 100,
        floorThickness: 100,
        ceilingThickness: 100,
        operatingTemp: 2,
        ambientTemp: 32,
        relativeHumidity: 85,
        doorQty: 1,
        doorType: 'Hinged',
        lightingRequirement: 'Standard LED',
        operatingHours: 18,
        location: 'Indoor',
        safetyFactor: 15,
      },
      calculateHeatLoad(
        {
          roomType: 'Chiller',
          roomShape: 'Rectangle',
          length: 4.0,
          width: 3.0,
          height: 2.6,
          wallThickness: 100,
          floorThickness: 100,
          ceilingThickness: 100,
          operatingTemp: 2,
          ambientTemp: 32,
          relativeHumidity: 85,
          doorQty: 1,
          doorType: 'Hinged',
          lightingRequirement: 'Standard LED',
          operatingHours: 18,
          location: 'Indoor',
          safetyFactor: 15,
        },
        calculateEngineering({
          roomType: 'Chiller',
          roomShape: 'Rectangle',
          length: 4.0,
          width: 3.0,
          height: 2.6,
          wallThickness: 100,
          floorThickness: 100,
          ceilingThickness: 100,
          operatingTemp: 2,
          ambientTemp: 32,
          relativeHumidity: 85,
          doorQty: 1,
          doorType: 'Hinged',
          lightingRequirement: 'Standard LED',
          operatingHours: 18,
          location: 'Indoor',
          safetyFactor: 15,
        })
      )
    )
  ),
  updateRoomSpec: (newSpec) => {
    const spec = { ...get().roomSpec, ...newSpec };
    const eng = calculateEngineering(spec);
    const heat = calculateHeatLoad(spec, eng);
    const equip = selectEquipment(spec, heat);
    const bom = generateBOM(spec, eng, equip);
    set({ roomSpec: spec, engineering: eng, heatLoad: heat, equipment: equip, bomItems: bom });
  },
  recalculateEngineering: () => {
    const spec = get().roomSpec;
    const eng = calculateEngineering(spec);
    const heat = calculateHeatLoad(spec, eng);
    const equip = selectEquipment(spec, heat);
    const bom = generateBOM(spec, eng, equip);
    set({ engineering: eng, heatLoad: heat, equipment: equip, bomItems: bom });
  },
  updateBOMItem: (id, updates) => set((state) => ({
    bomItems: state.bomItems.map((item) => {
      if (item.id !== id) return item;
      const newItem = { ...item, ...updates };
      const discountedUnitPrice = newItem.unitPrice * (1 - (newItem.discount || 0) / 100);
      newItem.lineTotal = parseFloat((newItem.qty * discountedUnitPrice).toFixed(2));
      newItem.profit = parseFloat((newItem.lineTotal - newItem.qty * (newItem.cost || 0)).toFixed(2));
      newItem.margin = newItem.lineTotal > 0 ? parseFloat(((newItem.profit / newItem.lineTotal) * 100).toFixed(1)) : 0;
      return newItem;
    })
  })),
  addBOMItem: (item) => {
    set((state) => ({ bomItems: [item, ...state.bomItems] }));
    get().addToast(`Added ${item.item} to Bill of Materials.`, 'success');
  },
  deleteBOMItem: (id) => {
    const target = get().bomItems.find((i) => i.id === id);
    set((state) => ({ bomItems: state.bomItems.filter((i) => i.id !== id) }));
    get().addToast(`Removed ${target?.item || 'Item'} from Bill of Materials.`, 'info');
  },

  setStep: (step) => set({ currentStep: step }),
  nextStep: () => set((state) => ({ currentStep: Math.min(state.currentStep + 1, 7) })),
  prevStep: () => set((state) => ({ currentStep: Math.max(state.currentStep - 1, 1) })),
  setProductType: (type) => {
    // Set default HS code/HMRC lookup based on product type
    let hs = '8418.69.00';
    let cat = 'Commercial Refrigerating Equipment';
    let rate = 2.2;

    if (type.includes('Freezer')) {
      hs = '8418.50.00';
      cat = 'Freezing Display Cabinets & Equipment';
      rate = 2.2;
    } else if (type.includes('Panel')) {
      hs = '3921.13.10';
      cat = 'Polyurethane Insulation Panels';
      rate = 6.5;
    } else if (type.includes('Door')) {
      hs = '7308.30.00';
      cat = 'Doors and Door Frames of Iron/Steel';
      rate = 0.0;
    } else if (type.includes('Condensing') || type.includes('Compressor')) {
      hs = '8415.90.00';
      cat = 'Refrigeration Condensing Units & Parts';
      rate = 2.7;
    } else if (type.includes('Evaporator')) {
      hs = '8418.99.10';
      cat = 'Evaporators and Heat Exchangers';
      rate = 2.2;
    }

    set({ 
      productType: type,
      hmrcLookup: {
        ...get().hmrcLookup,
        commodityCode: hs,
        matchedCategory: cat,
        dutyRate: rate,
      }
    });
  },
  updateConfig: (newConfig) => set((state) => ({ config: { ...state.config, ...newConfig } })),
  setCountry: (country) => {
    if (!country) return;
    const rawCountry = country as any;
    const duty = rawCountry.defaultDutyRate !== undefined ? rawCountry.defaultDutyRate : (rawCountry.dutyRate || 0);
    const vat = rawCountry.defaultVatRate !== undefined ? rawCountry.defaultVatRate : (rawCountry.vatRate || 20);

    set({ 
      country: {
        code: country.code,
        name: country.name,
        flag: country.flag || '',
        hasTradeAgreement: country.hasTradeAgreement,
        dutyRate: duty,
        vatRate: vat,
      },
      hmrcLookup: {
        ...get().hmrcLookup,
        dutyRate: country.hasTradeAgreement ? Math.max(0, duty - 1.5) : duty,
        vatRate: vat,
      }
    });
  },
  updateImportDetails: (details) => set((state) => ({ importDetails: { ...state.importDetails, ...details } })),
  updateProductValue: (value) => {
    // Dynamic exchange rates
    const rates: Record<string, number> = {
      GBP: 1.0,
      EUR: 0.85,
      USD: 0.78,
      CNY: 0.11,
    };
    const currency = value.currency || get().productValue.currency;
    const exchangeRate = rates[currency] || 1.0;
    set((state) => ({ 
      productValue: { 
        ...state.productValue, 
        ...value, 
        exchangeRate 
      } 
    }));
  },
  setHmrcLookup: (lookup) => set((state) => ({ hmrcLookup: { ...state.hmrcLookup, ...lookup } })),
  calculateLandedCost: () => {
    const { productValue, importDetails, hmrcLookup, country } = get();
    
    // Converted to GBP
    const productPriceGBP = productValue.price * productValue.exchangeRate * productValue.quantity;
    const freightGBP = importDetails.freightCost * (productValue.currency === 'GBP' ? 1 : productValue.exchangeRate);
    const insuranceGBP = importDetails.insuranceCost * (productValue.currency === 'GBP' ? 1 : productValue.exchangeRate);
    const portChargesGBP = importDetails.portCharges * (productValue.currency === 'GBP' ? 1 : productValue.exchangeRate);
    const clearanceGBP = importDetails.clearanceCost * (productValue.currency === 'GBP' ? 1 : productValue.exchangeRate);
    const otherChargesGBP = importDetails.otherCharges * (productValue.currency === 'GBP' ? 1 : productValue.exchangeRate);

    // Landed cost standard valuation rules:
    // Customs Value = Product Value + Freight (to EU/UK border) + Insurance (to EU/UK border)
    let customsValueGBP = productPriceGBP;
    if (importDetails.incoterm === 'EXW' || importDetails.incoterm === 'FOB') {
      customsValueGBP += freightGBP + insuranceGBP;
    } else if (importDetails.incoterm === 'CIF') {
      customsValueGBP += insuranceGBP; // Freight already included in product value for CIF
    }
    // For DAP/DDP, freight is already included or handled.

    // Import Duty = Customs Value * Duty %
    const dutyRatePercent = hmrcLookup.dutyRate / 100;
    const dutyGBP = customsValueGBP * dutyRatePercent;

    // Import VAT = (Customs Value + Import Duty + Port Charges + Other HMRC costs) * VAT %
    const vatRatePercent = hmrcLookup.vatRate / 100;
    const vatGBP = (customsValueGBP + dutyGBP + portChargesGBP) * vatRatePercent;

    // Total Landed Cost = Product Price + Freight + Insurance + Duty + VAT + Port Charges + Clearance + Other Charges
    const totalLandedCostGBP = productPriceGBP + freightGBP + insuranceGBP + dutyGBP + vatGBP + portChargesGBP + clearanceGBP + otherChargesGBP;

    set({
      calculatedCosts: {
        customsValueGBP: Math.round(customsValueGBP * 100) / 100,
        dutyGBP: Math.round(dutyGBP * 100) / 100,
        vatGBP: Math.round(vatGBP * 100) / 100,
        freightGBP: Math.round(freightGBP * 100) / 100,
        insuranceGBP: Math.round(insuranceGBP * 100) / 100,
        portChargesGBP: Math.round(portChargesGBP * 100) / 100,
        clearanceGBP: Math.round(clearanceGBP * 100) / 100,
        otherChargesGBP: Math.round(otherChargesGBP * 100) / 100,
        productValueGBP: Math.round(productPriceGBP * 100) / 100,
        totalLandedCostGBP: Math.round(totalLandedCostGBP * 100) / 100,
      }
    });
  },
  resetCalculator: () => set({
    currentStep: 1,
    productType: 'Cold Room',
    config: initialConfig,
    country: { code: 'IT', name: 'Italy', flag: '🇮🇹', hasTradeAgreement: true, dutyRate: 2.2, vatRate: 20.0 },
    importDetails: initialImportDetails,
    productValue: initialProductValue,
    hmrcLookup: initialHmrcLookup,
    calculatedCosts: null,
    calculationRef: null,
    calculationVersion: 1,
  }),
  loadCalculation: (calc) => set({
    calculationRef: calc.reference || calc.id || null,
    calculationVersion: calc.version || 1,
    productType: calc.productType,
    config: calc.dimensions ? JSON.parse(calc.dimensions) : initialConfig,
    country: {
      code: calc.countryCode,
      name: calc.countryCode === 'GB' ? 'United Kingdom' : 'Origin',
      flag: '',
      hasTradeAgreement: false,
      dutyRate: 0,
      vatRate: 20
    },
    importDetails: {
      incoterm: calc.incoterm,
      shippingMode: calc.shippingMode,
      freightCost: calc.freightCost,
      insuranceCost: calc.insuranceCost,
      portCharges: calc.otherCharges,
      clearanceCost: 120,
      otherCharges: 0,
    },
    productValue: {
      price: calc.productValue,
      currency: calc.currency || 'GBP',
      quantity: 1,
      exchangeRate: 1,
    },
    hmrcLookup: {
      commodityCode: '8418.69.00',
      matchedCategory: 'Commercial Refrigerating Equipment',
      dutyRate: (calc.dutyCost / (calc.productValue || 1)) * 100,
      vatRate: (calc.vatCost / ((calc.productValue + calc.dutyCost) || 1)) * 100,
      restrictions: 'F-Gas regulations apply to installed refrigerants.',
      documents: 'Requires Certificate of Conformity and HMRC Customs declaration.',
    },
    calculatedCosts: {
      customsValueGBP: calc.productValue,
      dutyGBP: calc.dutyCost,
      vatGBP: calc.vatCost,
      freightGBP: calc.freightCost,
      insuranceGBP: calc.insuranceCost,
      portChargesGBP: calc.otherCharges,
      clearanceGBP: 120,
      otherChargesGBP: 0,
      productValueGBP: calc.productValue,
      totalLandedCostGBP: calc.totalLandedCost
    }
  })
}),
{
  name: 'cold-room-calculator-storage',
  partialize: (state) => ({
    currentUser: state.currentUser,
    userRole: state.userRole,
    productType: state.productType,
    config: state.config,
    country: state.country,
    importDetails: state.importDetails,
    productValue: state.productValue,
    hmrcLookup: state.hmrcLookup,
    calculatedCosts: state.calculatedCosts,
    calculationRef: state.calculationRef,
    calculationVersion: state.calculationVersion,
  }),
  onRehydrateStorage: () => (state) => {
    state?.setHydrated(true);
  },
}
)
);
