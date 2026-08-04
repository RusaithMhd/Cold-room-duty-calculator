content = ''''use client';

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
  Boxes,
  FileText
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
  imageUrl?: string;
}

const INITIAL_CATALOG: CatalogProduct[] = [
  { id: 'cat-1', sku: 'PANEL-PIR-80-1000X2000', name: 'Coldco 80mm PIR Insulated Panel (1000x2000mm)', category: 'Panels', subCategory: 'PIR', manufacturer: 'Coldco Group UK', price: 97.00, cost: 68.00, margin: 30, stockQty: 420, hsCode: '3921.13.10', imageUrl: '/Panels.png' },
  { id: 'cat-2', sku: 'PANEL-PIR-80-1000X2500', name: 'Coldco 80mm PIR Insulated Panel (1000x2500mm)', category: 'Panels', subCategory: 'PIR', manufacturer: 'Coldco Group UK', price: 118.00, cost: 82.00, margin: 30, stockQty: 350, hsCode: '3921.13.10', imageUrl: '/Panels.png' },
  { id: 'cat-3', sku: 'PANEL-PIR-80-1000X3000', name: 'Coldco 80mm PIR Insulated Panel (1000x3000mm)', category: 'Panels', subCategory: 'PIR', manufacturer: 'Coldco Group UK', price: 138.00, cost: 96.00, margin: 30, stockQty: 300, hsCode: '3921.13.10', imageUrl: '/Panels.png' },
  { id: 'cat-4', sku: 'DOOR-HINGED-STD', name: 'Coldco Standard Hinged Cold Room Door', category: 'Doors', subCategory: 'Hinged', manufacturer: 'Coldco Door Systems', price: 980.00, cost: 680.00, margin: 31, stockQty: 35, hsCode: '7308.30.00', imageUrl: '/HingedDoors.png' },
  { id: 'cat-5', sku: 'DOOR-SLIDING-HEATED', name: 'Coldco Heavy-Duty Heated Sliding Freezer Door', category: 'Doors', subCategory: 'Sliding', manufacturer: 'Coldco Door Systems', price: 1450.00, cost: 1000.00, margin: 31, stockQty: 18, hsCode: '7308.30.00', imageUrl: '/Sliding-Doors.png' },
  { id: 'cat-6', sku: 'SHELF-4T-1200X450', name: '4 Tiers Heavy Duty Wire Shelving 1200x450xH1800', category: 'Shelving', subCategory: 'Wire Shelving', manufacturer: 'Coldco Steel', price: 195.00, cost: 135.00, margin: 31, stockQty: 80, hsCode: '7326.90.98', imageUrl: '/Wire-Shelving copy.png' },
  { id: 'cat-7', sku: 'COMBW-075-B1-M-1PH', name: 'Monoblock Chiller Unit COMBW-075-B1-M (1PH, 9m³)', category: 'Condensing Units', subCategory: 'Monoblock', manufacturer: 'Coldco Chillfrost', price: 1850.00, cost: 1290.00, margin: 30, stockQty: 14, hsCode: '8415.90.00', imageUrl: '/Mono-Block.png' },
  { id: 'cat-8', sku: 'COMBW-150-B2-L-1PH', name: 'Monoblock Freezer Unit COMBW-150-B2-L (1PH, 11m³)', category: 'Condensing Units', subCategory: 'Monoblock Freezer', manufacturer: 'Coldco Chillfrost', price: 2950.00, cost: 2065.00, margin: 30, stockQty: 8, hsCode: '8415.90.00', imageUrl: '/Mono-Block.png' },
  { id: 'cat-9', sku: 'EVAP-2F-MED', name: 'Coldco 2-Fan High-Efficiency Evaporator Unit', category: 'Evaporators', subCategory: 'Air Coolers', manufacturer: 'Coldco Evaporators', price: 1150.00, cost: 805.00, margin: 30, stockQty: 20, hsCode: '8418.99.10', imageUrl: '/Evaporators_2F.png_202608031556.jpeg' },
  { id: 'cat-10', sku: 'EVAP-4F-INDUSTRIAL', name: 'Coldco 4-Fan Industrial Deep Freeze Evaporator', category: 'Evaporators', subCategory: 'Electric Defrost', manufacturer: 'Coldco Evaporators', price: 2250.00, cost: 1575.00, margin: 30, stockQty: 12, hsCode: '8418.99.10', imageUrl: '/Evaporators_4F.png_202608031558.jpeg' },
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
    hsCode: '8418.69.00',
    imageUrl: '/Panels.png'
  });

  useEffect(() => {
    setMounted(true);
    // Fetch products from DB & normalize properties
    fetch('/api/products')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          const mapped: CatalogProduct[] = data.map((p: any, idx: number) => ({
            id: p.id || `cat-${idx + 1}`,
            sku: p.sku || 'SKU-UNKNOWN',
            name: p.name || 'Coldco Product',
            category: p.category || 'Panels',
            subCategory: p.subCategory || 'General',
            manufacturer: p.manufacturer || (p.sku?.startsWith('PANEL') ? 'Coldco Group UK' : p.sku?.startsWith('COMBW') ? 'Coldco Chillfrost' : 'Coldco Hardware'),
            price: typeof p.price === 'number' ? p.price : parseFloat(p.price) || 100,
            cost: p.cost || (p.price ? p.price * 0.70 : 70),
            margin: p.margin || 30,
            stockQty: typeof p.stockQty === 'number' ? p.stockQty : parseInt(p.stockQty, 10) || 50,
            hsCode: p.hsCode || '8418.69.00',
            imageUrl: p.imageUrl || (p.category === 'Panels' ? '/Panels.png' : p.category === 'Doors' ? '/HingedDoors.png' : p.category === 'Shelving' ? '/Wire-Shelving copy.png' : p.category === 'Evaporators' ? '/Evaporators_2F.png_202608031556.jpeg' : '/Mono-Block.png')
          }));
          setProducts(mapped);
        }
      })
      .catch(() => {});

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

  const defaultCategories = ['Panels', 'Doors', 'Condensing Units', 'Evaporators', 'Shelving', 'Controllers', 'Accessories'];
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
    const pCatClean = p.category.toLowerCase().trim().replace(/s$/, '');
    const selCatClean = selectedCategory.toLowerCase().trim().replace(/s$/, '');
    const matchesCategory = selectedCategory === 'all' ||
      p.category.toLowerCase().trim() === selectedCategory.toLowerCase().trim() ||
      pCatClean === selCatClean ||
      p.category.toLowerCase().includes(selectedCategory.toLowerCase()) ||
      selectedCategory.toLowerCase().includes(p.category.toLowerCase());
    return matchesSearch && matchesCategory;
  });

  const handleOpenAdd = () => {
    setEditingId(null);
    const firstCat = categoryNames[0] || 'Panels';
    setFormData({ sku: '', name: '', category: firstCat, subCategory: 'General', manufacturer: 'Coldco Group', price: '', stockQty: '100', hsCode: '8418.69.00', imageUrl: '/Panels.png' });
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
      hsCode: p.hsCode,
      imageUrl: p.imageUrl || '/Panels.png'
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
          hsCode: formData.hsCode,
          imageUrl: formData.imageUrl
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
        hsCode: formData.hsCode,
        imageUrl: formData.imageUrl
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
            <a
              href="/11_Chillfrost - Cold Room Catalogue.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border border-slate-300 transition cursor-pointer"
            >
              <FileText className="h-4 w-4 text-[#145E36]" /> View Catalogue PDF
            </a>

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
                <div className="flex justify-between items-start gap-3">
                  <div className="flex items-center gap-3">
                    {p.imageUrl ? (
                      <img src={p.imageUrl} alt={p.name} className="h-12 w-12 object-contain rounded-lg border border-slate-200 bg-slate-50 p-1 flex-shrink-0" />
                    ) : (
                      <div className="h-12 w-12 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 flex-shrink-0">
                        <Package className="h-6 w-6" />
                      </div>
                    )}
                    <div>
                      <span className="font-mono text-xs font-bold text-[#145E36] block">{p.sku}</span>
                      <h3 className="text-sm font-bold text-slate-900 mt-0.5">{p.name}</h3>
                      <span className="text-[11px] text-slate-500">{p.manufacturer}</span>
                    </div>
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
                <th className="py-3.5 px-4">Image</th>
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
                    <td className="py-3 px-4">
                      {p.imageUrl ? (
                        <img src={p.imageUrl} alt={p.name} className="h-10 w-10 object-contain rounded-lg border border-slate-200 bg-slate-50 p-0.5" />
                      ) : (
                        <div className="h-10 w-10 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400">
                          <Package className="h-5 w-5" />
                        </div>
                      )}
                    </td>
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
                    <label className="font-bold text-slate-700 block mb-1">Product SKU *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. PIR-PANEL-80MM"
                      value={formData.sku}
                      onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-mono focus:outline-none focus:border-[#145E36]"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Category *</label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-[#145E36]"
                    >
                      {categoryNames.map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Product Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="Full product title and specification..."
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-[#145E36]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Manufacturer</label>
                    <input
                      type="text"
                      placeholder="e.g. Coldco Group UK"
                      value={formData.manufacturer}
                      onChange={(e) => setFormData({ ...formData, manufacturer: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-[#145E36]"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Base Price (£) *</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      placeholder="0.00"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-mono focus:outline-none focus:border-[#145E36]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Stock Quantity</label>
                    <input
                      type="number"
                      placeholder="100"
                      value={formData.stockQty}
                      onChange={(e) => setFormData({ ...formData, stockQty: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-mono focus:outline-none focus:border-[#145E36]"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">HS Tariff Code</label>
                    <input
                      type="text"
                      placeholder="e.g. 8418.69.00"
                      value={formData.hsCode}
                      onChange={(e) => setFormData({ ...formData, hsCode: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-mono focus:outline-none focus:border-[#145E36]"
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2 bg-[#145E36] hover:bg-[#0E4226] text-white font-bold rounded-xl shadow-xs transition"
                  >
                    {submitting ? 'Saving...' : editingId ? 'Update Product' : 'Create Product'}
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
'''

with open('src/app/catalog/page.tsx', 'w', encoding='utf-8') as f:
    f.write(content)

print("Updated Catalog page successfully.")
