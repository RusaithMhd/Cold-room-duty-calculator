'use me';
'use client';

import React, { useState, useMemo } from 'react';
import { MaterialItem, getProductImage } from '@/core/engineering/services/materials-calc.service';
import { MASTER_PRODUCT_CATALOG, CatalogProduct } from '@/core/catalog/product-registry';
import {
  Package,
  Plus,
  Trash2,
  Copy,
  RotateCcw,
  ArrowUpDown,
  ChevronDown,
  ChevronUp,
  Info,
  Check,
  Edit2,
  Search,
  Filter,
  X,
  Layers,
  Sparkles
} from 'lucide-react';

interface InteractiveBOMBuilderProps {
  materials: MaterialItem[];
  onUpdateMaterials: (updated: MaterialItem[]) => void;
  showToast: (msg: string) => void;
}

export default function InteractiveBOMBuilder({
  materials,
  onUpdateMaterials,
  showToast,
}: InteractiveBOMBuilderProps) {
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [editingDiscId, setEditingDiscId] = useState<string | null>(null);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  // Product Catalog Modal States & Dynamic Backend API Fetching
  const [showCatalogModal, setShowCatalogModal] = useState(false);
  const [swapTargetItem, setSwapTargetItem] = useState<MaterialItem | null>(null);
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [catalogProducts, setCatalogProducts] = useState<CatalogProduct[]>(MASTER_PRODUCT_CATALOG);

  // Fetch live products from backend database API /api/products
  React.useEffect(() => {
    async function loadBackendProducts() {
      try {
        const res = await fetch('/api/products');
        if (res.ok) {
          const dbProducts = await res.json();
          if (Array.isArray(dbProducts) && dbProducts.length > 0) {
            const mapped: CatalogProduct[] = dbProducts.map((p: any) => ({
              sku: p.sku || 'CAT-SKU',
              item: p.name || p.item || 'Catalog Item',
              category: (p.category as any) || 'Accessories',
              brand: p.brand || 'Coldco Standard',
              variant: p.variant || 'Standard',
              costPrice: p.price ? p.price * 0.75 : 100,
              unitPrice: p.price || 150,
              unit: p.unit || 'unit',
              spec: p.spec || `SKU: ${p.sku} • Category: ${p.category} • Price: £${p.price}`,
              stockStatus: 'In Stock',
              imageUrl: p.imageUrl || getProductImage(p.sku, p.category)
            }));
            
            const existingSkus = new Set(mapped.map(m => m.sku));
            const merged = [...mapped, ...MASTER_PRODUCT_CATALOG.filter(c => !existingSkus.has(c.sku))];
            setCatalogProducts(merged);
          }
        }
      } catch (err) {
        console.warn('Using master catalog fallback:', err);
      }
    }
    loadBackendProducts();
  }, []);

  const categories = ['All', 'Panels', 'Doors', 'Condensing Units', 'Evaporators', 'Controllers', 'Electrical', 'Piping', 'Accessories'];

  const filteredCatalogProducts = useMemo(() => {
    return catalogProducts.filter(prod => {
      const prodCatClean = prod.category.toLowerCase().trim().replace(/s$/, '');
      const filterCatClean = selectedCategoryFilter.toLowerCase().trim().replace(/s$/, '');
      
      const matchesCategory = selectedCategoryFilter === 'All' ||
        prod.category === selectedCategoryFilter ||
        prodCatClean === filterCatClean ||
        prod.category.toLowerCase().includes(selectedCategoryFilter.toLowerCase()) ||
        selectedCategoryFilter.toLowerCase().includes(prod.category.toLowerCase());

      const matchesSearch = searchQuery === '' ||
        prod.item.toLowerCase().includes(searchQuery.toLowerCase()) ||
        prod.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
        prod.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
        prod.variant.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [catalogProducts, selectedCategoryFilter, searchQuery]);

  const toggleRowExpansion = (id: string) => {
    setExpandedIds(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleQtyChange = (id: string, delta: number) => {
    const updated = materials.map(m => {
      if (m.id !== id) return m;
      const newQty = Math.max(1, m.qty + delta);
      const disc = m.discountPct || 0;
      const effectivePrice = m.unitPrice * (1 - disc / 100);
      return {
        ...m,
        qty: newQty,
        lineTotal: parseFloat((newQty * effectivePrice).toFixed(2))
      };
    });
    onUpdateMaterials(updated);
  };

  const handleDirectQtyChange = (id: string, newQty: number) => {
    const updated = materials.map(m => {
      if (m.id !== id) return m;
      const qty = Math.max(1, newQty);
      const disc = m.discountPct || 0;
      const effectivePrice = m.unitPrice * (1 - disc / 100);
      return {
        ...m,
        qty,
        lineTotal: parseFloat((qty * effectivePrice).toFixed(2))
      };
    });
    onUpdateMaterials(updated);
  };

  const handlePriceSave = (id: string, newUnitPrice: number) => {
    const updated = materials.map(m => {
      if (m.id !== id) return m;
      const price = Math.max(0.01, newUnitPrice);
      const disc = m.discountPct || 0;
      const effectivePrice = price * (1 - disc / 100);
      return {
        ...m,
        unitPrice: price,
        lineTotal: parseFloat((m.qty * effectivePrice).toFixed(2))
      };
    });
    onUpdateMaterials(updated);
    setEditingPriceId(null);
    showToast('Negotiated price updated inline!');
  };

  const handleDiscountSave = (id: string, newDiscountPct: number) => {
    const updated = materials.map(m => {
      if (m.id !== id) return m;
      const disc = Math.min(99, Math.max(0, newDiscountPct));
      const effectivePrice = m.unitPrice * (1 - disc / 100);
      return {
        ...m,
        discountPct: disc,
        lineTotal: parseFloat((m.qty * effectivePrice).toFixed(2))
      };
    });
    onUpdateMaterials(updated);
    setEditingDiscId(null);
    showToast(`Applied ${newDiscountPct}% line discount`);
  };

  const handleSelectCatalogProduct = (prod: CatalogProduct) => {
    if (swapTargetItem) {
      const updated = materials.map(m => {
        if (m.id !== swapTargetItem.id) return m;
        const disc = m.discountPct || 0;
        const effectivePrice = prod.unitPrice * (1 - disc / 100);
        return {
          ...m,
          sku: prod.sku,
          item: prod.item,
          category: prod.category,
          brand: prod.brand,
          variant: prod.variant,
          spec: prod.spec,
          unit: prod.unit,
          unitCost: prod.costPrice,
          unitPrice: prod.unitPrice,
          lineTotal: parseFloat((m.qty * effectivePrice).toFixed(2))
        };
      });
      onUpdateMaterials(updated);
      setSwapTargetItem(null);
      showToast(`Substituted with ${prod.item}`);
    } else {
      const newItem: MaterialItem = {
        id: `cat-${Date.now()}`,
        sku: prod.sku,
        item: prod.item,
        category: prod.category,
        brand: prod.brand,
        variant: prod.variant,
        spec: prod.spec,
        unit: prod.unit,
        qty: 1,
        unitCost: prod.costPrice,
        unitPrice: prod.unitPrice,
        discountPct: 0,
        lineTotal: prod.unitPrice
      };
      onUpdateMaterials([...materials, newItem]);
      showToast(`Added ${prod.item} to quotation`);
    }
    setShowCatalogModal(false);
  };

  const handleDuplicateRow = (item: MaterialItem) => {
    const duplicated: MaterialItem = {
      ...item,
      id: `dup-${Date.now()}`,
      item: `${item.item} (Copy)`,
      lineTotal: parseFloat((item.qty * item.unitPrice).toFixed(2))
    };
    onUpdateMaterials([...materials, duplicated]);
    showToast(`Duplicated ${item.item}`);
  };

  const handleRemoveRow = (id: string) => {
    onUpdateMaterials(materials.filter(m => m.id !== id));
    showToast('Line item removed');
  };

  const handleResetPrice = (id: string) => {
    const updated = materials.map(m => {
      if (m.id !== id) return m;
      const defaultPrice = parseFloat((m.unitCost * 1.35).toFixed(2));
      return {
        ...m,
        unitPrice: defaultPrice,
        discountPct: 0,
        lineTotal: parseFloat((m.qty * defaultPrice).toFixed(2))
      };
    });
    onUpdateMaterials(updated);
    showToast('Reset line price to catalog default');
  };

  return (
    <div className="bg-white border border-slate-200 p-4 sm:p-6 rounded-2xl sm:rounded-3xl shadow-2xs space-y-4">
      {/* Table Header Controls */}
      <div className="border-b border-slate-100 pb-3 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
              <Package className="h-4 w-4 text-[#145E36]" /> Quotation Builder
            </h3>
            <span className="text-[10px] font-extrabold uppercase bg-[#145E36]/10 text-[#145E36] px-2 py-0.5 rounded-full">
              {materials.length} Line Items
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Tap prices to negotiate inline • Adjust quantities with steppers
          </p>
        </div>

        <button
          onClick={() => {
            setSwapTargetItem(null);
            setSelectedCategoryFilter('All');
            setShowCatalogModal(true);
          }}
          className="w-full sm:w-auto px-4 py-2.5 bg-[#145E36] hover:bg-[#0E4226] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer shadow-xs"
        >
          <Plus className="h-4 w-4" /> Add Catalog Product
        </button>
      </div>

      {/* MOBILE RESPONSIVE QUOTATION CARDS VIEW (Under 640px) */}
      <div className="block sm:hidden space-y-3">
        {materials.map((m) => {
          const isExpanded = expandedIds[m.id] || false;
          const isEditingPrice = editingPriceId === m.id;
          const isEditingDisc = editingDiscId === m.id;
          const hasDiscount = (m.discountPct || 0) > 0;

          return (
            <div key={m.id} className="bg-slate-50/90 border border-slate-200/90 p-3.5 rounded-2xl space-y-3 shadow-2xs">
              {/* Card Top: Badges & Action Menu */}
              <div className="flex items-start justify-between gap-2 border-b border-slate-200/60 pb-2">
                <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                  <span className="font-mono font-bold text-[10px] text-[#145E36] bg-[#145E36]/10 px-1.5 py-0.5 rounded">
                    {m.sku}
                  </span>
                  {m.brand && (
                    <span className="text-[10px] font-bold text-slate-500 bg-white border border-slate-200 px-1.5 py-0.5 rounded">
                      {m.brand}
                    </span>
                  )}
                  {m.variant && (
                    <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100/80 px-1.5 py-0.5 rounded">
                      {m.variant}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => {
                      setSwapTargetItem(m);
                      setSelectedCategoryFilter(m.category || 'All');
                      setShowCatalogModal(true);
                    }}
                    className="p-1.5 text-[#145E36] bg-white border border-slate-200 rounded-lg text-[11px] font-bold transition cursor-pointer"
                    title="Swap Product"
                  >
                    <ArrowUpDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => handleRemoveRow(m.id)}
                    className="p-1.5 text-rose-600 bg-white border border-slate-200 rounded-lg text-[11px] font-bold transition cursor-pointer"
                    title="Remove"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Title & Category */}
              <div>
                <h4 className="font-extrabold text-slate-900 text-xs leading-snug">{m.item}</h4>
                <span className="text-[10px] font-bold text-slate-500 block mt-0.5">{m.category}</span>
              </div>

              {/* Controls Row: Qty Stepper & Unit Price Edit */}
              <div className="grid grid-cols-2 gap-2 items-center bg-white p-2.5 rounded-xl border border-slate-200/80 text-xs">
                {/* Stepper */}
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Qty ({m.unit})</span>
                  <div className="inline-flex items-center bg-slate-100 border border-slate-200 rounded-xl p-0.5">
                    <button
                      type="button"
                      onClick={() => handleQtyChange(m.id, -1)}
                      className="w-7 h-7 rounded-lg bg-white border border-slate-200 text-slate-700 font-black flex items-center justify-center text-xs"
                    >
                      -
                    </button>
                    <input
                      type="number"
                      min="1"
                      value={m.qty}
                      onChange={(e) => handleDirectQtyChange(m.id, parseInt(e.target.value, 10) || 1)}
                      className="w-10 text-center bg-transparent font-extrabold text-slate-900 focus:outline-none text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => handleQtyChange(m.id, 1)}
                      className="w-7 h-7 rounded-lg bg-white border border-slate-200 text-slate-700 font-black flex items-center justify-center text-xs"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Price & Discount */}
                <div className="flex flex-col gap-1 text-right">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Unit Price</span>
                  {isEditingPrice ? (
                    <input
                      type="number"
                      step="0.01"
                      defaultValue={m.unitPrice}
                      autoFocus
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          handlePriceSave(m.id, parseFloat(e.currentTarget.value) || m.unitPrice);
                        }
                      }}
                      onBlur={(e) => handlePriceSave(m.id, parseFloat(e.currentTarget.value) || m.unitPrice)}
                      className="w-full bg-emerald-50 border-2 border-[#145E36] rounded-lg py-1 px-2 text-right font-black text-[#145E36] text-xs"
                    />
                  ) : (
                    <button
                      onClick={() => setEditingPriceId(m.id)}
                      className="font-mono font-black text-slate-900 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 inline-flex items-center justify-end gap-1 text-xs"
                    >
                      <span>£{m.unitPrice.toFixed(2)}</span>
                      <Edit2 className="h-3 w-3 text-slate-400" />
                    </button>
                  )}
                </div>
              </div>

              {/* Card Footer: Line Total & Specs Drawer */}
              <div className="flex items-center justify-between pt-1 border-t border-slate-200/60">
                <button
                  onClick={() => toggleRowExpansion(m.id)}
                  className="text-[11px] font-bold text-[#145E36] flex items-center gap-1"
                >
                  {isExpanded ? 'Hide Specs' : 'View Specs'} {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                </button>

                <div className="text-right">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Line Total</span>
                  <span className="font-black text-emerald-700 font-mono text-sm">£{m.lineTotal.toFixed(2)}</span>
                </div>
              </div>

              {/* Mobile Expanded Details */}
              {isExpanded && (
                <div className="pt-2 text-xs border-t border-slate-200 space-y-1 bg-white p-3 rounded-xl">
                  <span className="text-[10px] font-extrabold uppercase text-[#145E36]">Specification</span>
                  <p className="text-[11px] text-slate-600 font-mono">{m.spec || 'Standard commercial refrigeration item.'}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* DESKTOP TABLE VIEW (640px+) */}
      <div className="hidden sm:block overflow-x-auto rounded-2xl border border-slate-200/80">
        <table className="w-full text-left text-xs min-w-[760px] border-collapse">
          <thead className="bg-slate-100 text-slate-700 font-extrabold uppercase border-b border-slate-200/80">
            <tr>
              <th className="py-3 px-3 w-8"></th>
              <th className="py-3 px-3">SKU & Product Name</th>
              <th className="py-3 px-3 text-center">Category</th>
              <th className="py-3 px-3 text-center">Quantity</th>
              <th className="py-3 px-3 text-right">Unit Price (£)</th>
              <th className="py-3 px-3 text-center">Disc %</th>
              <th className="py-3 px-3 text-right">Line Total (£)</th>
              <th className="py-3 px-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {materials.map((m) => {
              const isExpanded = expandedIds[m.id] || false;
              const isEditingPrice = editingPriceId === m.id;
              const isEditingDisc = editingDiscId === m.id;
              const hasDiscount = (m.discountPct || 0) > 0;

              return (
                <React.Fragment key={m.id}>
                  <tr className="hover:bg-slate-50/80 transition group">
                    <td className="py-3 px-2 text-center">
                      <button
                        onClick={() => toggleRowExpansion(m.id)}
                        className="p-1 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-200/60 transition cursor-pointer"
                        title="Toggle Product Details"
                      >
                        {isExpanded ? <ChevronUp className="h-4 w-4 text-[#145E36]" /> : <ChevronDown className="h-4 w-4" />}
                      </button>
                    </td>

                    <td className="py-3 px-3">
                      <div className="flex items-center gap-3">
                        <img 
                          src={m.imageUrl || getProductImage(m.sku, m.category)} 
                          alt={m.item} 
                          className="h-10 w-10 object-contain rounded-lg border border-slate-200 bg-white p-0.5 shrink-0 shadow-2xs" 
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-mono font-bold text-[11px] text-[#145E36] bg-[#145E36]/10 px-1.5 py-0.5 rounded">
                              {m.sku}
                            </span>
                            {m.brand && (
                              <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
                                {m.brand}
                              </span>
                            )}
                            {m.variant && (
                              <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded">
                                {m.variant}
                              </span>
                            )}
                          </div>
                          <span className="font-extrabold text-slate-900 text-xs block mt-0.5 truncate">{m.item}</span>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-3 text-center">
                      <span className="text-[10px] font-bold text-slate-600 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-full">
                        {m.category}
                      </span>
                    </td>

                    <td className="py-3 px-3 text-center">
                      <div className="inline-flex items-center bg-slate-100 border border-slate-200 rounded-xl p-0.5 shadow-2xs">
                        <button
                          type="button"
                          onClick={() => handleQtyChange(m.id, -1)}
                          className="w-6 h-6 rounded-lg bg-white border border-slate-200 text-slate-700 font-black hover:bg-slate-50 transition cursor-pointer flex items-center justify-center text-xs"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          min="1"
                          value={m.qty}
                          onChange={(e) => handleDirectQtyChange(m.id, parseInt(e.target.value, 10) || 1)}
                          className="w-12 text-center bg-transparent font-extrabold text-slate-900 focus:outline-none text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => handleQtyChange(m.id, 1)}
                          className="w-6 h-6 rounded-lg bg-white border border-slate-200 text-slate-700 font-black hover:bg-slate-50 transition cursor-pointer flex items-center justify-center text-xs"
                        >
                          +
                        </button>
                      </div>
                    </td>

                    <td className="py-3 px-3 text-right">
                      {isEditingPrice ? (
                        <div className="inline-flex items-center gap-1">
                          <span className="text-slate-500 font-bold">£</span>
                          <input
                            type="number"
                            step="0.01"
                            defaultValue={m.unitPrice}
                            autoFocus
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                handlePriceSave(m.id, parseFloat(e.currentTarget.value) || m.unitPrice);
                              }
                            }}
                            onBlur={(e) => handlePriceSave(m.id, parseFloat(e.currentTarget.value) || m.unitPrice)}
                            className="w-20 bg-emerald-50 border-2 border-[#145E36] rounded-lg py-1 px-2 text-right font-black text-[#145E36] focus:outline-none text-xs shadow-sm"
                          />
                        </div>
                      ) : (
                        <button
                          onClick={() => setEditingPriceId(m.id)}
                          className="group-hover:bg-slate-100 hover:border-[#145E36] border border-transparent rounded-lg py-1 px-2 font-mono font-bold text-slate-800 transition inline-flex items-center gap-1 cursor-pointer"
                          title="Click to negotiate unit price inline"
                        >
                          <span>£{m.unitPrice.toFixed(2)}</span>
                          <Edit2 className="h-3 w-3 text-slate-400 group-hover:text-[#145E36]" />
                        </button>
                      )}
                    </td>

                    <td className="py-3 px-3 text-center">
                      {isEditingDisc ? (
                        <input
                          type="number"
                          min="0"
                          max="99"
                          defaultValue={m.discountPct || 0}
                          autoFocus
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              handleDiscountSave(m.id, parseFloat(e.currentTarget.value) || 0);
                            }
                          }}
                          onBlur={(e) => handleDiscountSave(m.id, parseFloat(e.currentTarget.value) || 0)}
                          className="w-14 bg-amber-50 border-2 border-amber-500 rounded-lg py-1 px-2 text-center font-bold text-amber-900 focus:outline-none text-xs"
                        />
                      ) : (
                        <button
                          onClick={() => setEditingDiscId(m.id)}
                          className={`px-2 py-0.5 rounded-md font-bold text-[11px] transition cursor-pointer ${
                            hasDiscount
                              ? 'bg-amber-100 text-amber-800 border border-amber-300'
                              : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
                          }`}
                          title="Click to set line discount"
                        >
                          {hasDiscount ? `${m.discountPct}%` : '0%'}
                        </button>
                      )}
                    </td>

                    <td className="py-3 px-3 text-right font-black text-emerald-700 font-mono text-sm">
                      £{m.lineTotal.toFixed(2)}
                    </td>

                    <td className="py-3 px-3 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => {
                            setSwapTargetItem(m);
                            setSelectedCategoryFilter(m.category || 'All');
                            setShowCatalogModal(true);
                          }}
                          className="p-1.5 text-slate-500 hover:text-[#145E36] hover:bg-[#145E36]/10 rounded-lg transition cursor-pointer"
                          title="Swap / Substitute Product"
                        >
                          <ArrowUpDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleDuplicateRow(m)}
                          className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-200/60 rounded-lg transition cursor-pointer"
                          title="Duplicate Line"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleResetPrice(m.id)}
                          className="p-1.5 text-slate-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition cursor-pointer"
                          title="Reset Price to Default"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleRemoveRow(m.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                          title="Remove Line Item"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>

                  {isExpanded && (
                    <tr className="bg-slate-50/90 border-b border-slate-200">
                      <td colSpan={8} className="p-4">
                        <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2 text-xs">
                          <div className="flex justify-between items-start">
                            <div>
                              <span className="text-[10px] font-extrabold uppercase text-[#145E36]">Technical Data & Specification</span>
                              <h4 className="font-extrabold text-slate-900 text-sm">{m.item}</h4>
                            </div>
                            <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded">
                              In Stock • Coldco Certified
                            </span>
                          </div>
                          <p className="text-slate-600 font-mono text-[11px] bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                            {m.spec || 'Standard commercial refrigeration specification.'}
                          </p>
                          <div className="flex gap-4 text-slate-500 text-[11px] pt-1">
                            <span>Cost Price: <strong className="text-slate-800 font-mono">£{m.unitCost.toFixed(2)}</strong></span>
                            <span>Selling Margin: <strong className="text-[#145E36] font-mono">{(((m.unitPrice - m.unitCost) / m.unitPrice) * 100).toFixed(1)}%</strong></span>
                            <span>Category: <strong className="text-slate-800">{m.category}</strong></span>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* MASTER CATALOG SEARCH & SELECTION MODAL */}
      {showCatalogModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-2xl sm:rounded-3xl max-w-3xl w-full max-h-[85vh] overflow-y-auto p-5 sm:p-6 space-y-4 shadow-2xl flex flex-col">
            
            <div className="flex justify-between items-start border-b border-slate-100 pb-3 shrink-0">
              <div>
                <span className="text-[10px] font-extrabold text-[#145E36] uppercase">Master Cold Room Product Catalog</span>
                <h3 className="text-lg font-black text-slate-900">
                  {swapTargetItem ? `Swap ${swapTargetItem.item}` : 'Add Product to Quotation'}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">Filter by product categories or search by name & variant</p>
              </div>
              <button
                onClick={() => setShowCatalogModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3 shrink-0">
              <div className="relative">
                <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  placeholder="Search catalog by name, SKU, brand, or variant..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-900 font-medium focus:outline-none focus:border-[#145E36]"
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategoryFilter(cat)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                      selectedCategoryFilter === cat
                        ? 'bg-[#145E36] text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5 overflow-y-auto max-h-[420px] pr-1">
              {filteredCatalogProducts.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-xs font-semibold">
                  No products matched your search or category filter.
                </div>
              ) : (
                filteredCatalogProducts.map((prod) => {
                  const isCurrent = swapTargetItem && swapTargetItem.sku === prod.sku;

                  return (
                    <div
                      key={prod.sku}
                      onClick={() => handleSelectCatalogProduct(prod)}
                      className={`p-3.5 rounded-2xl border transition cursor-pointer flex items-center justify-between gap-3 ${
                        isCurrent
                          ? 'border-[#145E36] bg-[#145E36]/5'
                          : 'border-slate-200 bg-slate-50 hover:bg-white hover:border-[#145E36] hover:shadow-xs'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        {prod.imageUrl ? (
                          <img src={prod.imageUrl} alt={prod.item} className="h-12 w-12 object-contain rounded-lg border border-slate-200 bg-white p-1 flex-shrink-0" />
                        ) : (
                          <div className="h-12 w-12 rounded-lg bg-slate-200/60 border border-slate-200 flex items-center justify-center text-slate-400 flex-shrink-0">
                            <Package className="h-6 w-6" />
                          </div>
                        )}
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-mono font-bold text-[10px] text-[#145E36] bg-[#145E36]/10 px-1.5 py-0.5 rounded">
                              {prod.sku}
                            </span>
                            <span className="text-[10px] font-bold text-slate-500 bg-slate-200/70 px-1.5 py-0.5 rounded">
                              {prod.brand}
                            </span>
                            <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-1.5 py-0.5 rounded">
                              {prod.variant}
                            </span>
                          </div>
                          <h4 className="text-xs font-extrabold text-slate-900">{prod.item}</h4>
                          <p className="text-[11px] text-slate-500 truncate">{prod.spec}</p>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-sm font-black text-slate-900 block font-mono">£{prod.unitPrice.toFixed(2)}</span>
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded inline-block mt-0.5">
                          {prod.stockStatus}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
