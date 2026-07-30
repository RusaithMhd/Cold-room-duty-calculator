'use client';

import React, { useState, useEffect } from 'react';
import Navbar from '@/components/layout/Navbar';
import { useCalculatorStore } from '@/lib/store';
import {
  Package,
  Layers,
  Search,
  Plus,
  Edit,
  Trash2,
  DollarSign,
  Tag,
  Filter,
  CheckCircle2,
  Download,
  Building,
  X,
  Boxes
} from 'lucide-react';

interface CatalogProduct {
  id: string;
  sku: string;
  name: string;
  category: string;
  subCategory: string;
  manufacturer: string;
  price: number;
  cost: number;
  margin: number;
  stockQty: number;
  hsCode: string;
}

const INITIAL_CATALOG: CatalogProduct[] = [
  { id: 'cat-1', sku: 'PIR-PANEL-100MM', name: 'Coldco Group 100mm PIR Insulated Wall & Ceiling Panel', category: 'Panels', subCategory: 'PIR', manufacturer: 'Coldco Group Panels UK', price: 107.00, cost: 74.90, margin: 30, stockQty: 450, hsCode: '3921.13.10' },
  { id: 'cat-2', sku: 'PIR-PANEL-120MM', name: 'Coldco Group 120mm Heavy-Duty Deep Freeze Panel', category: 'Panels', subCategory: 'PIR', manufacturer: 'Coldco Group Panels UK', price: 120.00, cost: 84.00, margin: 30, stockQty: 280, hsCode: '3921.13.10' },
  { id: 'cat-3', sku: 'DOOR-HINGED-STD', name: 'Coldco Group Standard Hinged Refrigeration Door', category: 'Doors', subCategory: 'Hinged', manufacturer: 'Coldco Group Door Systems', price: 980.00, cost: 680.00, margin: 31, stockQty: 35, hsCode: '7308.30.00' },
  { id: 'cat-4', sku: 'DOOR-SLIDING-HEAVY', name: 'Coldco Group Heavy-Duty Heated Sliding Freezer Door', category: 'Doors', subCategory: 'Sliding', manufacturer: 'Coldco Group Door Systems', price: 1850.00, cost: 1250.00, margin: 32, stockQty: 18, hsCode: '7308.30.00' },
  { id: 'cat-5', sku: 'CC-CU-CHILL-3KW', name: 'Coldco Group Silent-Pack 3.5kW Chill Condensing Unit', category: 'Condensing Units', subCategory: 'Scroll', manufacturer: 'Copeland / Embraco', price: 1850.00, cost: 1332.00, margin: 28, stockQty: 12, hsCode: '8415.90.00' },
  { id: 'cat-6', sku: 'CC-CU-FREEZ-7KW', name: 'Coldco Group Scroll Freeze-Pro 7.5kW Low-Temp Unit', category: 'Condensing Units', subCategory: 'Scroll Low Temp', manufacturer: 'Copeland', price: 3800.00, cost: 2736.00, margin: 28, stockQty: 8, hsCode: '8415.90.00' },
  { id: 'cat-7', sku: 'CC-EV-CHILL-STD', name: 'Coldco Group High Air Throw Slimline Evaporator Unit', category: 'Evaporators', subCategory: 'Air Coolers', manufacturer: 'LU-VE / Kelvion', price: 980.00, cost: 686.00, margin: 30, stockQty: 24, hsCode: '8418.99.10' },
  { id: 'cat-8', sku: 'CC-CTRL-DIXELL-PRIME', name: 'Dixell XR60CX Dual Sensor Digital Controller', category: 'Controllers', subCategory: 'Thermostats', manufacturer: 'Emerson Dixell', price: 240.00, cost: 160.00, margin: 33, stockQty: 85, hsCode: '9032.10.00' }
];

