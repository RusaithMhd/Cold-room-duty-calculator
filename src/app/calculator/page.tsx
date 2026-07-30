'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import { useCalculatorStore } from '@/lib/store';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Card from '@/components/ui/Card';
import Tooltip from '@/components/ui/Tooltip';
import { 
  ArrowLeft, 
  ArrowRight, 
  Check, 
  Package, 
  Globe, 
  Truck, 
  Info,
  DollarSign,
  ClipboardList
} from 'lucide-react';

export default function CalculatorPage() {
  const router = useRouter();
  const {
    currentStep,
    productType,
    config,
    country,
    importDetails,
    productValue,
    hmrcLookup,
    setStep,
    nextStep,
    prevStep,
    setProductType,
    updateConfig,
    setCountry,
    updateImportDetails,
    updateProductValue,
    setHmrcLookup,
    calculateLandedCost,
    currentUser,
    isHydrated,
    calculationRef,
    setCalculationRef,
    setCalculationVersion,
  } = useCalculatorStore();

  const [productsList, setProductsList] = useState<any[]>([]);
  const [countriesList, setCountriesList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Search filter for countries
  const [countrySearch, setCountrySearch] = useState('');

  useEffect(() => {
    if (isHydrated && !currentUser) {
      router.push('/login');
    }
  }, [isHydrated, currentUser, router]);

  useEffect(() => {
    async function loadData() {
      try {
        const prodRes = await fetch('/api/products');
        const prodData = await prodRes.json();
        setProductsList(prodData);

        const countRes = await fetch('/api/countries');
        const countData = await countRes.json();
        setCountriesList(countData);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleCalculate = async () => {
    calculateLandedCost();
    const finalState = useCalculatorStore.getState();
    
    try {
      const endpoint = finalState.calculationRef ? '/api/calculation/version' : '/api/calculation';
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reference: finalState.calculationRef || undefined,
          productType: finalState.productType,
          sku: finalState.productType.includes('Room') ? 'CR-3X3-STD' : 'PAN-PU80',
          hsCode: finalState.hmrcLookup.commodityCode,
          dimensions: finalState.config,
          roomVolume: finalState.config.length * finalState.config.width * finalState.config.height,
          coolingCapacity: finalState.config.length * finalState.config.width * 0.15, // estimated
          panelQty: (finalState.config.length * finalState.config.height * 2 + finalState.config.width * finalState.config.height * 2) * 1.2, // estimated
          countryCode: finalState.country?.code || 'IT',
          incoterm: finalState.importDetails.incoterm,
          shippingMode: finalState.importDetails.shippingMode,
          productValue: finalState.productValue.price,
          currency: finalState.productValue.currency,
          exchangeRate: finalState.productValue.exchangeRate,
          freightCost: finalState.importDetails.freightCost,
          insuranceCost: finalState.importDetails.insuranceCost,
          portCharges: finalState.importDetails.portCharges,
          clearanceCost: finalState.importDetails.clearanceCost,
          otherCharges: finalState.importDetails.otherCharges,
          dutyCost: finalState.calculatedCosts?.dutyGBP || 0,
          vatCost: finalState.calculatedCosts?.vatGBP || 0,
          totalLandedCost: finalState.calculatedCosts?.totalLandedCostGBP || 0,
          websiteSessionId: 'ccuk-sess-web-v19',
          savingsSuggestions: finalState.importDetails.incoterm === 'EXW' ? 'Transition to FOB terms to save export logistics costs.' : 'Consolidate cargo under LCL runs.',
          aiRecommendations: 'Logistics configuration optimized for UK customs clearance.',
          formulaSnapshot: 'Customs Value = Price + Freight + Insurance. Duty = Customs Value * Rate. VAT = (Customs Value + Duty + Port) * VAT Rate.',
        }),
      });

      if (response.ok) {
        const calcData = await response.json();
        setCalculationRef(calcData.reference);
        setCalculationVersion(calcData.version);
        useCalculatorStore.getState().addToast(`Landed cost calculated successfully! Ref: ${calcData.reference} (v${calcData.version})`, 'success');
      }
    } catch (err) {
      console.error('Failed to save calculation:', err);
    }

    router.push('/dashboard');
  };

  const stepsList = [
    { title: 'Product Type', desc: 'What are you importing?' },
    { title: 'Dimensions', desc: 'Define room dimensions' },
    { title: 'Origin Country', desc: 'Select manufacturing origin' },
    { title: 'Incoterms & Shipping', desc: 'Choose delivery terms' },
    { title: 'Valuation', desc: 'Confirm invoices & prices' },
    { title: 'Review Summary', desc: 'Verify before calculation' },
  ];

  // Incoterm explanations
  const INCOTERMS_DETAILS = [
    {
      code: 'EXW',
      title: 'EXW (Ex Works)',
      desc: 'You collect the goods from the manufacturer\'s warehouse. You pay all freight and duty costs.',
      when: 'Best when you have an established carrier relationship.'
    },
    {
      code: 'FOB',
      title: 'FOB (Free on Board)',
      desc: 'The seller loads the cargo onto the vessel. You assume costs once on board.',
      when: 'Standard for international maritime freight.'
    },
    {
      code: 'CIF',
      title: 'CIF (Cost, Insurance & Freight)',
      desc: 'Seller pays logistics costs to your target destination port. You pay clearance.',
      when: 'Convenient option; seller handles sea transit.'
    },
    {
      code: 'DAP',
      title: 'DAP (Delivered at Place)',
      desc: 'Seller delivers to your door. You are responsible only for customs clearance and import tax.',
      when: 'Best for European road transport deliveries.'
    },
    {
      code: 'DDP',
      title: 'DDP (Delivered Duty Paid)',
      desc: 'Seller handles transit, clearance, and import duty. You only pay standard local fees.',
      when: 'Zero customs hassle for buyer; seller manages all.'
    }
  ];

  const filteredCountries = countriesList.filter(c => 
    c.name.toLowerCase().includes(countrySearch.toLowerCase()) || 
    c.code.toLowerCase().includes(countrySearch.toLowerCase())
  );

  if (!isHydrated || !currentUser) {
    return (
      <div className="min-h-screen bg-[#F9FAFB] flex flex-col items-center justify-center p-6">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#145E36]"></div>
        <p className="text-[13px] text-[#64748B] mt-4 font-medium">
          {!isHydrated ? 'Loading session...' : 'Redirecting to login...'}
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-[#FAFAFA] pb-24 md:pb-8">
      <Navbar />

      {/* Modern Stepper Indicator */}
      <section className="border-b border-[#E5E7EB] bg-white py-6">
        <div className="container mx-auto max-w-[800px] px-6">
          <div className="flex justify-between text-[13px] text-[#64748B] mb-3">
            <span className="font-semibold text-[#145E36] uppercase tracking-wider">Step {currentStep} of 6</span>
            <span className="font-medium">{stepsList[currentStep - 1].title}</span>
          </div>
          <div className="w-full bg-[#F5F7F8] h-1 rounded-full overflow-hidden">
            <div 
              className="bg-[#145E36] h-1 rounded-full transition-all duration-300"
              style={{ width: `${(currentStep / 6) * 100}%` }}
            />
          </div>
        </div>
      </section>

      {/* Main Form container */}
      <main className="flex-1 container mx-auto max-w-[800px] px-6 pt-12">
        <div className="bg-white border border-[#E5E7EB] rounded-2xl p-8 shadow-sm">
          
          {/* STEP 1: Product Selection */}
          {currentStep === 1 && (
            <div>
              <h2 className="text-[22px] font-bold text-[#1E293B] mb-2">What refrigeration category are you importing?</h2>
              <p className="text-[14px] text-[#64748B] mb-8">Select one category to initialize HS Code duty rules.</p>

              {loading ? (
                <div className="py-12 text-center text-[#64748B] text-[14px]">Loading options catalog...</div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {productsList.map((prod) => (
                    <button
                      key={prod.id}
                      onClick={() => {
                        setProductType(prod.category);
                        updateProductValue({ price: prod.price });
                        if (prod.hsCode) {
                          fetch(`/api/hmrc?code=${prod.hsCode}`)
                            .then(res => res.json())
                            .then(resData => {
                              if (resData.found) setHmrcLookup(resData.data);
                            });
                        }
                      }}
                      className={`flex flex-col items-start p-5 rounded-xl border text-left transition ${
                        productType === prod.category
                          ? 'border-[#145E36] bg-[#145E36]/5'
                          : 'border-[#E5E7EB] bg-white hover:border-[#D1D5DB]'
                      }`}
                    >
                      <div className="flex w-full justify-between items-center mb-3">
                        <span className="p-2 rounded-lg bg-[#F5F7F8] text-[#145E36]">
                          <Package className="h-5 w-5" />
                        </span>
                        {productType === prod.category && (
                          <span className="h-5 w-5 flex items-center justify-center rounded-full bg-[#145E36] text-white">
                            <Check className="h-3 w-3" />
                          </span>
                        )}
                      </div>
                      <span className="text-[14px] font-bold text-[#1E293B]">{prod.name}</span>
                      <span className="text-[13px] text-[#64748B] mt-1">Category: {prod.category}</span>
                      <span className="text-[14px] font-semibold text-[#145E36] mt-4">Estimated £{prod.price.toLocaleString()}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* STEP 2: Dimensions spec */}
          {currentStep === 2 && (
            <div>
              <h2 className="text-[22px] font-bold text-[#1E293B] mb-2">Configure physical size and specs</h2>
              <p className="text-[14px] text-[#64748B] mb-8">Enter room parameters to evaluate structural weight ratios.</p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-6">
                <Input
                  label="Room Length (meters)"
                  id="length"
                  type="number"
                  value={config.length}
                  onChange={(e) => updateConfig({ length: parseFloat(e.target.value) || 0 })}
                />
                <Input
                  label="Room Width (meters)"
                  id="width"
                  type="number"
                  value={config.width}
                  onChange={(e) => updateConfig({ width: parseFloat(e.target.value) || 0 })}
                />
                <Input
                  label="Room Height (meters)"
                  id="height"
                  type="number"
                  value={config.height}
                  onChange={(e) => updateConfig({ height: parseFloat(e.target.value) || 0 })}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold text-[#1E293B]">Panel Thickness</label>
                  <select
                    value={config.panelThickness}
                    onChange={(e) => updateConfig({ panelThickness: parseInt(e.target.value) })}
                    className="premium-input bg-white"
                  >
                    <option value={80}>80mm thickness (standard cold room)</option>
                    <option value={100}>100mm thickness (chiller & freezer)</option>
                    <option value={120}>120mm thickness (deep sub-zero freezer)</option>
                  </select>
                </div>
                <Input
                  label="Target Operating Temp (°C)"
                  id="temperature"
                  type="number"
                  value={config.temperature}
                  onChange={(e) => updateConfig({ temperature: parseInt(e.target.value) })}
                />
              </div>

              {/* Room preview container */}
              <div className="p-5 rounded-xl bg-[#F5F7F8] border border-[#E5E7EB] flex flex-col sm:flex-row justify-between gap-4">
                <div>
                  <span className="text-[13px] text-[#64748B] block">Computed Volume</span>
                  <span className="text-[16px] font-bold text-[#1E293B]">{(config.length * config.width * config.height).toFixed(2)} m³</span>
                </div>
                <div>
                  <span className="text-[13px] text-[#64748B] block">Panels Estimate</span>
                  <span className="text-[16px] font-bold text-[#1E293B]">
                    {Math.ceil(((config.length * config.height * 2) + (config.width * config.height * 2) + (config.length * config.width)) / 1.2)} items
                  </span>
                </div>
                <div>
                  <span className="text-[13px] text-[#64748B] block">Target Category</span>
                  <span className="text-[16px] font-bold text-[#145E36]">
                    {config.temperature < 0 ? 'Sub-Zero Freezer' : 'Medium Temp Chill'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Origin Country */}
          {currentStep === 3 && (
            <div>
              <h2 className="text-[22px] font-bold text-[#1E293B] mb-2">What is the country of manufacture origin?</h2>
              <p className="text-[14px] text-[#64748B] mb-6">Tax preference rates vary depending on UK bilateral treaties.</p>

              <div className="mb-6">
                <input
                  type="text"
                  placeholder="Search countries..."
                  value={countrySearch}
                  onChange={(e) => setCountrySearch(e.target.value)}
                  className="w-full premium-input bg-white"
                />
              </div>

              {loading ? (
                <div className="py-12 text-center text-[#64748B] text-[14px]">Loading list...</div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[300px] overflow-y-auto pr-1">
                  {filteredCountries.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => setCountry(c)}
                      className={`flex items-center justify-between p-4 rounded-xl border text-left transition ${
                        country?.code === c.code
                          ? 'border-[#145E36] bg-[#145E36]/5'
                          : 'border-[#E5E7EB] bg-white hover:border-[#D1D5DB]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-xl">{c.flag}</span>
                        <div>
                          <span className="text-[14px] font-bold text-[#1E293B]">{c.name}</span>
                          <span className="text-[13px] text-[#64748B] block mt-0.5">Duty: {c.defaultDutyRate}%</span>
                        </div>
                      </div>
                      {c.hasTradeAgreement ? (
                        <span className="text-[11px] font-semibold bg-[#16A34A]/10 text-[#16A34A] px-2 py-0.5 rounded-full">
                          Duty Benefit
                        </span>
                      ) : (
                        <span className="text-[11px] font-semibold bg-[#F5F7F8] text-[#64748B] px-2 py-0.5 rounded-full">
                          Standard
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* STEP 4: Shipping & Incoterms */}
          {currentStep === 4 && (
            <div>
              <h2 className="text-[22px] font-bold text-[#1E293B] mb-2">Configure delivery terms (Incoterms)</h2>
              <p className="text-[14px] text-[#64748B] mb-8">Choose delivery parameters and transit freight mode.</p>

              <div className="flex flex-col gap-1.5 mb-6">
                <label className="text-[13px] font-semibold text-[#1E293B]">Incoterms Selection</label>
                <select
                  value={importDetails.incoterm}
                  onChange={(e) => updateImportDetails({ incoterm: e.target.value })}
                  className="premium-input bg-white"
                >
                  <option value="EXW">EXW - Buyer collects from manufacturer</option>
                  <option value="FOB">FOB - Manufacturer delivers to departure port</option>
                  <option value="CIF">CIF - Manufacturer handles sea transit & cargo insurance</option>
                  <option value="DAP">DAP - Manufacturer delivers to your address, you clear customs</option>
                  <option value="DDP">DDP - Manufacturer handles all transit, clearance, and import tax</option>
                </select>
              </div>

              {/* Incoterm Explanation card */}
              <div className="p-5 rounded-xl border border-[#E5E7EB] bg-[#F5F7F8] mb-6">
                {INCOTERMS_DETAILS.filter(item => item.code === importDetails.incoterm).map((item) => (
                  <div key={item.code}>
                    <span className="text-[14px] font-bold text-[#1E293B] block">{item.title}</span>
                    <p className="text-[13px] text-[#64748B] leading-relaxed mt-1">{item.desc}</p>
                    <span className="text-[12px] font-semibold text-[#145E36] block mt-3">When to use: {item.when}</span>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <Input
                  label="Freight Charges (£)"
                  id="freight"
                  type="number"
                  value={importDetails.freightCost}
                  onChange={(e) => updateImportDetails({ freightCost: parseFloat(e.target.value) || 0 })}
                />
                <Input
                  label="Transit Insurance (£)"
                  id="insurance"
                  type="number"
                  value={importDetails.insuranceCost}
                  onChange={(e) => updateImportDetails({ insuranceCost: parseFloat(e.target.value) || 0 })}
                />
                <Input
                  label="UK Port Charges (£)"
                  id="port"
                  type="number"
                  value={importDetails.portCharges}
                  onChange={(e) => updateImportDetails({ portCharges: parseFloat(e.target.value) || 0 })}
                />
              </div>
            </div>
          )}

          {/* STEP 5: Valuation */}
          {currentStep === 5 && (
            <div>
              <h2 className="text-[22px] font-bold text-[#1E293B] mb-2">Input invoice cost valuation</h2>
              <p className="text-[14px] text-[#64748B] mb-8">Define invoice valuation, unit volume, and select currency.</p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-6">
                <div className="sm:col-span-2 flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold text-[#1E293B]">Invoice Unit Price</label>
                  <div className="flex gap-2">
                    <select
                      value={productValue.currency}
                      onChange={(e) => updateProductValue({ currency: e.target.value })}
                      className="premium-input bg-white shrink-0"
                    >
                      <option value="GBP">GBP (£)</option>
                      <option value="EUR">EUR (€)</option>
                      <option value="USD">USD ($)</option>
                      <option value="CNY">CNY (¥)</option>
                    </select>
                    <input
                      type="number"
                      value={productValue.price}
                      onChange={(e) => updateProductValue({ price: parseFloat(e.target.value) || 0 })}
                      className="premium-input w-full"
                    />
                  </div>
                </div>
                <Input
                  label="Quantity"
                  id="qty"
                  type="number"
                  value={productValue.quantity}
                  onChange={(e) => updateProductValue({ quantity: parseInt(e.target.value) || 1 })}
                />
              </div>

              {productValue.currency !== 'GBP' && (
                <div className="p-4 rounded-xl bg-[#145E36]/5 border border-[#145E36]/10 text-[13px] text-[#64748B]">
                  Currency conversions: <span className="font-semibold text-[#1E293B]">1 {productValue.currency} = {productValue.exchangeRate} GBP</span>. 
                  Converted value: <span className="font-semibold text-[#145E36]">£{(productValue.price * productValue.exchangeRate * productValue.quantity).toLocaleString()} GBP</span>.
                </div>
              )}
            </div>
          )}

          {/* STEP 6: Review Summary */}
          {currentStep === 6 && (
            <div>
              <h2 className="text-[22px] font-bold text-[#1E293B] mb-2">Review calculation parameters</h2>
              <p className="text-[14px] text-[#64748B] mb-8">Ensure import configurations are accurate before saving costs.</p>

              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-[#E5E7EB] pb-3">
                  <div>
                    <span className="text-[13px] text-[#64748B] block">Selected Product Category</span>
                    <span className="text-[14px] font-bold text-[#1E293B]">{productType}</span>
                  </div>
                  <Button variant="ghost" onClick={() => setStep(1)} className="h-9 px-3">Edit</Button>
                </div>

                <div className="flex justify-between items-center border-b border-[#E5E7EB] pb-3">
                  <div>
                    <span className="text-[13px] text-[#64748B] block">Dimensions</span>
                    <span className="text-[14px] font-bold text-[#1E293B]">
                      {config.length}m x {config.width}m x {config.height}m ({config.panelThickness}mm panels)
                    </span>
                  </div>
                  <Button variant="ghost" onClick={() => setStep(2)} className="h-9 px-3">Edit</Button>
                </div>

                <div className="flex justify-between items-center border-b border-[#E5E7EB] pb-3">
                  <div>
                    <span className="text-[13px] text-[#64748B] block">Origin Country</span>
                    <span className="text-[14px] font-bold text-[#1E293B]">{country?.name} ({country?.code})</span>
                  </div>
                  <Button variant="ghost" onClick={() => setStep(3)} className="h-9 px-3">Edit</Button>
                </div>

                <div className="flex justify-between items-center border-b border-[#E5E7EB] pb-3">
                  <div>
                    <span className="text-[13px] text-[#64748B] block">Transit / Incoterm</span>
                    <span className="text-[14px] font-bold text-[#1E293B]">{importDetails.incoterm} • Freight: £{importDetails.freightCost}</span>
                  </div>
                  <Button variant="ghost" onClick={() => setStep(4)} className="h-9 px-3">Edit</Button>
                </div>

                <div className="flex justify-between items-center border-b border-[#E5E7EB] pb-3">
                  <div>
                    <span className="text-[13px] text-[#64748B] block">Invoice Price</span>
                    <span className="text-[14px] font-bold text-[#1E293B]">
                      {productValue.quantity}x {productValue.price} {productValue.currency}
                    </span>
                  </div>
                  <Button variant="ghost" onClick={() => setStep(5)} className="h-9 px-3">Edit</Button>
                </div>
              </div>
            </div>
          )}

          {/* Stepper Wizard Controls */}
          <div className="mt-12 flex justify-between gap-4 border-t border-[#E5E7EB] pt-6">
            <Button
              variant="secondary"
              onClick={prevStep}
              disabled={currentStep === 1}
            >
              Go Back
            </Button>

            {currentStep < 6 ? (
              <Button
                onClick={nextStep}
                className="min-w-[120px]"
              >
                Continue
                <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button
                onClick={handleCalculate}
                className="bg-[#145E36] text-white hover:bg-[#0E4226]"
              >
                Calculate My Import Costs
              </Button>
            )}
          </div>

        </div>
      </main>
    </div>
  );
}
