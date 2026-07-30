'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import { useCalculatorStore } from '@/lib/store';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import dynamic from 'next/dynamic';

const CostPieChart = dynamic(() => import('@/components/calculator/CostPieChart'), {
  ssr: false,
  loading: () => <div className="h-full w-full flex items-center justify-center text-slate-400 text-xs">Loading chart...</div>
});
import { 
  Printer, 
  RefreshCw, 
  Send,
  CheckCircle,
  HelpCircle,
  TrendingDown,
  FileText
} from 'lucide-react';

export default function DashboardPage() {
  const router = useRouter();
  const { calculatedCosts, productType, country, importDetails, productValue, config, hmrcLookup, resetCalculator, currentUser, isHydrated, calculationRef, calculationVersion } = useCalculatorStore();
  
  const [mounted, setMounted] = useState(false);
  const [showQuoteModal, setShowQuoteModal] = useState(false);
  const [quoteForm, setQuoteForm] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [soNumber, setSoNumber] = useState('');
  const [quoteRef] = useState(() => {
    const ref = useCalculatorStore.getState().calculationRef;
    if (ref) return ref;
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const random = Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    return `QRF-CCUK-${random}`;
  });

  useEffect(() => {
    if (isHydrated && !currentUser) {
      router.push('/login');
    }
  }, [isHydrated, currentUser, router]);

  useEffect(() => {
    Promise.resolve().then(() => setMounted(true));
    if (!calculatedCosts) {
      useCalculatorStore.getState().calculateLandedCost();
    }
  }, [calculatedCosts]);

  if (!mounted || !isHydrated) return null;

  const costs = calculatedCosts || {
    customsValueGBP: 5150,
    dutyGBP: 113.3,
    vatGBP: 1080,
    freightGBP: 1200,
    insuranceGBP: 150,
    portChargesGBP: 250,
    clearanceGBP: 120,
    otherChargesGBP: 0,
    productValueGBP: 5000,
    totalLandedCostGBP: 7913.3
  };

  // Recharts data with muted, soft colors
  const chartData = [
    { name: 'Product Value', value: costs.productValueGBP, color: '#145E36' },
    { name: 'Freight & Cargo', value: costs.freightGBP + costs.insuranceGBP, color: '#3A7080' },
    { name: 'UK Customs Duty', value: costs.dutyGBP, color: '#F59E0B' },
    { name: 'Import VAT', value: costs.vatGBP, color: '#16A34A' },
    { name: 'Clearing & Ports', value: costs.portChargesGBP + costs.clearanceGBP + costs.otherChargesGBP, color: '#64748B' },
  ];

  const handleQuoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/request-quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...quoteForm,
          quoteRef,
          productType,
          totalCost: costs.totalLandedCostGBP,
          breakdown: costs
        })
      });
      const data = await res.json();
      if (data.success) {
        setSubmitted(true);
        setSoNumber(data.orderId || '');
      } else {
        console.error(data.error);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  // Savings suggestions
  const savingsSuggestions = [];
  if (importDetails.incoterm === 'EXW') {
    savingsSuggestions.push({
      title: 'Transition to FOB terms',
      desc: 'FOB agreements transfer export cargo handling to the manufacturer, saving 5-10% of freight setup costs.'
    });
  }
  if (importDetails.shippingMode === 'Air') {
    savingsSuggestions.push({
      title: 'Utilize Sea Freight scheduling',
      desc: 'Replacing express air haulage with sea transit cuts transport costs up to 60%.'
    });
  }
  if (country?.hasTradeAgreement && costs.dutyGBP > 0) {
    savingsSuggestions.push({
      title: 'Apply GSP Origin status',
      desc: 'Request origin verification documents from the seller to reduce duty percentages to 0%.'
    });
  }
  if (savingsSuggestions.length === 0) {
    savingsSuggestions.push({
      title: 'LCL Container consolidation',
      desc: 'Combine minor cargo pieces into LCL logistics runs to divide port clearance fees.'
    });
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-[#F9FAFB] flex flex-col items-center justify-center p-6">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#145E36]"></div>
        <p className="text-[13px] text-[#64748B] mt-4 font-medium">Redirecting to login...</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-[#FAFAFA] pb-24 md:pb-8">
      {/* SCREEN ONLY CONTENT */}
      <div className="print:hidden flex flex-col flex-1">
        <Navbar />

        <main className="flex-1 container mx-auto max-w-[1024px] px-6 pt-12">
          
          {/* Cost Summary Header */}
          <div className="text-center mb-12">
            <span className="text-[13px] font-semibold text-[#64748B] uppercase tracking-wider">Estimated Landed Cost</span>
            <h1 className="text-[48px] font-bold text-[#1E293B] tracking-tight mt-2 leading-none">
              £{costs.totalLandedCostGBP.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h1>
            <p className="text-[14px] text-[#64748B] mt-3">
              Estimate Ref: <span className="font-mono font-bold text-[#145E36]">{quoteRef} (v{calculationVersion})</span> • Category: <span className="font-semibold text-[#1E293B]">{productType}</span> imported from <span className="font-semibold text-[#1E293B]">{country?.name || 'Italy'}</span>
            </p>

            <div className="mt-6 flex justify-center gap-3 no-print">
              <Button variant="secondary" onClick={() => window.print()} className="h-10 px-4">
                <Printer className="h-4 w-4" />
                Print / PDF
              </Button>
              <Button 
                variant="primary" 
                onClick={() => {
                  resetCalculator();
                  router.push('/calculator');
                }}
                className="h-10 px-4"
              >
                <RefreshCw className="h-4 w-4" />
                Recalculate
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-10">
            {/* Detailed breakdown table */}
            <div className="md:col-span-2 bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-sm">
              <h3 className="text-[14px] font-bold text-[#1E293B] uppercase tracking-wider mb-6">Cost Breakdown Table</h3>
              
              <table className="w-full text-left text-[14px]">
                <thead>
                  <tr className="border-b border-[#E5E7EB] text-[#64748B] font-medium">
                    <th className="pb-3">Item Category</th>
                    <th className="pb-3 text-right">Value (GBP)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]/50">
                  {[
                    { label: 'Manufacturer Product Value', val: costs.productValueGBP },
                    { label: 'Shipping & Freight', val: costs.freightGBP },
                    { label: 'Transit Insurance', val: costs.insuranceGBP },
                    { label: 'UK Import Duty', val: costs.dutyGBP },
                    { label: 'Import VAT (Postponed)', val: costs.vatGBP },
                    { label: 'UK Port & Clearing Fees', val: costs.portChargesGBP + costs.clearanceGBP + costs.otherChargesGBP },
                  ].map((item, idx) => (
                    <tr key={idx} className="hover:bg-[#F5F7F8]/40 transition">
                      <td className="py-3 text-[#1E293B] font-medium">{item.label}</td>
                      <td className="py-3 text-right text-[#1E293B] font-semibold">£{item.val.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Simple Muted Pie Chart */}
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-sm flex flex-col justify-between min-h-[300px]">
              <h3 className="text-[14px] font-bold text-[#1E293B] uppercase tracking-wider mb-4">Cost Distribution</h3>
              <div className="flex-1 min-h-[180px] relative">
                <CostPieChart data={chartData} />
              </div>
              
              <div className="space-y-1.5 mt-4">
                {chartData.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between text-[12px]">
                    <div className="flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                      <span className="text-[#64748B]">{item.name}</span>
                    </div>
                    <span className="font-semibold text-[#1E293B]">{((item.value / costs.totalLandedCostGBP) * 100).toFixed(1)}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Timeline representation */}
          <Card className="mb-10">
            <h3 className="text-[14px] font-bold text-[#1E293B] uppercase tracking-wider mb-6">Import Transit Timeline</h3>
            <div className="relative flex flex-col sm:flex-row justify-between gap-6 pl-4 sm:pl-0">
              <div className="absolute left-1 sm:left-0 top-0 bottom-0 sm:top-1.5 sm:bottom-auto sm:left-2 sm:right-2 h-full sm:h-0.5 bg-[#E5E7EB] -z-10" />
              {[
                { title: 'Manufacturer Departure', desc: 'FOB loading and validation.' },
                { title: 'Logistics Transit', desc: 'Maritime sea freight voyage.' },
                { title: 'UK Port Customs', desc: 'HMRC declaration and clearing.' },
                { title: 'ColdCo Delivery', desc: 'Arrives at destination site.' },
              ].map((step, idx) => (
                <div key={idx} className="relative z-10 flex sm:flex-col items-start sm:items-center gap-4 sm:gap-2 text-left sm:text-center max-w-[200px]">
                  <span className="h-5 w-5 rounded-full border-2 border-[#145E36] bg-white flex items-center justify-center text-[10px] font-bold text-[#145E36] shrink-0">
                    {idx + 1}
                  </span>
                  <div>
                    <span className="text-[13px] font-bold text-[#1E293B] block">{step.title}</span>
                    <span className="text-[11px] text-[#64748B] block mt-0.5">{step.desc}</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Muted savings suggestions & quotation trigger */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <TrendingDown className="h-5 w-5 text-[#16A34A]" />
                <h3 className="text-[14px] font-bold text-[#1E293B] uppercase tracking-wider">Logistics Savings Options</h3>
              </div>
              <div className="space-y-4">
                {savingsSuggestions.map((sug, idx) => (
                  <div key={idx} className="p-4 rounded-lg bg-[#F5F7F8] border border-[#E5E7EB]/55">
                    <h4 className="text-[13px] font-bold text-[#1E293B] mb-1">{sug.title}</h4>
                    <p className="text-[12px] text-[#64748B] leading-relaxed">{sug.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-[#145E36]/5 border border-[#145E36]/10 rounded-2xl p-6 flex flex-col justify-between no-print">
              <div>
                <h3 className="text-[14px] font-bold text-[#1E293B] uppercase tracking-wider mb-2">Request ColdCo Quote</h3>
                <p className="text-[13px] text-[#64748B] leading-relaxed">
                  Connect your calculation parameters directly to our support desk to finalize purchase contracts.
                </p>
              </div>
              <Button
                onClick={() => setShowQuoteModal(true)}
                className="mt-6 w-full"
              >
                <Send className="h-4 w-4" />
                Request Official Quotation
              </Button>
            </div>
          </div>

        </main>

        {/* Quote Modal */}
        {showQuoteModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="bg-white border border-[#E5E7EB] w-full max-w-md rounded-2xl p-6 relative animate-slide-in">
              {/* Reference badge */}
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-[18px] font-bold text-[#1E293B]">Request ColdCo Quotation</h3>
                <span className="text-[10px] font-bold text-[#145E36] bg-[#145E36]/8 border border-[#145E36]/20 px-2.5 py-1 rounded-full font-mono tracking-widest">
                  {quoteRef}
                </span>
              </div>
              <p className="text-[13px] text-[#64748B] mb-1">Our sales agent will verify this calculation and update Odoo CRM.</p>
              <p className="text-[11px] text-[#94A3B8] mb-5">Reference: <span className="font-semibold text-[#3A7080] font-mono">{quoteRef}</span> · Generated by <span className="font-semibold">coldco.com</span></p>

              {submitted ? (
                <div className="text-center py-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#16A34A]/10 text-[#16A34A] mx-auto mb-4">
                    <CheckCircle className="h-6 w-6" />
                  </div>
                  <h4 className="font-bold text-[#1E293B] mb-1">Quotation Request Submitted!</h4>
                  <p className="text-[13px] text-[#64748B] mb-3">
                    Your request has been received and synced to Odoo CRM.
                  </p>
                  {/* Unique Reference Card */}
                  <div className="bg-[#F0FDF4] border border-emerald-200 rounded-xl p-4 mb-3 text-left">
                    <p className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider mb-1">Your Quotation Reference</p>
                    <p className="text-[20px] font-black text-[#145E36] font-mono tracking-widest">{quoteRef}</p>
                    <p className="text-[11px] text-[#64748B] mt-1">Issued by <span className="font-semibold">coldco.com</span> · Keep this for your records</p>
                  </div>
                  <p className="text-[12px] text-[#64748B]">
                    Odoo Sale Order: <span className="font-semibold text-[#145E36] font-mono">{soNumber}</span>
                  </p>
                  <Button
                    onClick={() => {
                      setSubmitted(false);
                      setShowQuoteModal(false);
                    }}
                    className="mt-5 mx-auto"
                  >
                    Close Window
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleQuoteSubmit} className="space-y-4">
                  <div>
                    <label className="block text-[12px] font-semibold text-[#1E293B] mb-1">Contact Name</label>
                    <input
                      type="text"
                      required
                      value={quoteForm.name}
                      onChange={(e) => setQuoteForm({ ...quoteForm, name: e.target.value })}
                      className="w-full premium-input bg-[#F5F7F8]"
                      placeholder="Enter name"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-[#1E293B] mb-1">Company</label>
                    <input
                      type="text"
                      value={quoteForm.company}
                      onChange={(e) => setQuoteForm({ ...quoteForm, company: e.target.value })}
                      className="w-full premium-input bg-[#F5F7F8]"
                      placeholder="Enter company"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-[#1E293B] mb-1">Email Address</label>
                    <input
                      type="email"
                      required
                      value={quoteForm.email}
                      onChange={(e) => setQuoteForm({ ...quoteForm, email: e.target.value })}
                      className="w-full premium-input bg-[#F5F7F8]"
                      placeholder="john@company.com"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-[#1E293B] mb-1">Requirements</label>
                    <textarea
                      value={quoteForm.message}
                      onChange={(e) => setQuoteForm({ ...quoteForm, message: e.target.value })}
                      className="w-full premium-input bg-[#F5F7F8] h-20 resize-none"
                      placeholder="Additional specifications..."
                    />
                  </div>

                  <div className="flex gap-3 mt-6 pt-4 border-t border-[#E5E7EB]">
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => setShowQuoteModal(false)}
                      className="w-1/2"
                    >
                      Go Back
                    </Button>
                    <Button
                      type="submit"
                      disabled={submitting}
                      className="w-1/2"
                    >
                      {submitting ? 'Submitting...' : 'Submit to Odoo'}
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </div>

      {/* PRINT ONLY STATEMENT DOCUMENT */}
      <div className="hidden print:block w-full text-slate-800 font-sans p-10 bg-white">
        <div className="flex justify-between items-start border-b-2 border-slate-800 pb-6 mb-8">
          <div>
            <img 
              src="/Coldco Logo.png" 
              alt="ColdCo UK Logo" 
              className="h-9 w-auto object-contain mb-2"
            />
            <span className="text-sm text-slate-500 uppercase tracking-wider block mt-1">Landed Cost Estimate Statement</span>
          </div>
          <div className="text-right text-sm">
            <span className="font-bold block">Statement Date</span>
            <span className="text-slate-600 block mt-1">{new Date().toLocaleDateString('en-GB')}</span>
            <span className="font-bold block mt-3">Reference ID</span>
            <span className="text-slate-600 block mt-1">{quoteRef}</span>
          </div>
        </div>

        {/* Section 1: Specifications */}
        <div className="mb-8">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-850 border-b border-slate-200 pb-2 mb-4">Equipment & Configuration Specs</h3>
          <table className="w-full text-sm border-spacing-0">
            <tbody>
              <tr className="border-b border-slate-100">
                <td className="py-2 font-bold text-slate-700 w-1/3">Import Item Category</td>
                <td className="py-2 text-slate-950">{productType}</td>
              </tr>
              <tr className="border-b border-slate-100">
                <td className="py-2 font-bold text-slate-700">Dimensions Configured</td>
                <td className="py-2 text-slate-950">{config.length}m (L) x {config.width}m (W) x {config.height}m (H)</td>
              </tr>
              <tr className="border-b border-slate-100">
                <td className="py-2 font-bold text-slate-700">Panel Insulation Thickness</td>
                <td className="py-2 text-slate-950">{config.panelThickness} mm</td>
              </tr>
              <tr className="border-b border-slate-100">
                <td className="py-2 font-bold text-slate-700">Target Operating Temp</td>
                <td className="py-2 text-slate-950">{config.temperature} °C</td>
              </tr>
              <tr className="border-b border-slate-100">
                <td className="py-2 font-bold text-slate-700">Computed Volume</td>
                <td className="py-2 text-slate-950">{(config.length * config.width * config.height).toFixed(2)} m³</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Section 2: Customs Mapping */}
        <div className="mb-8">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-850 border-b border-slate-200 pb-2 mb-4">Customs & HMRC Tariff Parameters</h3>
          <table className="w-full text-sm border-spacing-0">
            <tbody>
              <tr className="border-b border-slate-100">
                <td className="py-2 font-bold text-slate-700 w-1/3">Manufacturing Country of Origin</td>
                <td className="py-2 text-slate-950">{country?.name} ({country?.code})</td>
              </tr>
              <tr className="border-b border-slate-100">
                <td className="py-2 font-bold text-slate-700">Bilateral Trade Agreement</td>
                <td className="py-2 text-slate-950">{country?.hasTradeAgreement ? 'Yes (Preferential Tariff Eligible)' : 'No (Standard Third Country Tariff)'}</td>
              </tr>
              <tr className="border-b border-slate-100">
                <td className="py-2 font-bold text-slate-700">HMRC Commodity Code</td>
                <td className="py-2 text-slate-950">{hmrcLookup.commodityCode}</td>
              </tr>
              <tr className="border-b border-slate-100">
                <td className="py-2 font-bold text-slate-700">UK Import Duty Rate</td>
                <td className="py-2 text-slate-950">{hmrcLookup.dutyRate} %</td>
              </tr>
              <tr className="border-b border-slate-100">
                <td className="py-2 font-bold text-slate-700">Import VAT Rate</td>
                <td className="py-2 text-slate-950">{hmrcLookup.vatRate} %</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Section 3: Detailed Landed Costs Statement */}
        <div className="mb-8">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-850 border-b border-slate-200 pb-2 mb-4">Landed Cost Calculations Summary</h3>
          <table className="w-full text-sm border-spacing-0">
            <thead>
              <tr className="border-b border-slate-800 text-slate-700">
                <th className="py-2 text-left font-bold">Cost Element</th>
                <th className="py-2 text-right font-bold">Amount (GBP)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="py-2.5 text-slate-800">Manufacturer Product Price ({productValue.quantity} units)</td>
                <td className="py-2.5 text-right text-slate-950 font-semibold">£{costs.productValueGBP.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
              </tr>
              <tr>
                <td className="py-2.5 text-slate-800">Transit Ocean / Air Freight</td>
                <td className="py-2.5 text-right text-slate-950 font-semibold">£{costs.freightGBP.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
              </tr>
              <tr>
                <td className="py-2.5 text-slate-800">Transit Cargo Insurance</td>
                <td className="py-2.5 text-right text-slate-950 font-semibold">£{costs.insuranceGBP.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
              </tr>
              <tr>
                <td className="py-2.5 text-slate-800">UK Import Customs Duty</td>
                <td className="py-2.5 text-right text-slate-950 font-semibold">£{costs.dutyGBP.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
              </tr>
              <tr>
                <td className="py-2.5 text-slate-800">Import VAT (Postponed Accounting)</td>
                <td className="py-2.5 text-right text-slate-950 font-semibold">£{costs.vatGBP.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
              </tr>
              <tr>
                <td className="py-2.5 text-slate-800">UK Port Clearance & Handlings</td>
                <td className="py-2.5 text-right text-slate-950 font-semibold">£{(costs.portChargesGBP + costs.clearanceGBP + costs.otherChargesGBP).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
              </tr>
              <tr className="border-t-2 border-slate-800">
                <td className="py-3 font-bold text-slate-900 text-base">Total Landed Cost Estimation</td>
                <td className="py-3 text-right font-bold text-[#145E36] text-lg">£{costs.totalLandedCostGBP.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Section 4: Documentations & Restrictions */}
        <div className="mt-12 p-5 border border-slate-200 rounded-lg bg-slate-50 text-[12px] leading-relaxed text-slate-650">
          <span className="font-bold text-slate-900 block mb-1">UK Customs Regulations compliance notice</span>
          <p className="mb-2"><span className="font-semibold text-slate-800">F-Gas Regulations: </span>{hmrcLookup.restrictions}</p>
          <p><span className="font-semibold text-slate-800">Required Documents: </span>{hmrcLookup.documents}</p>
        </div>

        <div className="mt-16 text-center text-[11px] text-slate-400 border-t border-slate-200 pt-6">
          <p>This statement is an estimation of landed customs parameters based on current HMRC guidelines. Actual port handling prices may differ.</p>
        </div>
      </div>
    </div>
  );
}
