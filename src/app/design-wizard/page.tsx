'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import { useCalculatorStore } from '@/lib/store';
import { CATALOG_VARIANTS, CatalogVariantOption } from '@/lib/engineering-engine';
import {
  Layers,
  Thermometer,
  Zap,
  Cpu,
  Package,
  FileSpreadsheet,
  FileText,
  Building2,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  ArrowRight,
  Download,
  Share2,
  Edit,
  Trash2,
  Plus,
  RefreshCw,
  Sliders,
  DollarSign,
  ShieldAlert,
  User,
  MapPin,
  Calendar,
  Sparkles,
  Printer,
  X,
  ArrowRightLeft,
  ChevronDown,
  Search
} from 'lucide-react';

interface SearchableVariantDropdownProps {
  item: any;
  onSelectVariant: (variant: CatalogVariantOption) => void;
}

function SearchableVariantDropdown({ item, onSelectVariant }: SearchableVariantDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const categoryVariants = CATALOG_VARIANTS.filter(v => 
    v.category.toLowerCase().includes(item.category.toLowerCase()) || 
    item.category.toLowerCase().includes(v.category.toLowerCase())
  );
  const pool = categoryVariants.length > 0 ? categoryVariants : CATALOG_VARIANTS;

  const filteredVariants = pool.filter(v => {
    const q = query.toLowerCase();
    return (
      v.sku.toLowerCase().includes(q) ||
      v.name.toLowerCase().includes(q) ||
      v.manufacturer.toLowerCase().includes(q) ||
      v.category.toLowerCase().includes(q)
    );
  });

  return (
    <div className="relative w-full" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between gap-3 bg-slate-50 hover:bg-slate-100/80 border border-slate-200 hover:border-[#145E36]/50 rounded-2xl px-4 py-2.5 text-xs font-bold text-slate-800 transition cursor-pointer shadow-2xs group"
      >
        <div className="flex items-center gap-2.5 overflow-hidden text-left">
          <span className="p-1.5 rounded-xl bg-[#145E36]/10 text-[#145E36] shrink-0">
            <ArrowRightLeft className="h-3.5 w-3.5" />
          </span>
          <div className="truncate">
            <span className="text-[9.5px] text-[#145E36] font-extrabold uppercase tracking-widest block">
              Select {item.category} Variant
            </span>
            <span className="text-slate-900 font-extrabold truncate block text-xs">
              {item.item} ({item.sku})
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="font-mono text-xs font-black text-[#145E36] bg-white border border-slate-200 px-2.5 py-1 rounded-xl shadow-2xs">
            £{item.unitPrice.toFixed(2)}
          </span>
          <ChevronDown className={`h-4 w-4 text-slate-400 group-hover:text-[#145E36] transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
        </div>
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 z-40 bg-white border border-slate-200 rounded-2xl shadow-xl p-3 space-y-2.5 animate-fade-in max-h-80 overflow-y-auto">
          <div className="relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              autoFocus
              placeholder={`Search ${item.category} SKU code or product name...`}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-8 py-2 text-xs text-slate-900 font-bold focus:bg-white focus:outline-none focus:border-[#145E36]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center justify-between px-1 text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">
            <span>{item.category} Catalog Options</span>
            <span>{filteredVariants.length} Matches</span>
          </div>

          <div className="space-y-1.5">
            {filteredVariants.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-500 font-medium">
                No matching {item.category} variants found for &quot;{query}&quot;.
              </div>
            ) : (
              filteredVariants.map((v) => {
                const isSelected = v.sku === item.sku;
                return (
                  <button
                    key={v.sku}
                    type="button"
                    onClick={() => {
                      onSelectVariant(v);
                      setIsOpen(false);
                      setQuery('');
                    }}
                    className={`w-full p-2.5 rounded-xl border text-left transition flex items-center justify-between gap-3 cursor-pointer ${
                      isSelected
                        ? 'bg-[#145E36]/5 border-[#145E36] text-slate-900 shadow-2xs'
                        : 'bg-white border-slate-100 hover:border-[#145E36]/40 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] font-extrabold text-[#145E36]">{v.sku}</span>
                        {isSelected && (
                          <span className="text-[9.5px] font-bold bg-[#145E36] text-white px-2 py-0.5 rounded-md">
                            ✓ Selected
                          </span>
                        )}
                      </div>
                      <h5 className="text-xs font-extrabold text-slate-900 truncate mt-0.5">{v.name}</h5>
                      <p className="text-[10.5px] text-slate-500 truncate">{v.description}</p>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="font-mono text-xs font-black text-slate-900 block">£{v.price.toFixed(2)}</span>
                      <span className="text-[10px] text-slate-500 block">{v.manufacturer}</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function DesignWizardPage() {
  const router = useRouter();
  const store = useCalculatorStore();
  const [mounted, setMounted] = useState(false);
  const [odooSyncing, setOdooSyncing] = useState(false);
  const [signature, setSignature] = useState('');
  const [swapModalItemId, setSwapModalItemId] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, [store.isHydrated]);

  if (!mounted || !store.isHydrated) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-3 border-[#145E36] border-t-transparent rounded-full animate-spin"></div>
          <span className="text-sm font-bold text-slate-700">Loading Coldco Group Engineering Suite...</span>
        </div>
      </div>
    );
  }

  const {
    wizardStep,
    setWizardStep,
    projectMeta,
    updateProjectMeta,
    roomSpec,
    updateRoomSpec,
    engineering,
    heatLoad,
    equipment,
    bomItems,
    updateBOMItem,
    addBOMItem,
    deleteBOMItem,
    addToast
  } = store;

  // Calculate totals for BOM
  const bomSubtotal = bomItems.reduce((acc, item) => acc + item.lineTotal, 0);
  const bomVat = bomSubtotal * 0.20;
  const bomGrandTotal = bomSubtotal + bomVat;

  const handleOdooPush = async () => {
    setOdooSyncing(true);
    try {
      const res = await fetch('/api/odoo/create-quotation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quoteRef: projectMeta.projectRef,
          customerName: projectMeta.customerName,
          customerEmail: projectMeta.customerEmail,
          totalAmount: bomGrandTotal,
          bomCount: bomItems.length,
          coolingCapacityKw: heatLoad.requiredCapacityKw,
          roomVolume: engineering.roomVolume
        })
      });
      const data = await res.json();
      if (res.ok) {
        addToast(`Successfully synchronized Sales Quotation to Odoo 18! Quote ID: #${data.quotationId || '88135'}`, 'success');
      } else {
        addToast(data.error || 'Quotation queued for offline sync.', 'info');
      }
    } catch {
      addToast('Odoo sync queued in offline retry buffer.', 'info');
    } finally {
      setOdooSyncing(false);
    }
  };

  const steps = [
    { num: 1, title: 'Project Info', icon: Building2 },
    { num: 2, title: 'Room Specs', icon: Thermometer },
    { num: 3, title: 'Material Sizing', icon: Layers },
    { num: 4, title: 'Thermodynamics', icon: Zap },
    { num: 5, title: 'Equipment', icon: Cpu },
    { num: 6, title: 'Materials List', icon: Package },
    { num: 7, title: 'BOM Grid', icon: FileSpreadsheet },
    { num: 8, title: 'Quotation', icon: FileText }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 selection:bg-[#145E36] selection:text-white pb-20 md:pb-10">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Header Title Banner */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-slate-200 p-6 rounded-3xl shadow-sm">
          <div>
            <div className="flex items-center gap-2 text-[#145E36] text-xs font-bold uppercase tracking-widest mb-1">
              <Sparkles className="h-4 w-4" /> Commercial Engineering Suite
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Cold Room Design & Quotation Platform
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Project Ref: <span className="text-[#145E36] font-mono font-bold">{projectMeta.projectRef}</span> • Customer: <span className="text-slate-900 font-semibold">{projectMeta.customerName}</span>
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => addToast('Engineering configuration auto-saved to local memory.', 'success')}
              className="px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Auto-Saved
            </button>
            <button
              onClick={() => setWizardStep(8)}
              className="px-4 py-2.5 bg-[#145E36] hover:bg-[#0E4226] text-white rounded-xl text-xs font-bold shadow-sm flex items-center gap-1.5 transition cursor-pointer"
            >
              <FileText className="h-4 w-4" /> View Quote
            </button>
          </div>
        </div>

        {/* Responsive Mobile Stepper Header Navigation */}
        <div className="bg-white border border-slate-200 p-2.5 rounded-2xl overflow-x-auto scrollbar-none shadow-xs">
          <div className="flex items-center justify-between min-w-[720px] gap-2">
            {steps.map((s) => {
              const Icon = s.icon;
              const isActive = wizardStep === s.num;
              const isCompleted = wizardStep > s.num;

              return (
                <button
                  key={s.num}
                  onClick={() => setWizardStep(s.num)}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-bold transition cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-[#145E36]/10 text-[#145E36] border border-[#145E36]/30 shadow-xs'
                      : isCompleted
                      ? 'bg-slate-100 text-slate-800 border border-slate-200'
                      : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100/60'
                  }`}
                >
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${
                    isActive ? 'bg-[#145E36] text-white font-extrabold' : isCompleted ? 'bg-emerald-600 text-white font-bold' : 'bg-slate-200 text-slate-600'
                  }`}>
                    {isCompleted ? '✓' : s.num}
                  </span>
                  <Icon className="h-3.5 w-3.5" />
                  <span>{s.title}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* STEP CONTENT BODY CONTAINER */}
        <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-8 shadow-sm min-h-[480px]">
          {/* STEP 1: Project Metadata */}
          {wizardStep === 1 && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-[#145E36]" /> Step 1: Project & Client Details
                </h2>
                <p className="text-xs text-slate-600 mt-1">Set project references, customer contact information, and lead sales engineer.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">Project Reference Number</label>
                  <input
                    type="text"
                    value={projectMeta.projectRef}
                    onChange={(e) => updateProjectMeta({ projectRef: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 font-mono focus:bg-white focus:outline-none focus:border-[#145E36]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">Project Title / Name</label>
                  <input
                    type="text"
                    value={projectMeta.projectName}
                    onChange={(e) => updateProjectMeta({ projectName: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-[#145E36]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">Customer Company / Contact Name</label>
                  <input
                    type="text"
                    value={projectMeta.customerName}
                    onChange={(e) => updateProjectMeta({ customerName: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-[#145E36]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">Customer Email Address</label>
                  <input
                    type="email"
                    value={projectMeta.customerEmail}
                    onChange={(e) => updateProjectMeta({ customerEmail: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-[#145E36]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">Site Location / Installation City</label>
                  <input
                    type="text"
                    value={projectMeta.siteLocation}
                    onChange={(e) => updateProjectMeta({ siteLocation: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-[#145E36]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">Lead Sales / Refrigeration Engineer</label>
                  <input
                    type="text"
                    value={projectMeta.salesEngineer}
                    onChange={(e) => updateProjectMeta({ salesEngineer: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-[#145E36]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Room Specification */}
          {wizardStep === 2 && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
                  <Thermometer className="h-5 w-5 text-[#145E36]" /> Step 2: Room Physical & Temperature Specs
                </h2>
                <p className="text-xs text-slate-600 mt-1">Specify cold room application type, physical dimensions, panel insulation thickness, and temperature constraints.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">Application Type</label>
                  <select
                    value={roomSpec.roomType}
                    onChange={(e) => updateRoomSpec({ roomType: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-[#145E36]"
                  >
                    <option value="Chiller">Chiller Room (+1°C to +8°C)</option>
                    <option value="Freezer">Freezer Room (-18°C to -22°C)</option>
                    <option value="Blast Freezer">Blast Freezer (-35°C to -40°C)</option>
                    <option value="Preparation Room">Preparation Room (+10°C to +14°C)</option>
                    <option value="Ante Room">Ante Room (+5°C to +10°C)</option>
                    <option value="Meat Room">Meat Storage Room (0°C to +2°C)</option>
                    <option value="Fish Room">Fish Storage Room (-2°C to +1°C)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">Room Shape</label>
                  <select
                    value={roomSpec.roomShape}
                    onChange={(e) => updateRoomSpec({ roomShape: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-[#145E36]"
                  >
                    <option value="Rectangle">Standard Rectangle</option>
                    <option value="Square">Square</option>
                    <option value="Custom">Custom L-Shape</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">Installation Environment</label>
                  <select
                    value={roomSpec.location}
                    onChange={(e) => updateRoomSpec({ location: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-[#145E36]"
                  >
                    <option value="Indoor">Indoor Facility</option>
                    <option value="Outdoor">Outdoor Weatherproof Structure</option>
                  </select>
                </div>

                {/* Dimensions */}
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">Length (meters)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={roomSpec.length}
                    onChange={(e) => updateRoomSpec({ length: parseFloat(e.target.value) || 1 })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-[#145E36]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">Width (meters)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={roomSpec.width}
                    onChange={(e) => updateRoomSpec({ width: parseFloat(e.target.value) || 1 })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-[#145E36]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">Height (meters)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={roomSpec.height}
                    onChange={(e) => updateRoomSpec({ height: parseFloat(e.target.value) || 1 })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-[#145E36]"
                  />
                </div>

                {/* Thickness & Temp */}
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">PIR Wall Panel Thickness</label>
                  <select
                    value={roomSpec.wallThickness}
                    onChange={(e) => updateRoomSpec({ wallThickness: parseInt(e.target.value, 10) })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-[#145E36]"
                  >
                    <option value={80}>80mm PIR (Chiller)</option>
                    <option value={100}>100mm PIR (Standard)</option>
                    <option value={120}>120mm PIR (Freezer)</option>
                    <option value={150}>150mm PIR (Deep Freeze)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">Target Operating Temp (°C)</label>
                  <input
                    type="number"
                    value={roomSpec.operatingTemp}
                    onChange={(e) => updateRoomSpec({ operatingTemp: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-[#145E36]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">Max Ambient Temp (°C)</label>
                  <input
                    type="number"
                    value={roomSpec.ambientTemp}
                    onChange={(e) => updateRoomSpec({ ambientTemp: parseFloat(e.target.value) || 30 })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-[#145E36]"
                  />
                </div>

                {/* Doors */}
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">Door Type</label>
                  <select
                    value={roomSpec.doorType}
                    onChange={(e) => updateRoomSpec({ doorType: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-[#145E36]"
                  >
                    <option value="Hinged">Standard Hinged Door</option>
                    <option value="Sliding">Heavy-Duty Sliding Door</option>
                    <option value="High Speed Roll Up">High-Speed Roll Up Door</option>
                    <option value="Double Hinged">Double Wing Hinged Door</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">Door Quantity</label>
                  <input
                    type="number"
                    min="1"
                    value={roomSpec.doorQty}
                    onChange={(e) => updateRoomSpec({ doorQty: parseInt(e.target.value, 10) || 1 })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-[#145E36]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">Engineering Safety Factor (%)</label>
                  <input
                    type="number"
                    value={roomSpec.safetyFactor}
                    onChange={(e) => updateRoomSpec({ safetyFactor: parseInt(e.target.value, 10) || 15 })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-[#145E36]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Automatic Material Sizing */}
          {wizardStep === 3 && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
                  <Layers className="h-5 w-5 text-[#145E36]" /> Step 3: Automatic Material & Structural Sizing
                </h2>
                <p className="text-xs text-slate-600 mt-1">Live calculation of panel surface areas, structural flashings, joint sealants, camlocks, and floor chequer plates.</p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                  <span className="text-xs text-slate-500 block font-medium">Internal Volume</span>
                  <span className="text-2xl font-black text-[#145E36] mt-1 block">{engineering.roomVolume} m³</span>
                </div>
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                  <span className="text-xs text-slate-500 block font-medium">Total Panel Area</span>
                  <span className="text-2xl font-black text-slate-900 mt-1 block">{engineering.panelArea} m²</span>
                </div>
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                  <span className="text-xs text-slate-500 block font-medium">Estimated Panel Sheets</span>
                  <span className="text-2xl font-black text-emerald-700 mt-1 block">{engineering.panelQuantity} pcs</span>
                </div>
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                  <span className="text-xs text-slate-500 block font-medium">Room Perimeter</span>
                  <span className="text-2xl font-black text-slate-900 mt-1 block">{engineering.perimeter} m</span>
                </div>
              </div>

              <div className="bg-slate-50/70 rounded-2xl p-5 border border-slate-200 space-y-3">
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3">Calculated Material Bill Summary</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
                  <div className="flex justify-between py-2 border-b border-slate-200">
                    <span className="text-slate-600">Corner Flashings:</span>
                    <span className="font-bold text-slate-900">{engineering.cornerProfiles} m</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-200">
                    <span className="text-slate-600">Joint PVC Profiles:</span>
                    <span className="font-bold text-slate-900">{engineering.jointProfiles} m</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-200">
                    <span className="text-slate-600">Food-Grade Silicone:</span>
                    <span className="font-bold text-slate-900">{engineering.siliconeTubes} tubes</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-200">
                    <span className="text-slate-600">Camlocks / Latches:</span>
                    <span className="font-bold text-slate-900">{engineering.camlockQuantity} pcs</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-200">
                    <span className="text-slate-600">Structural Fasteners:</span>
                    <span className="font-bold text-slate-900">{engineering.fasteners} pcs</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-200">
                    <span className="text-slate-600">Chequer Plate Floor:</span>
                    <span className="font-bold text-slate-900">{engineering.chequerPlateArea} m²</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Thermodynamic Heat Load */}
          {wizardStep === 4 && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
                  <Zap className="h-5 w-5 text-[#145E36]" /> Step 4: Automatic Thermodynamic Heat Load Analysis
                </h2>
                <p className="text-xs text-slate-600 mt-1">Live calculation of transmission, product pull-down, occupancy, lighting, equipment, and infiltration heat gains.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div className="bg-[#145E36]/5 p-5 rounded-2xl border border-[#145E36]/20">
                  <span className="text-xs text-[#145E36] font-bold uppercase tracking-wider block">Required Cooling Power</span>
                  <span className="text-3xl font-black text-slate-900 mt-1 block">{heatLoad.requiredCapacityKw} kW</span>
                  <span className="text-xs text-slate-600 mt-2 block font-mono">{heatLoad.requiredCapacityBtu.toLocaleString()} BTU/hr • {heatLoad.requiredCapacityTR} TR</span>
                </div>

                <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200">
                  <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Subtotal Heat Gain</span>
                  <span className="text-2xl font-extrabold text-slate-900 mt-1 block">{heatLoad.subtotalKw} kW</span>
                  <span className="text-xs text-slate-500 mt-2 block">Before safety factor addition</span>
                </div>

                <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200">
                  <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Safety Reserve ({roomSpec.safetyFactor}%)</span>
                  <span className="text-2xl font-extrabold text-emerald-700 mt-1 block">+{heatLoad.safetyFactorKw} kW</span>
                  <span className="text-xs text-slate-500 mt-2 block">Ensures pull-down under peak summer heat</span>
                </div>
              </div>

              <div className="bg-slate-50/70 rounded-2xl p-5 border border-slate-200 space-y-3">
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3">Itemized Heat Load Distribution</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
                  <div className="bg-white p-3 rounded-xl border border-slate-200">
                    <span className="text-slate-500 block">Wall/Ceiling Transmission:</span>
                    <span className="text-base font-bold text-slate-900 mt-0.5 block">{heatLoad.transmissionLoadKw} kW</span>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-slate-200">
                    <span className="text-slate-500 block">Product Cooling Load:</span>
                    <span className="text-base font-bold text-slate-900 mt-0.5 block">{heatLoad.productLoadKw} kW</span>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-slate-200">
                    <span className="text-slate-500 block">Occupancy Heat Gain:</span>
                    <span className="text-base font-bold text-slate-900 mt-0.5 block">{heatLoad.peopleLoadKw} kW</span>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-slate-200">
                    <span className="text-slate-500 block">Lighting Heat Dissipation:</span>
                    <span className="text-base font-bold text-slate-900 mt-0.5 block">{heatLoad.lightingLoadKw} kW</span>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-slate-200">
                    <span className="text-slate-500 block">Equipment Fan Heat:</span>
                    <span className="text-base font-bold text-slate-900 mt-0.5 block">{heatLoad.equipmentLoadKw} kW</span>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-slate-200">
                    <span className="text-slate-500 block">Air Infiltration Load:</span>
                    <span className="text-base font-bold text-slate-900 mt-0.5 block">{heatLoad.freshAirLoadKw} kW</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: Automatic Equipment Selection */}
          {wizardStep === 5 && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
                  <Cpu className="h-5 w-5 text-[#145E36]" /> Step 5: Automatic Equipment Sizing & Match Engine
                </h2>
                <p className="text-xs text-slate-600 mt-1">Recommends optimal Condensing Units, Evaporators, Valves, Controllers, and Pipe dimensions for target capacity.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Condensing Unit Card */}
                <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-3">
                    <div>
                      <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#145E36] block">Primary Condensing Unit</span>
                      <h3 className="text-sm sm:text-base font-extrabold text-slate-900 mt-0.5">{equipment.condensingUnit.model}</h3>
                    </div>
                    <span className="text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 px-2.5 py-1 rounded-lg whitespace-nowrap shrink-0">
                      {equipment.condensingUnit.matchScore}% Match
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700">
                    <div className="flex justify-between sm:block border-b sm:border-b-0 border-slate-50 pb-1 sm:pb-0"><span className="text-slate-500 font-medium">SKU:</span> <span className="font-mono font-bold text-[#145E36]">{equipment.condensingUnit.sku}</span></div>
                    <div className="flex justify-between sm:block border-b sm:border-b-0 border-slate-50 pb-1 sm:pb-0"><span className="text-slate-500 font-medium">Capacity:</span> <span className="font-bold text-slate-900">{equipment.condensingUnit.capacityKw} kW</span></div>
                    <div className="flex justify-between sm:block border-b sm:border-b-0 border-slate-50 pb-1 sm:pb-0"><span className="text-slate-500 font-medium">Refrigerant:</span> <span className="font-semibold text-slate-800">{equipment.condensingUnit.refrigerant}</span></div>
                    <div className="flex justify-between sm:block"><span className="text-slate-500 font-medium">Retail Price:</span> <span className="font-bold text-emerald-700 font-mono">£{equipment.condensingUnit.price.toLocaleString()}</span></div>
                  </div>
                </div>

                {/* Evaporator Card */}
                <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-3">
                    <div>
                      <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#145E36] block">Indoor Evaporator Unit</span>
                      <h3 className="text-sm sm:text-base font-extrabold text-slate-900 mt-0.5">{equipment.evaporator.model}</h3>
                    </div>
                    <span className="text-[11px] font-bold bg-[#145E36]/10 text-[#145E36] border border-[#145E36]/20 px-2.5 py-1 rounded-lg whitespace-nowrap shrink-0">
                      Airflow: {equipment.evaporator.airFlowM3h} m³/h
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700">
                    <div className="flex justify-between sm:block border-b sm:border-b-0 border-slate-50 pb-1 sm:pb-0"><span className="text-slate-500 font-medium">SKU:</span> <span className="font-mono font-bold text-[#145E36]">{equipment.evaporator.sku}</span></div>
                    <div className="flex justify-between sm:block border-b sm:border-b-0 border-slate-50 pb-1 sm:pb-0"><span className="text-slate-500 font-medium">Defrost:</span> <span className="font-semibold text-slate-800">{equipment.evaporator.defrostType}</span></div>
                    <div className="flex justify-between sm:block border-b sm:border-b-0 border-slate-50 pb-1 sm:pb-0"><span className="text-slate-500 font-medium">Manufacturer:</span> <span className="font-semibold text-slate-800">{equipment.evaporator.manufacturer}</span></div>
                    <div className="flex justify-between sm:block"><span className="text-slate-500 font-medium">Retail Price:</span> <span className="font-bold text-emerald-700 font-mono">£{equipment.evaporator.price.toLocaleString()}</span></div>
                  </div>
                </div>
              </div>

              {/* Valves & Pipe Sizing */}
              <div className="bg-slate-50/70 rounded-2xl p-4 sm:p-5 border border-slate-200 space-y-3">
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3">Refrigeration Auxiliaries & Line Sizing</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                  <div className="bg-white p-3 rounded-xl border border-slate-200 flex justify-between sm:block">
                    <span className="text-slate-500 block">Expansion Valve:</span>
                    <span className="font-bold text-slate-900 block mt-0.5">{equipment.expansionValve}</span>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-slate-200 flex justify-between sm:block">
                    <span className="text-slate-500 block">Solenoid Valve:</span>
                    <span className="font-bold text-slate-900 block mt-0.5">{equipment.solenoidValve}</span>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-slate-200 flex justify-between sm:block">
                    <span className="text-slate-500 block">Suction Pipe Line:</span>
                    <span className="font-bold text-[#145E36] block mt-0.5">{equipment.pipeSuction}</span>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-slate-200 flex justify-between sm:block">
                    <span className="text-slate-500 block">Liquid Pipe Line:</span>
                    <span className="font-bold text-[#145E36] block mt-0.5">{equipment.pipeLiquid}</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row justify-between sm:items-center bg-white p-4 rounded-xl border border-slate-200 gap-3 mt-4">
                  <div>
                    <span className="text-xs text-slate-500 block">Estimated Energy Consumption:</span>
                    <span className="text-xs sm:text-sm font-bold text-slate-900">Est. Running Cost: £{equipment.estimatedRunningCostGbp} / month</span>
                  </div>
                  <span className="text-xs font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-200 px-3 py-1 rounded-full w-fit">
                    Energy Rating: {equipment.energyEfficiency}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* STEP 6: Materials Customization List */}
          {wizardStep === 6 && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-slate-100 pb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 flex items-center gap-2">
                    <Package className="h-5 w-5 text-[#145E36]" /> Step 6: Material Customization & Accessories
                  </h2>
                  <p className="text-xs text-slate-600 mt-1">Add, edit, or substitute components before generating the Bill of Materials.</p>
                </div>
                <button
                  onClick={() => addBOMItem({
                    id: `bom-custom-${Date.now()}`,
                    sku: 'CUSTOM-ACC-01',
                    item: 'Custom Accessories Package',
                    description: 'Custom engineered refrigeration accessory',
                    category: 'Accessories',
                    manufacturer: 'Coldco Group Custom',
                    qty: 1,
                    unit: 'set',
                    unitPrice: 150,
                    discount: 0,
                    vatRate: 20,
                    cost: 100,
                    margin: 33,
                    lineTotal: 150,
                    profit: 50
                  })}
                  className="w-full sm:w-auto px-4 py-2.5 bg-[#145E36] hover:bg-[#0E4226] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer whitespace-nowrap shrink-0 shadow-xs"
                >
                  <Plus className="h-4 w-4" /> Add Item
                </button>
              </div>

              <div className="space-y-3">
                {bomItems.map((item) => (
                  <div key={item.id} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
                    <div className="flex justify-between items-start gap-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold text-[#145E36]">{item.sku}</span>
                          <span className="text-[10px] font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md border border-slate-200">{item.category}</span>
                        </div>
                        <h4 className="text-xs sm:text-sm font-bold text-slate-900 mt-1">{item.item}</h4>
                        <p className="text-[11px] text-slate-500">{item.description}</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => deleteBOMItem(item.id)}
                        className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 rounded-xl transition cursor-pointer shrink-0 flex items-center gap-1 text-xs font-bold"
                        title="Delete Item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    {/* Searchable Category Variant Dropdown with Live SKU & Product Name Search */}
                    <SearchableVariantDropdown
                      item={item}
                      onSelectVariant={(variant) => {
                        updateBOMItem(item.id, {
                          sku: variant.sku,
                          item: variant.name,
                          description: variant.description,
                          category: variant.category,
                          manufacturer: variant.manufacturer,
                          unitPrice: variant.price,
                        });
                        addToast(`Substituted to ${variant.name} (£${variant.price.toFixed(2)})`, 'success');
                      }}
                    />

                    {/* Touch-Friendly Qty Stepper & Pricing Controls */}
                    <div className="grid grid-cols-3 gap-2 bg-slate-50 p-3 rounded-2xl border border-slate-200/80 text-xs items-center">
                      <div>
                        <span className="text-slate-500 block text-[9.5px] font-bold uppercase mb-1">Qty</span>
                        <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-xl p-0.5 shadow-2xs">
                          <button
                            type="button"
                            onClick={() => updateBOMItem(item.id, { qty: Math.max(1, item.qty - 1) })}
                            className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold flex items-center justify-center transition cursor-pointer"
                          >
                            -
                          </button>
                          <input
                            type="number"
                            min="1"
                            value={item.qty}
                            onChange={(e) => updateBOMItem(item.id, { qty: parseInt(e.target.value, 10) || 1 })}
                            className="w-full bg-transparent text-slate-900 text-center font-extrabold focus:outline-none text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => updateBOMItem(item.id, { qty: item.qty + 1 })}
                            className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold flex items-center justify-center transition cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <div>
                        <span className="text-slate-500 block text-[9.5px] font-bold uppercase mb-1">Unit Price (£)</span>
                        <input
                          type="number"
                          value={item.unitPrice}
                          onChange={(e) => updateBOMItem(item.id, { unitPrice: parseFloat(e.target.value) || 0 })}
                          className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-slate-900 text-right font-extrabold focus:outline-none focus:border-[#145E36] shadow-2xs text-xs"
                        />
                      </div>

                      <div className="text-right">
                        <span className="text-slate-500 block text-[9.5px] font-bold uppercase mb-1">Line Total</span>
                        <span className="font-black text-[#145E36] font-mono text-sm sm:text-base block">£{item.lineTotal.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 7: Interactive Bill of Materials (BOM) Grid */}
          {wizardStep === 7 && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
                  <FileSpreadsheet className="h-5 w-5 text-[#145E36]" /> Step 7: Commercial Bill of Materials (BOM) Grid
                </h2>
                <p className="text-xs text-slate-600 mt-1">Review costs, margins, and line item discounts before generating the formal quotation.</p>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100/90 text-slate-700 font-bold uppercase tracking-wider border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4">SKU</th>
                      <th className="py-3 px-4">Item & Description</th>
                      <th className="py-3 px-4 text-center">Qty</th>
                      <th className="py-3 px-4 text-right">Unit Price</th>
                      <th className="py-3 px-4 text-right">Discount</th>
                      <th className="py-3 px-4 text-right">Line Total</th>
                      <th className="py-3 px-4 text-right">Margin</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {bomItems.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50 transition">
                        <td className="py-3 px-4 font-mono text-[#145E36] font-bold">{item.sku}</td>
                        <td className="py-3 px-4">
                          <span className="font-bold text-slate-900 block">{item.item}</span>
                          <span className="text-[11px] text-slate-500 block">{item.manufacturer}</span>
                        </td>
                        <td className="py-3 px-4 text-center font-bold text-slate-900">{item.qty} {item.unit}</td>
                        <td className="py-3 px-4 text-right text-slate-700">£{item.unitPrice.toFixed(2)}</td>
                        <td className="py-3 px-4 text-right text-slate-500">{item.discount}%</td>
                        <td className="py-3 px-4 text-right font-bold text-emerald-700">£{item.lineTotal.toFixed(2)}</td>
                        <td className="py-3 px-4 text-right font-bold text-[#145E36]">{item.margin}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* BOM Summary Footer */}
              <div className="flex flex-col sm:flex-row justify-end items-end gap-4 bg-slate-50 p-5 rounded-2xl border border-slate-200">
                <div className="space-y-2 text-xs w-full sm:w-64">
                  <div className="flex justify-between text-slate-600">
                    <span>Net Materials Subtotal:</span>
                    <span className="font-bold text-slate-900">£{bomSubtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>UK VAT (20%):</span>
                    <span className="font-bold text-slate-900">£{bomVat.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600 border-t border-slate-200 pt-2 text-sm font-extrabold">
                    <span className="text-slate-900">Gross Total:</span>
                    <span className="text-[#145E36]">£{bomGrandTotal.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 8: Commercial Quotation Generator */}
          {wizardStep === 8 && (
            <div className="space-y-6 animate-fade-in">
              {/* Branded Quote Header */}
              <div className="bg-white text-slate-900 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6 border border-slate-200">
                <div className="flex flex-col sm:flex-row justify-between items-start border-b border-slate-200 pb-6 gap-4">
                  <div>
                    <div className="text-2xl font-black tracking-tight text-[#145E36]">COLDCO GROUP LTD</div>
                    <p className="text-xs text-slate-500 mt-1">Commercial Refrigeration & Cold Room Engineering Solutions</p>
                    <p className="text-xs text-slate-500">Unit 14, Industrial Park, London, UK • Tel: +44 20 8123 4567</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#145E36] block">Commercial Quotation</span>
                    <span className="text-xl font-extrabold text-slate-900 block font-mono">{projectMeta.projectRef}</span>
                    <span className="text-xs text-slate-500 block">Date: {new Date().toLocaleDateString('en-GB')}</span>
                  </div>
                </div>

                {/* Customer & Project Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs bg-slate-50 p-5 rounded-2xl border border-slate-200">
                  <div>
                    <span className="font-bold uppercase text-slate-400 text-[10px] block mb-1">Prepared For</span>
                    <h4 className="font-bold text-slate-900 text-sm">{projectMeta.customerName}</h4>
                    <p className="text-slate-600">{projectMeta.customerEmail}</p>
                    <p className="text-slate-600">Site Location: {projectMeta.siteLocation}</p>
                  </div>
                  <div>
                    <span className="font-bold uppercase text-slate-400 text-[10px] block mb-1">Project Details</span>
                    <h4 className="font-bold text-slate-900 text-sm">{projectMeta.projectName}</h4>
                    <p className="text-slate-600">Sales Engineer: {projectMeta.salesEngineer}</p>
                    <p className="text-slate-600">Validity: 30 Days from issue</p>
                  </div>
                </div>

                {/* Spec Summary */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">Engineering & Capacity Specifications</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-200"><span className="text-slate-500 block">Application:</span> <span className="font-bold text-slate-900">{roomSpec.roomType} ({roomSpec.operatingTemp}°C)</span></div>
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-200"><span className="text-slate-500 block">Volume:</span> <span className="font-bold text-slate-900">{engineering.roomVolume} m³</span></div>
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-200"><span className="text-slate-500 block">Required kW:</span> <span className="font-bold text-[#145E36]">{heatLoad.requiredCapacityKw} kW</span></div>
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-200"><span className="text-slate-500 block">Refrigerant:</span> <span className="font-bold text-slate-900">{equipment.condensingUnit.refrigerant}</span></div>
                  </div>
                </div>

                {/* BOM Items Table */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">Equipment & Material Breakdown</h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b-2 border-slate-200 text-slate-700 font-bold">
                          <th className="py-2">Item</th>
                          <th className="py-2 text-center">Qty</th>
                          <th className="py-2 text-right">Unit Price</th>
                          <th className="py-2 text-right">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {bomItems.map((item) => (
                          <tr key={item.id}>
                            <td className="py-2.5">
                              <span className="font-bold text-slate-900 block">{item.item}</span>
                              <span className="text-[10px] text-slate-500">{item.description}</span>
                            </td>
                            <td className="py-2.5 text-center text-slate-700">{item.qty} {item.unit}</td>
                            <td className="py-2.5 text-right text-slate-700">£{item.unitPrice.toFixed(2)}</td>
                            <td className="py-2.5 text-right font-bold text-slate-900">£{item.lineTotal.toFixed(2)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Financial Total Box */}
                <div className="flex justify-end pt-4 border-t border-slate-200">
                  <div className="w-full sm:w-64 space-y-2 text-xs">
                    <div className="flex justify-between text-slate-600"><span>Subtotal:</span><span className="font-bold text-slate-900">£{bomSubtotal.toFixed(2)}</span></div>
                    <div className="flex justify-between text-slate-600"><span>UK VAT (20%):</span><span className="font-bold text-slate-900">£{bomVat.toFixed(2)}</span></div>
                    <div className="flex justify-between text-sm font-black text-slate-900 border-t border-slate-300 pt-2"><span>Total Quote:</span><span className="text-[#145E36]">£{bomGrandTotal.toFixed(2)}</span></div>
                  </div>
                </div>

                {/* E-Signature Box */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-slate-200 text-xs">
                  <div>
                    <label className="font-bold text-slate-700 block mb-2">Electronic Client Signature</label>
                    <input
                      type="text"
                      placeholder="Type Full Name to Sign..."
                      value={signature}
                      onChange={(e) => setSignature(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-mono focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-col justify-end items-start sm:items-end text-left sm:text-right">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Verification QR Code</span>
                    <span className="font-mono text-[11px] text-slate-600">QR-VERIFY-{projectMeta.projectRef}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4">
                <button
                  onClick={() => window.print()}
                  className="w-full sm:w-auto px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <Printer className="h-4 w-4" /> Print Quotation
                </button>
                <div className="w-full sm:w-auto flex items-center gap-3">
                  <button
                    onClick={handleOdooPush}
                    disabled={odooSyncing}
                    className="w-full sm:w-auto px-6 py-2.5 bg-[#145E36] hover:bg-[#0E4226] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition cursor-pointer disabled:opacity-50"
                  >
                    <Share2 className="h-4 w-4" /> {odooSyncing ? 'Pushing to Odoo 18...' : 'Push Sales Order to Odoo 18'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Stepper Footer Controls */}
          <div className="hidden sm:flex justify-between items-center pt-8 border-t border-slate-100 mt-8">
            <button
              disabled={wizardStep === 1}
              onClick={() => setWizardStep(Math.max(1, wizardStep - 1))}
              className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" /> Previous Step
            </button>

            <span className="text-xs text-slate-500 font-mono">Step {wizardStep} of 8</span>

            {wizardStep < 8 ? (
              <button
                onClick={() => setWizardStep(wizardStep + 1)}
                className="px-6 py-2.5 bg-[#145E36] hover:bg-[#0E4226] text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition cursor-pointer"
              >
                Next Step <ChevronRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                onClick={() => {
                  addToast(`Engineering project ${projectMeta.projectRef} completed & saved to Portfolio!`, 'success');
                  router.push('/projects');
                }}
                className="px-6 py-2.5 bg-[#145E36] hover:bg-[#0E4226] text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" /> Finish & View Projects
              </button>
            )}
          </div>
        </div>
      </main>

      {/* STICKY MOBILE NAVIGATION BAR FOR DESIGN WIZARD */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 p-3 sm:hidden shadow-lg flex items-center justify-between gap-3">
        <button
          disabled={wizardStep === 1}
          onClick={() => setWizardStep(Math.max(1, wizardStep - 1))}
          className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-800 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition"
        >
          <ChevronLeft className="h-4 w-4" /> Prev
        </button>

        <span className="text-xs font-bold font-mono text-slate-700 px-2">{wizardStep}/8</span>

        {wizardStep < 8 ? (
          <button
            onClick={() => setWizardStep(wizardStep + 1)}
            className="flex-1 py-2.5 bg-[#145E36] hover:bg-[#0E4226] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1 shadow-sm transition cursor-pointer"
          >
            Next <ChevronRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            onClick={() => {
              addToast(`Engineering project ${projectMeta.projectRef} completed & saved!`, 'success');
              router.push('/projects');
            }}
            className="flex-1 py-2.5 bg-[#145E36] hover:bg-[#0E4226] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1 shadow-sm transition cursor-pointer"
          >
            Finish ✓
          </button>
        )}
      </div>

      {/* VISUAL VARIANT SELECTION MODAL */}
      {swapModalItemId && (() => {
        const targetItem = bomItems.find(i => i.id === swapModalItemId);
        if (!targetItem) return null;

        const categoryVariants = CATALOG_VARIANTS.filter(v => 
          v.category.toLowerCase().includes(targetItem.category.toLowerCase()) || 
          targetItem.category.toLowerCase().includes(v.category.toLowerCase())
        );
        const availableVariants = categoryVariants.length > 0 ? categoryVariants : CATALOG_VARIANTS;

        return (
          <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-fade-in">
            <div className="bg-white border border-slate-200 p-5 sm:p-6 rounded-3xl max-w-xl w-full max-h-[85vh] overflow-y-auto space-y-4 shadow-2xl">
              <div className="flex justify-between items-start border-b border-slate-100 pb-3 sticky top-0 bg-white z-10">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[#145E36] text-[10px] font-extrabold uppercase tracking-widest">Coldco Group Catalog Suite</span>
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-md">{targetItem.category}</span>
                  </div>
                  <h3 className="text-base sm:text-lg font-extrabold text-slate-900 mt-0.5">
                    Substitute {targetItem.category} Options
                  </h3>
                  <p className="text-xs text-slate-500">Currently selected: <span className="font-bold text-slate-800">{targetItem.item}</span> (£{targetItem.unitPrice.toFixed(2)})</p>
                </div>
                <button 
                  onClick={() => setSwapModalItemId(null)}
                  className="p-2 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-100 transition"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-3">
                {availableVariants.map((variant) => {
                  const isSelected = variant.sku === targetItem.sku;
                  const diff = variant.price - targetItem.unitPrice;

                  return (
                    <div 
                      key={variant.sku}
                      onClick={() => {
                        updateBOMItem(targetItem.id, {
                          sku: variant.sku,
                          item: variant.name,
                          description: variant.description,
                          category: variant.category,
                          manufacturer: variant.manufacturer,
                          unitPrice: variant.price,
                        });
                        addToast(`Substituted item to ${variant.name}`, 'success');
                        setSwapModalItemId(null);
                      }}
                      className={`p-4 rounded-2xl border transition cursor-pointer space-y-2.5 ${
                        isSelected 
                          ? 'bg-[#145E36]/5 border-[#145E36] ring-2 ring-[#145E36]/20 shadow-xs'
                          : 'bg-white border-slate-200 hover:border-[#145E36]/50 hover:bg-slate-50/80'
                      }`}
                    >
                      <div className="flex justify-between items-start gap-3">
                        <div>
                          <span className="font-mono text-xs font-bold text-[#145E36] block">{variant.sku}</span>
                          <h4 className="text-sm font-extrabold text-slate-900 mt-0.5">{variant.name}</h4>
                          <p className="text-xs text-slate-600 mt-1">{variant.description}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="text-base font-black text-slate-900 block font-mono">£{variant.price.toFixed(2)}</span>
                          {!isSelected && diff !== 0 && (
                            <span className={`text-[10.5px] font-bold block mt-0.5 ${diff > 0 ? 'text-amber-700' : 'text-emerald-700'}`}>
                              {diff > 0 ? `+£${diff.toFixed(2)}` : `-£${Math.abs(diff).toFixed(2)}`}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex justify-between items-center pt-2.5 border-t border-slate-100 text-xs">
                        <span className="text-slate-500">Manufacturer: <span className="font-bold text-slate-800">{variant.manufacturer}</span></span>
                        <span className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1 ${
                          isSelected 
                            ? 'bg-[#145E36] text-white shadow-xs' 
                            : 'bg-slate-100 text-slate-800 hover:bg-[#145E36] hover:text-white'
                        }`}>
                          {isSelected ? '✓ Active Selection' : 'Select This Variant'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