export default function CatalogPage() {
  const store = useCalculatorStore();
  const [mounted, setMounted] = useState(false);
  const [products, setProducts] = useState<CatalogProduct[]>(INITIAL_CATALOG);
  const [dbCategories, setDbCategories] = useState<{ id: string; name: string; code: string }[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [priceTier, setPriceTier] = useState<'Retail' | 'Trade' | 'Dealer' | 'VIP' | 'Distributor'>('Trade');
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    sku: '',
    name: '',
    category: 'Panels',
    subCategory: 'General',
    manufacturer: 'Coldco Group',
    price: '',
    stockQty: '100',
    hsCode: '8418.69.00'
  });

  useEffect(() => {
    setMounted(true);
    // Fetch products from DB
    fetch('/api/products')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setProducts(data);
        }
      })
      .catch(() => {});
    // Fetch categories from DB (live-linked to Admin Console)
    fetch('/api/categories')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setDbCategories(data);
        }
      })
      .catch(() => {});
  }, [store.isHydrated]);

  if (!mounted || !store.isHydrated) return null;

  // Categories driven by the database — falls back to sensible defaults if DB is empty
  const defaultCategories = ['Panels', 'Doors', 'Condensing Units', 'Evaporators', 'Controllers', 'Accessories'];
  const categoryNames = dbCategories.length > 0 ? dbCategories.map((c) => c.name) : defaultCategories;
  const categories = ['all', ...categoryNames];

  const getTierMultiplier = (tier: string) => {
    switch (tier) {
      case 'Distributor': return 0.80; // 20% discount
      case 'VIP': return 0.85; // 15% discount
      case 'Dealer': return 0.90; // 10% discount
      case 'Trade': return 0.95; // 5% discount
      default: return 1.0; // Retail
    }
  };

  const filtered = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.sku.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleOpenAdd = () => {
    setEditingId(null);
    const firstCat = categoryNames[0] || 'Panels';
    setFormData({ sku: '', name: '', category: firstCat, subCategory: 'General', manufacturer: 'Coldco Group', price: '', stockQty: '100', hsCode: '8418.69.00' });
    setShowModal(true);
  };

  const handleOpenEdit = (p: CatalogProduct) => {
    setEditingId(p.id);
    setFormData({
      sku: p.sku,
      name: p.name,
      category: p.category,
      subCategory: p.subCategory,
      manufacturer: p.manufacturer,
      price: p.price.toString(),
      stockQty: p.stockQty.toString(),
      hsCode: p.hsCode
    });
    setShowModal(true);
  };

  const handleDeleteProduct = async (id: string, sku: string, name: string) => {
    const confirmed = await store.showConfirm(`Are you sure you want to delete product "${name}" (SKU: ${sku})?`);
    if (!confirmed) return;

    try {
      await fetch(`/api/products?id=${id}`, { method: 'DELETE' });
    } catch {
      // Fallback
    }

    setProducts(products.filter((p) => p.id !== id));
    store.addToast(`Product ${sku} deleted from catalog.`, 'info');
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const priceNum = parseFloat(formData.price) || 0;
    const costNum = priceNum * 0.7;
    const margin = 30;

    if (editingId) {
      // EDIT EXISTING PRODUCT
      const updatedList = products.map((p) => {
        if (p.id !== editingId) return p;
        return {
          ...p,
          sku: formData.sku.toUpperCase(),
          name: formData.name,
          category: formData.category,
          subCategory: formData.subCategory,
          manufacturer: formData.manufacturer,
          price: priceNum,
          cost: costNum,
          margin,
          stockQty: parseInt(formData.stockQty, 10) || 0,
          hsCode: formData.hsCode
        };
      });

      try {
        await fetch(`/api/products?id=${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sku: formData.sku.toUpperCase(),
            name: formData.name,
            category: formData.category,
            price: priceNum,
            hsCode: formData.hsCode
          })
        });
      } catch {
        // Fallback
      }

      setProducts(updatedList);
      store.addToast(`Product SKU: ${formData.sku.toUpperCase()} updated successfully!`, 'success');
    } else {
      // ADD NEW PRODUCT
      const newProd: CatalogProduct = {
        id: `cat-${Date.now()}`,
        sku: formData.sku.toUpperCase(),
        name: formData.name,
        category: formData.category,
        subCategory: formData.subCategory,
        manufacturer: formData.manufacturer,
        price: priceNum,
        cost: costNum,
        margin,
        stockQty: parseInt(formData.stockQty, 10) || 0,
        hsCode: formData.hsCode
      };

      try {
        await fetch('/api/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sku: newProd.sku,
            name: newProd.name,
            category: newProd.category,
            price: newProd.price,
            currency: 'GBP',
            hsCode: newProd.hsCode
          })
        });
      } catch {
        // Fallback
      }

      setProducts([newProd, ...products]);
      store.addToast(`Product ${newProd.name} (SKU: ${newProd.sku}) created!`, 'success');
    }

    setShowModal(false);
    setSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900 selection:bg-[#145E36] selection:text-white pb-12">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-6">
        {/* Header Title Container */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-slate-200 p-5 sm:p-6 rounded-3xl shadow-sm">
          <div>
            <span className="text-[#145E36] text-xs font-bold uppercase tracking-widest block mb-1">Catalog & Inventory</span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Product Catalogue & Multi-Tier Pricing</h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">Refrigeration hardware, insulated panels, condensing units, evaporators, and multi-tier dealer price management.</p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <select
              value={priceTier}
              onChange={(e: any) => setPriceTier(e.target.value)}
              className="w-full sm:w-auto bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-[#145E36] font-bold focus:outline-none focus:border-[#145E36]"
            >
              <option value="Retail">Price Tier: Retail (100%)</option>
              <option value="Trade">Price Tier: Trade (95%)</option>
              <option value="Dealer">Price Tier: Dealer (90%)</option>
              <option value="VIP">Price Tier: VIP (85%)</option>
              <option value="Distributor">Price Tier: Distributor (80%)</option>
            </select>

            <button
              onClick={handleOpenAdd}
              className="w-full sm:w-auto px-5 py-2.5 bg-[#145E36] hover:bg-[#0E4226] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Add New Product
            </button>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-3.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search catalog by SKU, name, or manufacturer..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-2xl pl-11 pr-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-[#145E36]"
            />
          </div>

          <div className="flex gap-2 overflow-x-auto scrollbar-none pb-1 sm:pb-0">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2.5 rounded-2xl text-xs font-bold whitespace-nowrap transition cursor-pointer capitalize ${
                  selectedCategory === cat ? 'bg-[#145E36] text-white shadow-xs' : 'bg-white text-slate-600 border border-slate-200 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* MOBILE VIEW: Product Cards (< 768px) */}
        <div className="block md:hidden space-y-3">
          {filtered.map((p) => {
            const tierPrice = p.price * getTierMultiplier(priceTier);
            return (
              <div key={p.id} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <span className="font-mono text-xs font-bold text-[#145E36] block">{p.sku}</span>
                    <h3 className="text-sm font-bold text-slate-900 mt-0.5">{p.name}</h3>
                    <span className="text-[11px] text-slate-500">{p.manufacturer}</span>
                  </div>
                  <span className="text-[10px] font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md whitespace-nowrap border border-slate-200">
                    {p.category}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200/80 text-xs">
                  <div>
                    <span className="text-slate-500 text-[10px] block">Tier Price ({priceTier})</span>
                    <span className="font-extrabold text-emerald-700 text-sm font-mono">£{tierPrice.toFixed(2)}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-500 text-[10px] block">HS Code</span>
                    <span className="font-bold text-slate-800 font-mono">{p.hsCode}</span>
                  </div>
                </div>

                <div className="flex justify-between items-center text-[11px] text-slate-600 pt-2 border-t border-slate-100">
                  <span className="font-semibold text-slate-800 flex items-center gap-1">
                    <Boxes className="h-3.5 w-3.5 text-slate-400" /> Stock: <strong>{p.stockQty} pcs</strong>
                  </span>
                  
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleOpenEdit(p)}
                      className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-[#145E36] font-bold rounded-lg transition text-xs flex items-center gap-1"
                    >
                      <Edit className="h-3.5 w-3.5" /> Edit
                    </button>
                    <button
                      onClick={() => handleDeleteProduct(p.id, p.sku, p.name)}
                      className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold rounded-lg transition text-xs flex items-center gap-1"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* DESKTOP VIEW: High-Density Table (>= 768px) */}
        <div className="hidden md:block overflow-x-auto rounded-3xl border border-slate-200 bg-white shadow-xs">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-700 font-bold uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-4">SKU & Product Name</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Manufacturer</th>
                <th className="py-3.5 px-4 text-right">Tier Price ({priceTier})</th>
                <th className="py-3.5 px-4 text-center">Stock Qty</th>
                <th className="py-3.5 px-4 text-center">HS Code</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((p) => {
                const tierPrice = p.price * getTierMultiplier(priceTier);
                return (
                  <tr key={p.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3.5 px-4">
                      <span className="font-mono font-bold text-[#145E36] block">{p.sku}</span>
                      <span className="font-bold text-slate-900 block mt-0.5">{p.name}</span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600"><span className="bg-slate-100 px-2.5 py-1 rounded-lg text-[11px] font-semibold border border-slate-200">{p.category}</span></td>
                    <td className="py-3.5 px-4 text-slate-600">{p.manufacturer}</td>
                    <td className="py-3.5 px-4 text-right font-bold text-emerald-700 font-mono text-sm">£{tierPrice.toFixed(2)}</td>
                    <td className="py-3.5 px-4 text-center font-bold text-slate-800">{p.stockQty} pcs</td>
                    <td className="py-3.5 px-4 text-center font-mono text-slate-500">{p.hsCode}</td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenEdit(p)}
                          className="p-1.5 text-[#145E36] hover:bg-[#145E36]/10 rounded-lg transition"
                          title="Edit Product"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(p.id, p.sku, p.name)}
                          className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition"
                          title="Delete Product"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* EDIT / ADD PRODUCT MODAL */}
        {showModal && (
          <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
            <div className="bg-white border border-slate-200 p-5 sm:p-6 rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto space-y-4 shadow-2xl animate-fade-in">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3 sticky top-0 bg-white z-10">
                <h3 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
                  <Package className="h-5 w-5 text-[#145E36]" /> {editingId ? 'Edit Catalog Product' : 'Add New Catalog Product'}
                </h3>
                <button onClick={() => setShowModal(false)} className="p-2 text-slate-400 hover:text-slate-700 rounded-xl">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSaveProduct} className="space-y-3.5 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-700 font-bold block mb-1">SKU Code</label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. PIR-PANEL-150MM"
                      value={formData.sku}
                      onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-900 font-mono focus:bg-white focus:outline-none focus:border-[#145E36]"
                    />
                  </div>
                  <div>
                    <label className="text-slate-700 font-bold block mb-1">HS Commodity Code</label>
                    <input
                      type="text"
                      placeholder="e.g. 3921.13.10"
                      value={formData.hsCode}
                      onChange={(e) => setFormData({ ...formData, hsCode: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-900 font-mono focus:bg-white focus:outline-none focus:border-[#145E36]"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-slate-700 font-bold block mb-1">Product Description / Title</label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. Coldco Group 150mm Extra Deep Freeze Panel"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-[#145E36]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-700 font-bold block mb-1">Product Category</label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-[#145E36]"
                    >
                      {categoryNames.map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                    {dbCategories.length > 0 && (
                      <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
                        <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                        {dbCategories.length} categories from Admin Console
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="text-slate-700 font-bold block mb-1">Manufacturer</label>
                    <input
                      type="text"
                      placeholder="e.g. Coldco Group"
                      value={formData.manufacturer}
                      onChange={(e) => setFormData({ ...formData, manufacturer: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-[#145E36]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-700 font-bold block mb-1">Retail Selling Price (£)</label>
                    <input
                      required
                      type="number"
                      step="0.01"
                      placeholder="150.00"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-900 font-bold focus:bg-white focus:outline-none focus:border-[#145E36]"
                    />
                  </div>
                  <div>
                    <label className="text-slate-700 font-bold block mb-1">Stock Quantity</label>
                    <input
                      type="number"
                      placeholder="100"
                      value={formData.stockQty}
                      onChange={(e) => setFormData({ ...formData, stockQty: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-[#145E36]"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 sticky bottom-0 bg-white z-10">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="flex-1 sm:flex-none px-4 py-2.5 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 sm:flex-none px-5 py-2.5 bg-[#145E36] hover:bg-[#0E4226] text-white rounded-xl font-bold transition shadow-sm disabled:opacity-50"
                  >
                    {submitting ? 'Saving...' : editingId ? 'Update Product' : 'Save Product'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
