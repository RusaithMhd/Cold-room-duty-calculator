'use client';

import React, { useState, useCallback, useMemo } from 'react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { useCalculatorStore } from '@/lib/store';
import { getProductImage } from '@/core/engineering/services/materials-calc.service';
import ColdRoomVisualizer from '@/components/visualizer/ColdRoomVisualizer';
import {
  Building2, Thermometer, Cpu, Package, FileText, AlertTriangle, Info,
  CheckCircle2, RefreshCw, Sparkles, Share2, ChevronDown, ChevronUp,
  Plus, Minus, Trash2, ArrowRightLeft, Search, X, Zap, TrendingUp,
  Settings, Home, BarChart3, Shield, Lightbulb, Wind, Droplets,
  DoorOpen, Layers, Timer, Users, Download, Edit3, Copy, ExternalLink,
  CheckCircle, TriangleAlert
} from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────
interface AccordionSection {
  id: string;
  label: string;
  icon: React.ElementType;
  badge?: string | number;
}

interface BOMCardProps {
  item: any;
  onUpdate: (id: string, updates: any) => void;
  onDelete: (id: string) => void;
}

// ─── BOM Editable Card Component ─────────────────────────────────────────────
function BOMCard({ item, onUpdate, onDelete }: BOMCardProps) {
  const [expanded, setExpanded] = useState(false);

  const categoryColor: Record<string, string> = {
    'Panels': 'bg-blue-50 text-blue-700 border-blue-200',
    'Doors': 'bg-purple-50 text-purple-700 border-purple-200',
    'Condensing Units': 'bg-orange-50 text-orange-700 border-orange-200',
    'Evaporators': 'bg-cyan-50 text-cyan-700 border-cyan-200',
    'Controllers': 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'Hardware': 'bg-slate-100 text-slate-700 border-slate-200',
    'Lighting': 'bg-amber-50 text-amber-700 border-amber-200',
    'Accessories': 'bg-pink-50 text-pink-700 border-pink-200',
    'Sealants': 'bg-teal-50 text-teal-700 border-teal-200',
  };
  const catClass = categoryColor[item.category] || 'bg-slate-100 text-slate-700 border-slate-200';

  const handleQtyChange = (delta: number) => {
    const newQty = Math.max(1, item.qty + delta);
    const discountedUnit = item.unitPrice * (1 - item.discount / 100);
    onUpdate(item.id, { qty: newQty, lineTotal: parseFloat((newQty * discountedUnit).toFixed(2)) });
  };

  const handleDiscountChange = (val: number) => {
    const d = Math.min(50, Math.max(0, val));
    const discountedUnit = item.unitPrice * (1 - d / 100);
    onUpdate(item.id, { discount: d, lineTotal: parseFloat((item.qty * discountedUnit).toFixed(2)) });
  };

  const handlePriceChange = (val: number) => {
    const p = Math.max(0, val);
    const discountedUnit = p * (1 - item.discount / 100);
    onUpdate(item.id, { unitPrice: p, lineTotal: parseFloat((item.qty * discountedUnit).toFixed(2)) });
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden transition-all duration-200 hover:border-[#145E36]/40 shadow-xs">
      {/* Card Header */}
      <div className="flex items-start gap-3 p-3.5">
        <img 
          src={item.imageUrl || getProductImage(item.sku, item.category)} 
          alt={item.item} 
          className="h-10 w-10 object-contain rounded-lg border border-slate-200 bg-white p-0.5 shrink-0 shadow-2xs mt-0.5" 
        />
        
        {/* Item info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[11px] font-mono text-slate-400 truncate">{item.sku}</p>
              <p className="text-xs font-bold text-slate-900 truncate mt-0.5">{item.item}</p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-xs font-black text-[#145E36] font-mono">£{item.lineTotal.toFixed(2)}</p>
              <p className="text-[10px] text-slate-500">{item.qty} × £{item.unitPrice.toFixed(2)}</p>
            </div>
          </div>
          
          {/* Qty stepper + actions */}
          <div className="flex items-center gap-2 mt-2.5">
            {/* Qty stepper */}
            <div className="flex items-center gap-1 bg-slate-100 border border-slate-200 rounded-lg p-0.5">
              <button onClick={() => handleQtyChange(-1)} className="w-6 h-6 flex items-center justify-center text-slate-600 hover:text-slate-900 rounded transition font-bold">
                <Minus className="h-3 w-3" />
              </button>
              <span className="w-8 text-center text-xs font-mono text-slate-900 font-bold">{item.qty}</span>
              <button onClick={() => handleQtyChange(1)} className="w-6 h-6 flex items-center justify-center text-slate-600 hover:text-slate-900 rounded transition font-bold">
                <Plus className="h-3 w-3" />
              </button>
            </div>

            {/* Discount pill */}
            <div className="flex items-center gap-1 bg-slate-100 border border-slate-200 rounded-lg px-2 h-7">
              <span className="text-[10px] text-slate-500 font-medium">Disc:</span>
              <input
                type="number"
                min="0" max="50"
                value={item.discount}
                onChange={e => handleDiscountChange(parseFloat(e.target.value) || 0)}
                className="w-7 bg-transparent text-xs font-mono text-amber-700 font-bold text-center outline-none"
              />
              <span className="text-[10px] text-slate-500">%</span>
            </div>

            {/* Expand toggle */}
            <button
              onClick={() => setExpanded(!expanded)}
              className="ml-auto flex items-center gap-1 text-[10px] text-slate-500 hover:text-slate-900 transition font-medium"
            >
              {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{expanded ? 'Less' : 'Edit'}</span>
            </button>

            {/* Delete */}
            <button
              onClick={() => onDelete(item.id)}
              className="w-7 h-7 flex items-center justify-center text-slate-400 hover:text-rose-600 transition rounded"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Expanded Editor */}
      {expanded && (
        <div className="border-t border-slate-200 p-3.5 space-y-3 bg-slate-50/80">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] text-slate-600 font-semibold block mb-1">Unit Price (£)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={item.unitPrice}
                onChange={e => handlePriceChange(parseFloat(e.target.value) || 0)}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-mono text-slate-900 outline-none focus:border-[#145E36] transition shadow-2xs"
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-600 font-semibold block mb-1">Unit</label>
              <input
                type="text"
                value={item.unit}
                onChange={e => onUpdate(item.id, { unit: e.target.value })}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-900 outline-none focus:border-[#145E36] transition shadow-2xs"
              />
            </div>
          </div>
          <div>
            <label className="text-[10px] text-slate-600 font-semibold block mb-1">Description / Notes</label>
            <textarea
              rows={2}
              value={item.description}
              onChange={e => onUpdate(item.id, { description: e.target.value })}
              className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-700 outline-none focus:border-[#145E36] transition resize-none shadow-2xs"
            />
          </div>
          <div className="flex items-center justify-between text-[10px] text-slate-500 font-medium">
            <span>Margin: <strong className="text-[#145E36]">{item.margin?.toFixed(1) || 0}%</strong></span>
            <span>Cost: <strong className="text-slate-800">£{(item.cost * item.qty).toFixed(2)}</strong></span>
            <span>Profit: <strong className="text-[#145E36]">£{item.profit?.toFixed(2) || '0.00'}</strong></span>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Validation Badge ─────────────────────────────────────────────────────────
function ValidationBadge({ validation }: { validation: any }) {
  const styles = {
    error: { bg: 'bg-rose-50 border-rose-200 text-rose-800', Icon: TriangleAlert },
    warning: { bg: 'bg-amber-50 border-amber-200 text-amber-800', Icon: TriangleAlert },
    info: { bg: 'bg-blue-50 border-blue-200 text-blue-800', Icon: Info },
  };
  const { bg, Icon } = styles[validation.type as keyof typeof styles] || styles.info;
  return (
    <div className={`flex items-start gap-2.5 p-3 rounded-xl border ${bg}`}>
      <Icon className="h-4 w-4 shrink-0 mt-0.5" />
      <p className="text-[11px] leading-relaxed font-medium">{validation.message}</p>
    </div>
  );
}

// ─── Input Field ──────────────────────────────────────────────────────────────
function InputField({ label, unit, children }: { label: string; unit?: string; children: React.ReactNode }) {
  return (
    <div className="group">
      <div className="flex items-center justify-between mb-1.5">
        <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">{label}</label>
        {unit && <span className="text-[10px] text-slate-400 font-mono">{unit}</span>}
      </div>
      {children}
    </div>
  );
}

// ─── Mobile Accordion ─────────────────────────────────────────────────────────
function MobileAccordion({ id, label, icon: Icon, badge, isOpen, onToggle, children }: {
  id: string; label: string; icon: React.ElementType; badge?: string | number;
  isOpen: boolean; onToggle: () => void; children: React.ReactNode;
}) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-4 text-left hover:bg-slate-50 transition"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-[#145E36]/10 border border-[#145E36]/20 rounded-xl flex items-center justify-center">
            <Icon className="h-4 w-4 text-[#145E36]" />
          </div>
          <span className="text-sm font-bold text-slate-900">{label}</span>
          {badge !== undefined && (
            <span className="bg-[#145E36]/10 text-[#145E36] border border-[#145E36]/20 text-[10px] px-2 py-0.5 rounded-full font-bold">{badge}</span>
          )}
        </div>
        {isOpen ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
      </button>
      {isOpen && (
        <div className="border-t border-slate-200 p-4 space-y-4 bg-slate-50/50">
          {children}
        </div>
      )}
    </div>
  );
}

// ─── Metric Card ──────────────────────────────────────────────────────────────
function MetricCard({ label, value, sub, accent = false }: { label: string; value: string; sub?: string; accent?: boolean }) {
  return (
    <div className={`rounded-2xl p-3.5 border ${accent
      ? 'bg-[#145E36]/10 border-[#145E36]/20'
      : 'bg-white border-slate-200 shadow-xs'}`}>
      <p className={`text-[10px] font-bold uppercase tracking-widest mb-1 ${accent ? 'text-[#145E36]' : 'text-slate-500'}`}>{label}</p>
      <p className={`text-lg font-black font-mono ${accent ? 'text-[#145E36]' : 'text-slate-900'}`}>{value}</p>
      {sub && <p className="text-[10px] text-slate-500 mt-0.5">{sub}</p>}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function EngineeringWorkspace() {
  const store = useCalculatorStore();
  const [openAccordion, setOpenAccordion] = useState<string>('room');
  const [odooLoading, setOdooLoading] = useState(false);

  const { projectMeta, updateProjectMeta, roomSpec, updateRoomSpec,
    engineering, heatLoad, equipment, bomItems, updateBOMItem, deleteBOMItem, addToast } = store;

  const bomSubtotal = useMemo(() => bomItems.reduce((a, i) => a + i.lineTotal, 0), [bomItems]);
  const bomVat = bomSubtotal * 0.20;
  const bomTotal = bomSubtotal + bomVat;

  const toggleAccordion = (id: string) => setOpenAccordion(openAccordion === id ? '' : id);

  const handleGenerateQuote = async () => {
    setOdooLoading(true);
    setTimeout(() => {
      addToast(`Quotation generated! Ref: QTE-${Date.now().toString().slice(-5)} | Total: £${bomTotal.toFixed(2)}`, 'success');
      setOdooLoading(false);
    }, 1400);
  };

  // ─── Input Panel Content ──────────────────────────────────────────────────
  const InputPanel = (
    <div className="space-y-4">
      {/* Project Info */}
      <div className="space-y-3">
        <h3 className="text-[10px] font-black text-[#145E36] uppercase tracking-widest flex items-center gap-1.5 border-b border-slate-200 pb-1.5">
          <Home className="h-3 w-3" /> Project Details
        </h3>
        <InputField label="Project Name">
          <input
            type="text"
            value={projectMeta.projectName}
            onChange={e => updateProjectMeta({ projectName: e.target.value })}
            placeholder="e.g. Morrison's Chiller Room A"
            className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#145E36] transition shadow-2xs"
          />
        </InputField>
        <InputField label="Customer">
          <input
            type="text"
            value={projectMeta.customerName}
            onChange={e => updateProjectMeta({ customerName: e.target.value })}
            placeholder="Customer name (optional)"
            className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#145E36] transition shadow-2xs"
          />
        </InputField>
      </div>

      {/* Room Type */}
      <div className="space-y-3">
        <h3 className="text-[10px] font-black text-[#145E36] uppercase tracking-widest flex items-center gap-1.5 border-b border-slate-200 pb-1.5">
          <Layers className="h-3 w-3" /> Application Regime
        </h3>
        <InputField label="Room Type">
          <select
            value={roomSpec.roomType}
            onChange={e => updateRoomSpec({ roomType: e.target.value })}
            className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-[#145E36] transition appearance-none shadow-2xs"
          >
            <option value="Chiller">Chiller Room (+1°C to +8°C)</option>
            <option value="Freezer">Freezer Room (−18°C to −22°C)</option>
            <option value="Blast Freezer">Blast Freezer (−35°C to −40°C)</option>
            <option value="Preparation Room">Preparation Room (+10°C to +14°C)</option>
            <option value="Meat Room">Meat Storage (0°C to +2°C)</option>
            <option value="Fish Room">Fish Storage (−2°C to +1°C)</option>
          </select>
        </InputField>
      </div>

      {/* Dimensions */}
      <div className="space-y-3">
        <h3 className="text-[10px] font-black text-[#145E36] uppercase tracking-widest flex items-center gap-1.5 border-b border-slate-200 pb-1.5">
          <BarChart3 className="h-3 w-3" /> Room Dimensions
        </h3>
        <div className="grid grid-cols-3 gap-2">
          {[
            { key: 'length', label: 'Length' },
            { key: 'width', label: 'Width' },
            { key: 'height', label: 'Height' },
          ].map(({ key, label }) => (
            <div key={key}>
              <label className="text-[10px] text-slate-600 font-bold block mb-1">{label}</label>
              <div className="relative">
                <input
                  type="number" step="0.1" min="0.5"
                  value={roomSpec[key]}
                  onChange={e => updateRoomSpec({ [key]: parseFloat(e.target.value) || 1 })}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 pr-6 text-xs text-slate-900 font-mono font-bold outline-none focus:border-[#145E36] transition shadow-2xs"
                />
                <span className="absolute right-2 top-2 text-[10px] text-slate-400 font-mono">m</span>
              </div>
            </div>
          ))}
        </div>
        {/* Live volume */}
        <div className="bg-[#145E36]/10 border border-[#145E36]/20 rounded-xl px-3 py-2 flex items-center justify-between">
          <span className="text-[11px] text-slate-700 font-medium">Internal Volume</span>
          <span className="text-sm font-black text-[#145E36] font-mono">{engineering.roomVolume} m³</span>
        </div>
      </div>

      {/* Temperature */}
      <div className="space-y-3">
        <h3 className="text-[10px] font-black text-[#145E36] uppercase tracking-widest flex items-center gap-1.5 border-b border-slate-200 pb-1.5">
          <Thermometer className="h-3 w-3" /> Thermal Conditions
        </h3>
        <div className="grid grid-cols-2 gap-2">
          <InputField label="Room Temp" unit="°C">
            <input
              type="number" value={roomSpec.operatingTemp}
              onChange={e => updateRoomSpec({ operatingTemp: parseFloat(e.target.value) })}
              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 font-mono font-bold outline-none focus:border-[#145E36] transition shadow-2xs"
            />
          </InputField>
          <InputField label="Ambient" unit="°C">
            <input
              type="number" value={roomSpec.ambientTemp}
              onChange={e => updateRoomSpec({ ambientTemp: parseFloat(e.target.value) || 30 })}
              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 font-mono font-bold outline-none focus:border-[#145E36] transition shadow-2xs"
            />
          </InputField>
        </div>
      </div>

      {/* Construction */}
      <div className="space-y-3">
        <h3 className="text-[10px] font-black text-[#145E36] uppercase tracking-widest flex items-center gap-1.5 border-b border-slate-200 pb-1.5">
          <Shield className="h-3 w-3" /> Panel & Door Specs
        </h3>
        <InputField label="PIR Panel Thickness">
          <select
            value={roomSpec.wallThickness}
            onChange={e => updateRoomSpec({ wallThickness: parseInt(e.target.value) })}
            className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-[#145E36] transition appearance-none shadow-2xs"
          >
            <option value={80}>80mm — Chiller (≥ 0°C)</option>
            <option value={100}>100mm — Standard</option>
            <option value={120}>120mm — Freezer (≤ −18°C)</option>
            <option value={150}>150mm — Deep Freeze</option>
            <option value={200}>200mm — Blast Freezer</option>
          </select>
        </InputField>
        <div className="grid grid-cols-2 gap-2">
          <InputField label="Door Type">
            <select
              value={roomSpec.doorType}
              onChange={e => updateRoomSpec({ doorType: e.target.value })}
              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-[#145E36] transition appearance-none shadow-2xs"
            >
              <option value="Hinged">Hinged</option>
              <option value="Sliding">Sliding</option>
              <option value="High Speed Roll Up">Roll-Up</option>
              <option value="Double Hinged">Double Hinged</option>
            </select>
          </InputField>
          <InputField label="Door Qty">
            <div className="flex items-center bg-slate-100 border border-slate-200 rounded-xl overflow-hidden">
              <button onClick={() => updateRoomSpec({ doorQty: Math.max(1, roomSpec.doorQty - 1) })}
                className="px-3 py-2 text-slate-600 hover:text-slate-900 font-bold transition text-xs">−</button>
              <span className="flex-1 text-center text-xs font-mono font-bold text-slate-900">{roomSpec.doorQty}</span>
              <button onClick={() => updateRoomSpec({ doorQty: roomSpec.doorQty + 1 })}
                className="px-3 py-2 text-slate-600 hover:text-slate-900 font-bold transition text-xs">+</button>
            </div>
          </InputField>
        </div>
      </div>
    </div>
  );

  // ─── Engineering Results Panel ─────────────────────────────────────────────
  const EngineeringPanel = (
    <div className="space-y-4">
      {/* Validations */}
      {engineering.validations && engineering.validations.length > 0 ? (
        <div className="space-y-2">
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Engineering Flags</p>
          {engineering.validations.map((v: any, i: number) => (
            <ValidationBadge key={i} validation={v} />
          ))}
        </div>
      ) : (
        <div className="flex items-center gap-2.5 bg-[#145E36]/10 border border-[#145E36]/20 rounded-xl p-3">
          <CheckCircle2 className="h-4 w-4 text-[#145E36] shrink-0" />
          <p className="text-xs text-[#145E36] font-bold">All thermodynamic parameters optimal.</p>
        </div>
      )}

      {/* Heat Load Breakdown */}
      <div className="space-y-2">
        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Heat Load Breakdown</p>
        <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 shadow-xs">
          {[
            { label: 'Transmission Loss', value: heatLoad.transmissionLoadKw, Icon: Layers },
            { label: 'Product Pull-Down', value: heatLoad.productLoadKw, Icon: Package },
            { label: 'Air Infiltration', value: heatLoad.freshAirLoadKw, Icon: Wind },
            { label: 'Lighting Heat', value: heatLoad.lightingLoadKw, Icon: Lightbulb },
            { label: 'Occupancy', value: heatLoad.peopleLoadKw, Icon: Users },
            { label: 'Equipment Load', value: heatLoad.equipmentLoadKw, Icon: Zap },
          ].map(({ label, value, Icon }) => (
            <div key={label} className="flex items-center justify-between px-3 py-2">
              <div className="flex items-center gap-2">
                <Icon className="h-3 w-3 text-slate-400" />
                <span className="text-[11px] text-slate-600 font-medium">{label}</span>
              </div>
              <span className="text-[11px] font-mono font-bold text-slate-900">{value} kW</span>
            </div>
          ))}
          <div className="flex items-center justify-between px-3 py-2.5 bg-[#145E36]/5">
            <span className="text-xs font-bold text-slate-800">Safety Reserve ({roomSpec.safetyFactor}%)</span>
            <span className="text-xs font-mono font-black text-[#145E36]">+{heatLoad.safetyFactorKw} kW</span>
          </div>
        </div>
      </div>

      {/* Required Capacity */}
      <div className="bg-[#145E36]/10 border border-[#145E36]/25 rounded-2xl p-4">
        <p className="text-[10px] font-bold text-[#145E36] uppercase tracking-widest">Required Cooling Duty</p>
        <p className="text-3xl font-black text-slate-900 mt-1 font-mono">{heatLoad.requiredCapacityKw} <span className="text-lg text-[#145E36]">kW</span></p>
        <p className="text-xs text-slate-600 mt-1 font-mono">{heatLoad.requiredCapacityBtu.toLocaleString()} BTU/hr · {heatLoad.requiredCapacityTR} TR</p>
        <p className="text-[11px] text-slate-600 mt-2 font-medium">Est. running cost: <strong className="text-slate-900">£{equipment.estimatedRunningCostGbp}/mo</strong> · Rating: <strong className="text-[#145E36]">{equipment.energyEfficiency}</strong></p>
      </div>

      {/* Material Sizing */}
      <div className="space-y-2">
        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Material Sizing Summary</p>
        <div className="grid grid-cols-2 gap-2">
          {[
            { label: 'Panel Area', value: `${engineering.panelArea} m²` },
            { label: 'Panel Sheets', value: `${engineering.panelQuantity} pcs` },
            { label: 'Corner Profiles', value: `${engineering.cornerProfiles} m` },
            { label: 'Floor Area', value: `${engineering.floorArea} m²` },
            { label: 'Silicone Tubes', value: `${engineering.siliconeTubes} pcs` },
            { label: 'Camlocks', value: `${engineering.camlockQuantity} pcs` },
          ].map(({ label, value }) => (
            <div key={label} className="bg-white border border-slate-200 rounded-xl px-3 py-2 shadow-2xs">
              <p className="text-[9px] text-slate-500 uppercase tracking-wider font-bold">{label}</p>
              <p className="text-sm font-black text-slate-900 font-mono mt-0.5">{value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // ─── Equipment Panel ───────────────────────────────────────────────────────
  const EquipmentPanel = (
    <div className="space-y-3">
      {/* Condensing Unit */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3 shadow-xs">
        <div className="flex items-start justify-between gap-3">
          <img src="/Mono-Block.png" alt="Condensing Unit" className="h-12 w-12 object-contain rounded-xl border border-slate-200 bg-white p-1 shrink-0 shadow-2xs" />
          <div className="flex-1 min-w-0">
            <p className="text-[9px] font-bold text-orange-600 uppercase tracking-widest">Condensing Unit</p>
            <p className="text-sm font-bold text-slate-900 mt-0.5 truncate">{equipment.condensingUnit.model}</p>
          </div>
          <div className="text-right shrink-0">
            <p className="text-xs font-black text-[#145E36] font-mono">£{equipment.condensingUnit.price.toLocaleString()}</p>
            <span className="text-[10px] bg-[#145E36]/10 text-[#145E36] border border-[#145E36]/20 px-2 py-0.5 rounded-full font-bold">{equipment.condensingUnit.matchScore}% match</span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[11px]">
          <div className="text-slate-500">SKU: <span className="text-slate-800 font-mono font-bold">{equipment.condensingUnit.sku}</span></div>
          <div className="text-slate-500">Capacity: <span className="text-slate-900 font-bold">{equipment.condensingUnit.capacityKw} kW</span></div>
          <div className="text-slate-500">Refrigerant: <span className="text-slate-800">{equipment.condensingUnit.refrigerant}</span></div>
          <div className="text-slate-500">Electric: <span className="text-slate-800">{equipment.condensingUnit.electrical}</span></div>
        </div>
      </div>

      {/* Evaporator */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3 shadow-xs">
        <div className="flex items-start justify-between gap-3">
          <img src={getProductImage(equipment.evaporator.sku, 'Evaporator')} alt="Evaporator Unit" className="h-12 w-12 object-contain rounded-xl border border-slate-200 bg-white p-1 shrink-0 shadow-2xs" />
          <div className="flex-1 min-w-0">
            <p className="text-[9px] font-bold text-cyan-600 uppercase tracking-widest">Evaporator Unit</p>
            <p className="text-sm font-bold text-slate-900 mt-0.5 truncate">{equipment.evaporator.model}</p>
          </div>
          <p className="text-xs font-black text-[#145E36] font-mono shrink-0">£{equipment.evaporator.price.toLocaleString()}</p>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[11px]">
          <div className="text-slate-500">SKU: <span className="text-slate-800 font-mono font-bold">{equipment.evaporator.sku}</span></div>
          <div className="text-slate-500">Airflow: <span className="text-slate-900 font-bold">{equipment.evaporator.airFlowM3h} m³/h</span></div>
          <div className="text-slate-500 col-span-2">Defrost: <span className="text-slate-800">{equipment.evaporator.defrostType}</span></div>
        </div>
      </div>
    </div>
  );

  // ─── BOM Panel Content ────────────────────────────────────────────────────
  const BOMPanel = (
    <div className="space-y-3">
      <div className="flex justify-between items-center pb-2 border-b border-slate-200">
        <span className="text-xs font-bold text-slate-900">BOM Materials</span>
        <span className="text-xs font-mono font-black text-[#145E36]">£{bomTotal.toFixed(2)} inc. VAT</span>
      </div>
      <div className="space-y-3">
        {bomItems.map(item => (
          <BOMCard key={item.id} item={item} onUpdate={updateBOMItem} onDelete={deleteBOMItem} />
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900 selection:bg-[#145E36] selection:text-white pb-12">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-6 space-y-5">
        {/* Unified Header Title Banner */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-slate-200 p-5 sm:p-6 rounded-3xl shadow-sm">
          <div>
            <span className="text-[#145E36] text-xs font-bold uppercase tracking-widest block mb-1">ColdCo Suite • Advanced Engineering Studio</span>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Cold Room Design Studio</h1>
              <input
                type="text"
                value={projectMeta.projectName}
                onChange={e => updateProjectMeta({ projectName: e.target.value })}
                className="bg-slate-100 border border-slate-200 rounded-xl px-3 py-1 text-xs font-bold text-[#145E36] focus:outline-none focus:border-[#145E36]"
                placeholder="Project Name..."
              />
            </div>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">Multi-panel engineering workspace for detailed BOM customization, structural calculations, and technical specification sheets.</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleGenerateQuote}
              disabled={odooLoading}
              className="px-5 py-2.5 bg-[#145E36] hover:bg-[#0E4226] text-white rounded-xl text-xs font-bold shadow-xs transition flex items-center gap-2 cursor-pointer"
            >
              {odooLoading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}
              <span>Generate Quote</span>
            </button>
          </div>
        </div>

        {/* ── DESKTOP WORKSPACE GRID (lg+) ─────────────────────────────────────────── */}
        <div className="hidden lg:flex gap-5 items-start">

          {/* LEFT — Parameters Panel */}
          <aside className="w-[300px] shrink-0 bg-white border border-slate-200 rounded-3xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-xs font-extrabold uppercase tracking-widest text-[#145E36] flex items-center gap-2">
                <Settings className="h-4 w-4" /> Room Parameters
              </h2>
              <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">Step 1</span>
            </div>
            {InputPanel}
          </aside>

          {/* CENTER — Visualizer Workspace */}
          <div className="flex-1 space-y-4">
            {/* Live Metrics Header Strip */}
            <div className="grid grid-cols-4 gap-3">
              <MetricCard label="Required Cooling" value={`${heatLoad.requiredCapacityKw} kW`} sub={`${heatLoad.requiredCapacityBtu.toLocaleString()} BTU/hr`} accent />
              <MetricCard label="Panel Area" value={`${engineering.panelArea} m²`} sub={`${engineering.panelQuantity} PIR Sheets`} />
              <MetricCard label="Internal Volume" value={`${engineering.roomVolume} m³`} sub={`${roomSpec.length}m × ${roomSpec.width}m × ${roomSpec.height}m`} />
              <MetricCard label="Est. Total" value={`£${bomTotal.toFixed(0)}`} sub="inc. 20% VAT" />
            </div>

            {/* Visualizer Canvas Card */}
            <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs">
              <ColdRoomVisualizer
                lengthMeters={roomSpec.length}
                widthMeters={roomSpec.width}
                heightMeters={roomSpec.height}
                doorType={roomSpec.doorType}
                doorQty={roomSpec.doorQty}
                wallThicknessMm={roomSpec.wallThickness}
                operatingTemp={roomSpec.operatingTemp}
              />
            </div>
          </div>

          {/* RIGHT — Engineering & Equipment Results Panel */}
          <aside className="w-[340px] shrink-0 bg-white border border-slate-200 rounded-3xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-xs font-extrabold uppercase tracking-widest text-[#145E36] flex items-center gap-2">
                <Zap className="h-4 w-4" /> Technical Analysis
              </h2>
              <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">Auto Calculated</span>
            </div>

            <div className="space-y-4 max-h-[720px] overflow-y-auto pr-1">
              {EngineeringPanel}
              <div className="border-t border-slate-200 pt-4">
                {EquipmentPanel}
              </div>
            </div>
          </aside>
        </div>

        {/* ── BOM DRAWER (Desktop) ──────────────────────────────────────────────── */}
        <div className="hidden lg:block bg-white border border-slate-200 rounded-3xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-xl bg-[#145E36]/10 text-[#145E36] flex items-center justify-center font-bold">
                <Package className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">Interactive Bill of Materials (BOM)</h3>
                <p className="text-xs text-slate-500">Live equipment specification list, volume unit prices & CPQ discounts</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-xs text-slate-500 font-medium">Grand Total (inc. VAT)</p>
                <p className="text-lg font-black text-[#145E36] font-mono">£{bomTotal.toFixed(2)}</p>
              </div>
              <button
                onClick={handleGenerateQuote}
                disabled={odooLoading}
                className="px-5 py-2.5 bg-[#145E36] hover:bg-[#0E4226] text-white rounded-xl text-xs font-bold shadow-xs transition flex items-center gap-2 cursor-pointer"
              >
                {odooLoading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}
                <span>Generate Quotation</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {bomItems.map(item => (
              <BOMCard key={item.id} item={item} onUpdate={updateBOMItem} onDelete={deleteBOMItem} />
            ))}
          </div>
        </div>

        {/* ── MOBILE WORKSPACE (< lg) ────────────────────────────────────────────── */}
        <div className="lg:hidden space-y-4">
          <div className="bg-white border border-slate-200 rounded-3xl p-4 shadow-xs">
            <ColdRoomVisualizer
              lengthMeters={roomSpec.length}
              widthMeters={roomSpec.width}
              heightMeters={roomSpec.height}
              doorType={roomSpec.doorType}
              doorQty={roomSpec.doorQty}
              wallThicknessMm={roomSpec.wallThickness}
              operatingTemp={roomSpec.operatingTemp}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <MetricCard label="Cooling Duty" value={`${heatLoad.requiredCapacityKw} kW`} sub={`${heatLoad.requiredCapacityBtu.toLocaleString()} BTU`} accent />
            <MetricCard label="Project Total" value={`£${bomTotal.toFixed(0)}`} sub="inc. 20% VAT" />
          </div>

          <div className="space-y-3">
            <MobileAccordion id="room" label="Room Parameters" icon={Home} isOpen={openAccordion === 'room'} onToggle={() => toggleAccordion('room')}>
              {InputPanel}
            </MobileAccordion>

            <MobileAccordion id="engineering" label="Engineering Analysis" icon={Zap} badge={engineering.validations?.length || '✓'} isOpen={openAccordion === 'engineering'} onToggle={() => toggleAccordion('engineering')}>
              {EngineeringPanel}
            </MobileAccordion>

            <MobileAccordion id="equipment" label="Equipment Selection" icon={Cpu} isOpen={openAccordion === 'equipment'} onToggle={() => toggleAccordion('equipment')}>
              {EquipmentPanel}
            </MobileAccordion>

            <MobileAccordion id="bom" label="Materials & Quotation" icon={Package} badge={`${bomItems.length} items`} isOpen={openAccordion === 'bom'} onToggle={() => toggleAccordion('bom')}>
              {BOMPanel}
            </MobileAccordion>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
