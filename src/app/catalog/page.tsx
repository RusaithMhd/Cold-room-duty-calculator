'use client';

import React, { useState, useEffect } from 'react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { useCalculatorStore } from '@/lib/store';
import { getProductImage } from '@/core/engineering/services/materials-calc.service';
import { MASTER_PRODUCT_CATALOG } from '@/core/catalog/product-registry';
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

const PRESET_PRODUCT_IMAGES = [
  { label: 'PIR Panels', url: '/Panels.png' },
  { label: 'Hinged Door', url: '/HingedDoors.png' },
  { label: 'Sliding Door', url: '/Sliding-Doors.png' },
  { label: 'Apex Remote Unit', url: '/Apex-Condensing-unit.png' },
  { label: 'Monoblock Unit', url: '/Mono-Block.png' },
  { label: 'Evaporator Cooler', url: '/Evaporators_2F.png_202608031556.jpeg' },
  { label: 'Digital Controller', url: '/Controller.png' },
  { label: 'Copper Piping', url: '/Piping.png' },
  { label: 'Silicone Sealant', url: '/Sealants.png' },
  { label: 'LED Light', url: '/Lighting.png' },
  { label: 'Wire Shelving', url: '/Wire-Shelving copy.png' },
];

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

const INITIAL_CATALOG: CatalogProduct[] = MASTER_PRODUCT_CATALOG.map((m, idx) => ({
  id: `master-${idx + 1}`,
  sku: m.sku,
  name: m.item,
  category: m.category === 'Condensing Unit' ? 'Condensing Units' : m.category === 'Evaporator' ? 'Evaporators' : m.category === 'Controller' ? 'Controllers' : m.category,
  subCategory: m.variant || m.category,
  manufacturer: m.brand || 'Coldco Group UK',
  price: m.unitPrice,
  cost: m.costPrice,
  margin: parseFloat((((m.unitPrice - m.costPrice) / m.unitPrice) * 100).toFixed(1)),
  stockQty: m.stockStatus === 'In Stock' ? 50 : 15,
  hsCode: m.category === 'Evaporator' ? '8418.99.10' : m.category === 'Condensing Unit' ? '8415.90.00' : m.category === 'Panels' ? '3921.13.10' : m.category === 'Doors' ? '7308.30.00' : '8418.69.00',
  imageUrl: m.imageUrl || getProductImage(m.sku, m.category)
}));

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
          const mappedFromDb: CatalogProduct[] = data.map((p: any, idx: number) => ({
            id: p.id || `db-${idx + 1}`,
            sku: p.sku || 'SKU-UNKNOWN',
            name: p.name || 'Coldco Product',
            category: p.category || 'Panels',
            subCategory: p.subCategory || 'General',
            manufacturer: p.manufacturer || (p.sku?.startsWith('PANEL') ? 'Coldco Group UK' : p.sku?.startsWith('COEVB') ? 'ColdCo COEVB' : 'Coldco Hardware'),
            price: typeof p.price === 'number' ? p.price : parseFloat(p.price) || 100,
            cost: p.cost || (p.price ? p.price * 0.70 : 70),
            margin: p.margin || 30,
            stockQty: typeof p.stockQty === 'number' ? p.stockQty : parseInt(p.stockQty, 10) || 50,
            hsCode: p.hsCode || '8418.69.00',
            imageUrl: p.imageUrl || getProductImage(p.sku, p.category)
          }));

          const dbSkus = new Set(mappedFromDb.map((p) => p.sku));
          const missingFromDb = INITIAL_CATALOG.filter((m) => !dbSkus.has(m.sku));
          const merged = [...mappedFromDb, ...missingFromDb];
          setProducts(merged);
        } else {
          setProducts(INITIAL_CATALOG);
        }
      })
      .catch(() => {
        setProducts(INITIAL_CATALOG);
      });

    fetch('/api/categories')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setDbCategories(data);
        }
      })
      .catch(() => { });
  }, [store.isHydrated]);

  if (!mounted || !store.isHydrated) return null;

  const defaultCategories = ['Panels', 'Doors', 'Condensing Units', 'Evaporators', 'Shelving', 'Controllers', 'Piping', 'Accessories'];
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
            hsCode: formData.hsCode,
            imageUrl: formData.imageUrl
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
            hsCode: newProd.hsCode,
            imageUrl: newProd.imageUrl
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
                className={`px-4 py-2.5 rounded-2xl text-xs font-bold whitespace-nowrap transition cursor-pointer capitalize ${selectedCategory === cat ? 'bg-[#145E36] text-white shadow-xs' : 'bg-white text-slate-600 border border-slate-200 hover:text-slate-900'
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
                    <img
                      src={p.imageUrl || getProductImage(p.sku, p.category)}
                      alt={p.name}
                      className="h-12 w-12 object-contain rounded-xl border border-slate-200 bg-white p-1 shrink-0 shadow-2xs"
                    />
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
                      <img
                        src={p.imageUrl || getProductImage(p.sku, p.category)}
                        alt={p.name}
                        className="h-10 w-10 object-contain rounded-lg border border-slate-200 bg-white p-0.5 shadow-2xs"
                      />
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
                      onChange={(e) => {
                        const newCat = e.target.value;
                        const autoImg = getProductImage(formData.sku, newCat);
                        setFormData({ ...formData, category: newCat, imageUrl: formData.imageUrl || autoImg });
                      }}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-[#145E36]"
                    >
                      {categoryNames.map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Product Image Selector & Live Preview */}
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/90 space-y-3 shadow-xs">
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="font-bold text-slate-800 text-xs block">Product Image & Media *</label>
                      <p className="text-[10px] text-slate-500 font-medium">Upload local file, pick catalogue preset, or enter image URL</p>
                    </div>
                    <span className="bg-emerald-100 text-[#145E36] text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-200">
                      Live Sync
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                    {/* Live Preview Box */}
                    <div className="relative shrink-0 group">
                      <div className="h-20 w-20 rounded-2xl border-2 border-slate-200 bg-white p-1.5 shadow-sm flex items-center justify-center overflow-hidden">
                        <img
                          src={formData.imageUrl || getProductImage(formData.sku, formData.category)}
                          alt="Live Product Preview"
                          className="h-full w-full object-contain rounded-xl transition transform group-hover:scale-105"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = '/Mono-Block.png';
                          }}
                        />
                      </div>
                      <span className="absolute -bottom-1.5 -right-1.5 bg-[#145E36] text-white text-[9px] font-black px-1.5 py-0.5 rounded-md shadow-xs">
                        PREVIEW
                      </span>
                    </div>

                    {/* Upload & Preset Options */}
                    <div className="flex-1 w-full space-y-2 min-w-0">
                      <div className="flex items-center gap-2">
                        {/* File Upload Input */}
                        <label className="cursor-pointer bg-white hover:bg-slate-100 text-slate-700 font-bold border border-slate-300 rounded-xl px-3 py-1.5 text-xs transition flex items-center gap-1.5 shadow-2xs shrink-0">
                          <svg className="w-3.5 h-3.5 text-[#145E36]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                          </svg>
                          Upload File
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                const reader = new FileReader();
                                reader.onloadend = () => {
                                  if (typeof reader.result === 'string') {
                                    setFormData({ ...formData, imageUrl: reader.result });
                                  }
                                };
                                reader.readAsDataURL(file);
                              }
                            }}
                          />
                        </label>

                        {/* Custom Image URL Text Input */}
                        <input
                          type="text"
                          placeholder="Or paste image URL (e.g. https://... or /asset.png)"
                          value={formData.imageUrl}
                          onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                          className="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-900 font-mono focus:outline-none focus:border-[#145E36] shadow-2xs"
                        />
                      </div>

                      {/* Visual Preset Image Grid */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 max-h-28 overflow-y-auto p-1 bg-white rounded-xl border border-slate-200/70">
                        {PRESET_PRODUCT_IMAGES.map((preset) => (
                          <button
                            key={preset.url}
                            type="button"
                            onClick={() => setFormData({ ...formData, imageUrl: preset.url })}
                            className={`p-1.5 text-[10px] font-bold rounded-lg transition border flex items-center gap-1.5 text-left ${formData.imageUrl === preset.url
                                ? 'bg-emerald-50 text-[#145E36] border-[#145E36] ring-1 ring-[#145E36]'
                                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 hover:border-slate-300'
                              }`}
                          >
                            <img src={preset.url} alt="" className="h-5 w-5 object-contain shrink-0 bg-white rounded p-0.5 border border-slate-200" />
                            <span className="truncate">{preset.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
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

      <Footer />
    </div>
  );
}
