'use client';

import React, { useState } from 'react';
import { CostAnalysisResult } from '@/core/engineering/services';
import {
  DollarSign,
  Truck,
  Wrench,
  ShieldCheck,
  TrendingUp,
  Receipt,
  Pencil,
  RotateCcw,
  X,
  Check,
  Sliders,
  Sparkles,
  Info
} from 'lucide-react';

export interface CommercialUpdates {
  installationDays?: number;
  engineersCount?: number;
  dailyRatePerEngineer?: number;
  customLabourSellingPrice?: number;
  transportCost?: number;
  transportSellingPrice?: number;
  vatRatePercent?: number;
}

interface CostSummaryCardsProps {
  cost: CostAnalysisResult;
  installationHours: number;
  engineersCount: number;
  installationDays?: number;
  dailyRatePerEngineer?: number;
  customLabourSellingPrice?: number;
  transportCost?: number;
  transportSellingPrice?: number;
  vatRatePercent?: number;
  onUpdateCommercials?: (updates: CommercialUpdates) => void;
  onResetCommercials?: () => void;
  showToast?: (msg: string) => void;
}

export default function CostSummaryCards({
  cost,
  installationHours,
  engineersCount,
  installationDays,
  dailyRatePerEngineer = 250,
  customLabourSellingPrice,
  transportCost = 250,
  transportSellingPrice = 350,
  vatRatePercent = 20,
  onUpdateCommercials,
  onResetCommercials,
  showToast
}: CostSummaryCardsProps) {
  const [showEditModal, setShowEditModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'labour' | 'logistics' | 'vat'>('labour');

  // Local draft states for modal
  const [draftDays, setDraftDays] = useState<number>(installationDays || Math.ceil(installationHours / (8 * (engineersCount || 1))) || 2);
  const [draftEngineers, setDraftEngineers] = useState<number>(engineersCount || 2);
  const [draftDayRate, setDraftDayRate] = useState<number>(dailyRatePerEngineer);
  const [draftLabourPrice, setDraftLabourPrice] = useState<string>(
    customLabourSellingPrice !== undefined ? customLabourSellingPrice.toString() : cost.labourSellingPriceTotal.toString()
  );

  const [draftLogisticsSelling, setDraftLogisticsSelling] = useState<string>(
    transportSellingPrice !== undefined ? transportSellingPrice.toString() : cost.transportSellingPriceTotal.toString()
  );
  const [draftLogisticsCost, setDraftLogisticsCost] = useState<string>(transportCost.toString());

  const [draftVatRate, setDraftVatRate] = useState<number>(vatRatePercent);

  // Check if any custom override is active
  const isCustomized =
    installationDays !== undefined ||
    customLabourSellingPrice !== undefined ||
    transportSellingPrice !== 350 ||
    transportCost !== 250 ||
    vatRatePercent !== 20 ||
    dailyRatePerEngineer !== 250;

  const handleOpenModal = (tab: 'labour' | 'logistics' | 'vat' = 'labour') => {
    setActiveTab(tab);
    setDraftDays(installationDays || Math.max(2, Math.ceil(installationHours / (8 * (engineersCount || 1)))));
    setDraftEngineers(engineersCount || 2);
    setDraftDayRate(dailyRatePerEngineer);
    setDraftLabourPrice(customLabourSellingPrice !== undefined ? customLabourSellingPrice.toString() : cost.labourSellingPriceTotal.toString());
    setDraftLogisticsSelling(transportSellingPrice !== undefined ? transportSellingPrice.toString() : cost.transportSellingPriceTotal.toString());
    setDraftLogisticsCost(transportCost.toString());
    setDraftVatRate(vatRatePercent);
    setShowEditModal(true);
  };

  const handleApplyChanges = () => {
    if (!onUpdateCommercials) return;

    const parsedLabourPrice = draftLabourPrice.trim() !== '' ? parseFloat(draftLabourPrice) : undefined;
    const parsedLogisticsSelling = draftLogisticsSelling.trim() !== '' ? parseFloat(draftLogisticsSelling) : undefined;
    const parsedLogisticsCost = draftLogisticsCost.trim() !== '' ? parseFloat(draftLogisticsCost) : undefined;

    onUpdateCommercials({
      installationDays: draftDays,
      engineersCount: draftEngineers,
      dailyRatePerEngineer: draftDayRate,
      customLabourSellingPrice: parsedLabourPrice,
      transportCost: parsedLogisticsCost,
      transportSellingPrice: parsedLogisticsSelling,
      vatRatePercent: draftVatRate
    });

    setShowEditModal(false);
    if (showToast) showToast('Updated commercial parameters successfully!');
  };

  return (
    <div className="space-y-4">
      {/* Header bar with controls */}
      <div className="flex flex-wrap justify-between items-center border-b border-slate-100 pb-2.5 gap-2">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
            <DollarSign className="h-4 w-4 text-[#145E36]" /> Commercial Cost & Profit Analysis
          </h3>
          {isCustomized && (
            <span className="text-[10px] font-extrabold text-[#145E36] bg-[#145E36]/10 px-2 py-0.5 rounded-full flex items-center gap-1">
              <Sparkles className="h-3 w-3" /> Customized
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 text-xs">
          {isCustomized && onResetCommercials && (
            <button
              onClick={onResetCommercials}
              className="text-[11px] font-bold text-slate-500 hover:text-slate-800 flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 transition cursor-pointer"
              title="Reset to default commercial calculations"
            >
              <RotateCcw className="h-3 w-3" /> Reset
            </button>
          )}

          <button
            onClick={() => handleOpenModal('labour')}
            className="text-xs font-extrabold text-white bg-[#145E36] hover:bg-[#0E4226] px-3 py-1.5 rounded-xl flex items-center gap-1.5 shadow-xs transition cursor-pointer"
          >
            <Pencil className="h-3.5 w-3.5" /> Edit Commercials
          </button>

          <span className="text-xs font-bold text-slate-500 font-mono bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200">
            {cost.vatRatePercent}% UK VAT Applied
          </span>
        </div>
      </div>

      {/* Live Interactive Summary Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* 1. Materials Card */}
        <div
          onClick={() => {
            const el = document.getElementById('interactive-bom-builder');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}
          className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-2xs space-y-1 hover:border-[#145E36]/40 transition group cursor-pointer relative"
          title="Click to view & edit BOM line items below"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[#145E36] text-[10px] font-extrabold uppercase">
              <Receipt className="h-3.5 w-3.5" /> Materials
            </div>
            <span className="opacity-0 group-hover:opacity-100 text-[10px] font-bold text-[#145E36] transition">BOM &rarr;</span>
          </div>
          <div className="text-base sm:text-lg font-black text-slate-900 font-mono">
            £{cost.materialsSellingPriceTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </div>
          <span className="text-[10px] text-slate-400 block font-mono">Cost: £{cost.materialsCostTotal.toLocaleString()}</span>
        </div>

        {/* 2. Labour Card (Editable) */}
        <div
          onClick={() => handleOpenModal('labour')}
          className={`bg-white p-3.5 rounded-2xl border shadow-2xs space-y-1 hover:border-[#145E36] transition cursor-pointer relative group ${
            customLabourSellingPrice !== undefined || installationDays !== undefined ? 'border-[#145E36]/50 bg-emerald-50/20' : 'border-slate-200'
          }`}
          title="Click to edit Labour pricing, hours, or engineers"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-slate-600 text-[10px] font-extrabold uppercase">
              <Wrench className="h-3.5 w-3.5 text-[#145E36]" /> Labour
            </div>
            <Pencil className="h-3 w-3 text-slate-400 group-hover:text-[#145E36] transition" />
          </div>
          <div className="text-base sm:text-lg font-black text-slate-900 font-mono flex items-center gap-1">
            £{cost.labourSellingPriceTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </div>
          <span className="text-[10px] text-slate-400 block group-hover:text-slate-700 transition">
            {installationHours} Hrs • {engineersCount} Eng
          </span>
        </div>

        {/* 3. Logistics Card (Editable) */}
        <div
          onClick={() => handleOpenModal('logistics')}
          className={`bg-white p-3.5 rounded-2xl border shadow-2xs space-y-1 hover:border-[#145E36] transition cursor-pointer relative group ${
            transportSellingPrice !== 350 || transportCost !== 250 ? 'border-[#145E36]/50 bg-emerald-50/20' : 'border-slate-200'
          }`}
          title="Click to edit Logistics & delivery pricing"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-slate-600 text-[10px] font-extrabold uppercase">
              <Truck className="h-3.5 w-3.5 text-[#145E36]" /> Logistics
            </div>
            <Pencil className="h-3 w-3 text-slate-400 group-hover:text-[#145E36] transition" />
          </div>
          <div className="text-base sm:text-lg font-black text-slate-900 font-mono">
            £{cost.transportSellingPriceTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </div>
          <span className="text-[10px] text-slate-400 block group-hover:text-slate-700 transition">
            Site Delivery
          </span>
        </div>

        {/* 4. UK VAT Card (Editable) */}
        <div
          onClick={() => handleOpenModal('vat')}
          className={`bg-white p-3.5 rounded-2xl border shadow-2xs space-y-1 hover:border-[#145E36] transition cursor-pointer relative group ${
            vatRatePercent !== 20 ? 'border-[#145E36]/50 bg-emerald-50/20' : 'border-slate-200'
          }`}
          title="Click to change VAT rate percentage"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-slate-600 text-[10px] font-extrabold uppercase">
              <ShieldCheck className="h-3.5 w-3.5 text-[#145E36]" /> UK VAT ({cost.vatRatePercent}%)
            </div>
            <Pencil className="h-3 w-3 text-slate-400 group-hover:text-[#145E36] transition" />
          </div>
          <div className="text-base sm:text-lg font-black text-slate-900 font-mono">
            £{cost.vatAmountGbp.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </div>
          <span className="text-[10px] text-slate-400 block group-hover:text-slate-700 transition">
            {cost.vatRatePercent === 20 ? 'Standard Rate' : cost.vatRatePercent === 0 ? 'Zero-Rated' : `${cost.vatRatePercent}% Tax Rate`}
          </span>
        </div>

        {/* 5. Margin Card */}
        <div className="bg-[#145E36]/5 p-3.5 rounded-2xl border border-[#145E36]/20 shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-[#145E36] text-[10px] font-extrabold uppercase">
            <div className="flex items-center gap-1.5">
              <TrendingUp className="h-3.5 w-3.5" /> Margin
            </div>
            <span
              className={`text-[9px] font-extrabold px-1.5 py-0.2 rounded-full ${
                cost.profitMarginPercent >= 20
                  ? 'bg-emerald-100 text-emerald-800'
                  : cost.profitMarginPercent >= 10
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-rose-100 text-rose-800'
              }`}
            >
              {cost.profitMarginPercent >= 20 ? 'Healthy' : cost.profitMarginPercent >= 10 ? 'Moderate' : 'Low'}
            </span>
          </div>
          <div className="text-base sm:text-lg font-black text-[#145E36] font-mono">
            {cost.profitMarginPercent}%
          </div>
          <span className="text-[10px] text-emerald-800 block font-mono font-bold">
            Net: £{cost.netProfitGbp.toLocaleString()}
          </span>
        </div>

        {/* 6. Grand Total Card */}
        <div className="bg-[#145E36] text-white p-3.5 rounded-2xl shadow-sm space-y-1 relative overflow-hidden">
          <div className="text-emerald-200 text-[10px] font-extrabold uppercase flex justify-between items-center">
            <span>Grand Total</span>
            <span className="text-[9px] bg-white/20 px-1.5 py-0.2 rounded-full text-white font-mono">
              Net £{cost.netSubtotal.toLocaleString()}
            </span>
          </div>
          <div className="text-base sm:text-lg font-black font-mono tracking-tight">
            £{cost.grandTotalGbp.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </div>
          <span className="text-[10px] text-emerald-100 block">Incl {cost.vatRatePercent}% VAT</span>
        </div>
      </div>

      {/* EDIT COMMERCIAL PARAMETERS MODAL */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl">
            {/* Modal Header */}
            <div className="flex justify-between items-start border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-extrabold text-[#145E36] uppercase tracking-wider">CPQ Pricing Engine</span>
                <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <Sliders className="h-4 w-4 text-[#145E36]" /> Commercial Cost & Profit Adjuster
                </h3>
                <p className="text-xs text-slate-500">Fine-tune labour rates, logistics, and VAT percentage for this quotation.</p>
              </div>
              <button
                onClick={() => setShowEditModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Category Tabs */}
            <div className="flex border-b border-slate-200 gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('labour')}
                className={`pb-2.5 px-3 text-xs font-bold transition border-b-2 cursor-pointer ${
                  activeTab === 'labour'
                    ? 'border-[#145E36] text-[#145E36]'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                Labour & Installation
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('logistics')}
                className={`pb-2.5 px-3 text-xs font-bold transition border-b-2 cursor-pointer ${
                  activeTab === 'logistics'
                    ? 'border-[#145E36] text-[#145E36]'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                Logistics & Transport
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('vat')}
                className={`pb-2.5 px-3 text-xs font-bold transition border-b-2 cursor-pointer ${
                  activeTab === 'vat'
                    ? 'border-[#145E36] text-[#145E36]'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                VAT & Tax Rates
              </button>
            </div>

            {/* TAB CONTENT */}
            <div className="space-y-4 text-xs">
              {/* TAB 1: LABOUR */}
              {activeTab === 'labour' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Engineers Count</label>
                      <input
                        type="number"
                        min="1"
                        max="10"
                        value={draftEngineers}
                        onChange={(e) => {
                          const val = parseInt(e.target.value) || 1;
                          setDraftEngineers(val);
                          // Auto calculate labour price draft if no manual override typed
                          const calculatedCost = draftDays * val * draftDayRate * 1.35;
                          setDraftLabourPrice(calculatedCost.toFixed(2));
                        }}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-bold focus:outline-none focus:border-[#145E36]"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Installation Days</label>
                      <input
                        type="number"
                        min="1"
                        max="30"
                        value={draftDays}
                        onChange={(e) => {
                          const val = parseInt(e.target.value) || 1;
                          setDraftDays(val);
                          const calculatedCost = val * draftEngineers * draftDayRate * 1.35;
                          setDraftLabourPrice(calculatedCost.toFixed(2));
                        }}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-bold focus:outline-none focus:border-[#145E36]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Daily Engineer Rate Cost (£/day)</label>
                    <input
                      type="number"
                      step="10"
                      value={draftDayRate}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value) || 0;
                        setDraftDayRate(val);
                        const calculatedCost = draftDays * draftEngineers * val * 1.35;
                        setDraftLabourPrice(calculatedCost.toFixed(2));
                      }}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-bold focus:outline-none focus:border-[#145E36]"
                    />
                  </div>

                  <div className="pt-2 border-t border-slate-100">
                    <label className="font-bold text-slate-900 block mb-1">
                      Total Labour Selling Price Override (£)
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 font-bold text-slate-400">£</span>
                      <input
                        type="number"
                        step="10"
                        value={draftLabourPrice}
                        onChange={(e) => setDraftLabourPrice(e.target.value)}
                        placeholder="e.g. 1350.00"
                        className="w-full pl-7 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-black text-sm focus:outline-none focus:border-[#145E36]"
                      />
                    </div>
                    <span className="text-[10px] text-slate-400 block mt-1">
                      Calculated Total: {draftDays * 8 * draftEngineers} Hours ({draftDays} Days • {draftEngineers} Engs)
                    </span>
                  </div>
                </div>
              )}

              {/* TAB 2: LOGISTICS */}
              {activeTab === 'logistics' && (
                <div className="space-y-4">
                  <div>
                    <label className="font-bold text-slate-900 block mb-1">Logistics / Delivery Selling Price (£)</label>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 font-bold text-slate-400">£</span>
                      <input
                        type="number"
                        step="10"
                        value={draftLogisticsSelling}
                        onChange={(e) => setDraftLogisticsSelling(e.target.value)}
                        className="w-full pl-7 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-black text-sm focus:outline-none focus:border-[#145E36]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Internal Freight / Logistics Cost (£)</label>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 font-bold text-slate-400">£</span>
                      <input
                        type="number"
                        step="10"
                        value={draftLogisticsCost}
                        onChange={(e) => setDraftLogisticsCost(e.target.value)}
                        className="w-full pl-7 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-bold focus:outline-none focus:border-[#145E36]"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: VAT */}
              {activeTab === 'vat' && (
                <div className="space-y-4">
                  <label className="font-bold text-slate-900 block mb-1">Select Applicable VAT Rate</label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setDraftVatRate(20)}
                      className={`p-3 rounded-xl border text-center transition cursor-pointer ${
                        draftVatRate === 20
                          ? 'border-[#145E36] bg-[#145E36]/10 text-[#145E36] font-black'
                          : 'border-slate-200 hover:border-slate-300 font-bold text-slate-700'
                      }`}
                    >
                      <div className="text-sm font-black">20%</div>
                      <div className="text-[10px] text-slate-500">UK Standard Rate</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDraftVatRate(0)}
                      className={`p-3 rounded-xl border text-center transition cursor-pointer ${
                        draftVatRate === 0
                          ? 'border-[#145E36] bg-[#145E36]/10 text-[#145E36] font-black'
                          : 'border-slate-200 hover:border-slate-300 font-bold text-slate-700'
                      }`}
                    >
                      <div className="text-sm font-black">0%</div>
                      <div className="text-[10px] text-slate-500">Export / Zero-Rated</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDraftVatRate(5)}
                      className={`p-3 rounded-xl border text-center transition cursor-pointer ${
                        draftVatRate === 5
                          ? 'border-[#145E36] bg-[#145E36]/10 text-[#145E36] font-black'
                          : 'border-slate-200 hover:border-slate-300 font-bold text-slate-700'
                      }`}
                    >
                      <div className="text-sm font-black">5%</div>
                      <div className="text-[10px] text-slate-500">Reduced Rate</div>
                    </button>
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Custom VAT Percentage (%)</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.5"
                      value={draftVatRate}
                      onChange={(e) => setDraftVatRate(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-bold focus:outline-none focus:border-[#145E36]"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Modal Actions */}
            <div className="flex justify-between items-center border-t border-slate-100 pt-4">
              {onResetCommercials && (
                <button
                  type="button"
                  onClick={() => {
                    onResetCommercials();
                    setShowEditModal(false);
                  }}
                  className="text-xs font-bold text-slate-500 hover:text-slate-800 flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Reset Defaults
                </button>
              )}
              <div className="flex items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleApplyChanges}
                  className="px-5 py-2 bg-[#145E36] hover:bg-[#0E4226] text-white rounded-xl font-bold shadow-xs flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Check className="h-4 w-4" /> Apply Commercials
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
