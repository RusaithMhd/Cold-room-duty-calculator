'use client';

import { useEffect, useState } from 'react';
import Navbar from '@/components/layout/Navbar';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Card from '@/components/ui/Card';
import {
  Shield,
  RefreshCw,
  Plus,
  History,
  Package,
  Globe,
  Activity,
  Calculator,
  Printer,
  Edit,
  Trash,
  User,
  Tag
} from 'lucide-react';
import { useCalculatorStore } from '@/lib/store';
import { useRouter } from 'next/navigation';

export default function AdminPage() {
  const router = useRouter();
  const { loadCalculation, userRole, currentUser, addToast, showConfirm } = useCalculatorStore();

  useEffect(() => {
    if (!currentUser) {
      router.push('/login');
    } else if (currentUser.role !== 'admin') {
      addToast('Admin Console access is restricted to Administrators.', 'error');
      router.push('/calculator');
    }
  }, [currentUser, router]);

  const [activeTab, setActiveTab] = useState<'logs' | 'products' | 'countries' | 'calculations' | 'users' | 'categories'>('logs');
  const [logs, setLogs] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [countries, setCountries] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [editCategoryData, setEditCategoryData] = useState({ name: '', code: '' });
  const [newCategory, setNewCategory] = useState({ name: '', code: '' });
  const [calcs, setCalcs] = useState<any[]>([]);
  const [calcSearchQuery, setCalcSearchQuery] = useState('');
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [editProductData, setEditProductData] = useState({ name: '', sku: '', category: 'Cold Room', price: '', hsCode: '8418.69.00' });
  const [editingCountryId, setEditingCountryId] = useState<string | null>(null);
  const [editCountryData, setEditCountryData] = useState({ name: '', code: '', flag: '', hasTradeAgreement: false, defaultDutyRate: '', defaultVatRate: '20' });
  const [usersList, setUsersList] = useState<any[]>([]);
  const [newUserAcc, setNewUserAcc] = useState({ name: '', email: '', password: '', role: 'sales' });
  const [loading, setLoading] = useState(true);

  // Form states
  const [newProduct, setNewProduct] = useState({ name: '', sku: '', category: 'Cold Room', price: '', hsCode: '8418.69.00' });
  const [newCountry, setNewCountry] = useState({ name: '', code: '', flag: '', hasTradeAgreement: false, defaultDutyRate: '', defaultVatRate: '20' });

  const [syncing, setSyncing] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const logsRes = await fetch('/api/odoo');
      const logsData = await logsRes.json();
      setLogs(logsData);

      const prodRes = await fetch('/api/products');
      const prodData = await prodRes.json();
      setProducts(prodData);

      const countRes = await fetch('/api/countries');
      const countData = await countRes.json();
      setCountries(countData);

      const calcRes = await fetch('/api/calculator');
      const calcData = await calcRes.json();
      setCalcs(calcData);

      const usersRes = await fetch('/api/users');
      const usersData = await usersRes.json();
      setUsersList(usersData);

      const catRes = await fetch('/api/categories');
      const catData = await catRes.json();
      setCategories(Array.isArray(catData) ? catData : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSyncOdoo = async () => {
    setSyncing(true);
    try {
      const res = await fetch('/api/odoo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'sync_products' })
      });
      const data = await res.json();
      if (data.success) {
        addToast('Odoo Cloud Catalog synchronized successfully!', 'success');
        await loadData();
      } else {
        addToast('Odoo synchronization failed.', 'error');
      }
    } catch (err) {
      console.error(err);
      addToast('Failed to connect to Odoo cloud servers.', 'error');
    } finally {
      setSyncing(false);
    }
  };

  const handleClearLogs = async () => {
    try {
      await fetch('/api/odoo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'clear_logs' })
      });
      await loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProduct)
      });
      if (res.ok) {
        setNewProduct({ name: '', sku: '', category: 'Cold Room', price: '', hsCode: '8418.69.00' });
        addToast('Product added to catalog successfully!', 'success');
        await loadData();
      } else {
        addToast('Failed to add product to catalog.', 'error');
      }
    } catch (err) {
      console.error(err);
      addToast('An error occurred.', 'error');
    }
  };
  const handleDeleteProduct = async (id: string) => {
    const ok = await showConfirm('Are you sure you want to delete this product from the catalog? This action cannot be undone.');
    if (!ok) return;
    try {
      const res = await fetch(`/api/products?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        addToast('Product removed from catalog.', 'info');
        await loadData();
      } else {
        addToast('Failed to delete product.', 'error');
      }
    } catch (err) {
      console.error(err);
      addToast('An error occurred.', 'error');
    }
  };

  const handleUpdateProduct = async (id: string) => {
    try {
      const res = await fetch(`/api/products?id=${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editProductData),
      });
      if (res.ok) {
        setEditingProductId(null);
        addToast('Product details updated successfully!', 'success');
        await loadData();
      } else {
        addToast('Failed to update product details.', 'error');
      }
    } catch (err) {
      console.error(err);
      addToast('An error occurred.', 'error');
    }
  };

  const handleDeleteCountry = async (id: string) => {
    const ok = await showConfirm('Are you sure you want to delete this country configuration? This action cannot be undone.');
    if (!ok) return;
    try {
      const res = await fetch(`/api/countries?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        addToast('Country deleted successfully.', 'info');
        await loadData();
      } else {
        addToast('Failed to delete country.', 'error');
      }
    } catch (err) {
      console.error(err);
      addToast('An error occurred.', 'error');
    }
  };

  const handleUpdateCountry = async (id: string) => {
    try {
      const res = await fetch(`/api/countries?id=${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editCountryData),
      });
      if (res.ok) {
        setEditingCountryId(null);
        addToast('Country details updated successfully!', 'success');
        await loadData();
      } else {
        addToast('Failed to update country details.', 'error');
      }
    } catch (err) {
      console.error(err);
      addToast('An error occurred.', 'error');
    }
  };
  const handleAddUserAcc = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUserAcc)
      });
      if (res.ok) {
        setNewUserAcc({ name: '', email: '', password: '', role: 'sales' });
        addToast('New user account created successfully!', 'success');
        await loadData();
      } else {
        const data = await res.json();
        addToast(data.error || 'Failed to create user account.', 'error');
      }
    } catch (err) {
      console.error(err);
      addToast('An error occurred.', 'error');
    }
  };

  const handleDeleteUserAcc = async (id: string) => {
    if (id === currentUser?.id) {
      addToast('Cannot delete your own logged-in account.', 'error');
      return;
    }
    const ok = await showConfirm('Are you sure you want to permanently delete this user account?');
    if (!ok) return;
    try {
      const res = await fetch(`/api/users?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        addToast('User account deleted successfully.', 'info');
        await loadData();
      } else {
        addToast('Failed to delete user account.', 'error');
      }
    } catch (err) {
      console.error(err);
      addToast('An error occurred.', 'error');
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCategory)
      });
      if (res.ok) {
        setNewCategory({ name: '', code: '' });
        addToast('Category added successfully!', 'success');
        await loadData();
      } else {
        addToast('Failed to add category.', 'error');
      }
    } catch (err) {
      console.error(err);
      addToast('An error occurred.', 'error');
    }
  };

  const handleDeleteCategory = async (id: string) => {
    const ok = await showConfirm('Are you sure you want to delete this product category?');
    if (!ok) return;
    try {
      const res = await fetch(`/api/categories?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        addToast('Category deleted.', 'info');
        await loadData();
      } else {
        addToast('Failed to delete category.', 'error');
      }
    } catch (err) {
      console.error(err);
      addToast('An error occurred.', 'error');
    }
  };

  const handleUpdateCategory = async (id: string) => {
    try {
      const res = await fetch(`/api/categories?id=${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editCategoryData),
      });
      if (res.ok) {
        setEditingCategoryId(null);
        addToast('Category updated successfully!', 'success');
        await loadData();
      } else {
        addToast('Failed to update category.', 'error');
      }
    } catch (err) {
      console.error(err);
      addToast('An error occurred.', 'error');
    }
  };

  const handleAddCountry = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/countries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCountry)
      });
      if (res.ok) {
        setNewCountry({ name: '', code: '', flag: '', hasTradeAgreement: false, defaultDutyRate: '', defaultVatRate: '20' });
        addToast('Import country added successfully!', 'success');
        await loadData();
      } else {
        addToast('Failed to add country.', 'error');
      }
    } catch (err) {
      console.error(err);
      addToast('An error occurred.', 'error');
    }
  };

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
      <Navbar />

      <main className="flex-1 container mx-auto max-w-[1024px] px-6 pt-12">

        {/* Admin Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#145E36]/5 text-[#145E36]">
              <Shield className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-[22px] font-bold text-[#1E293B] tracking-tight">Admin Console</h1>
              <p className="text-[13px] text-[#64748B]">Manage Odoo cloud sync catalog and HMRC tariff profiles.</p>
            </div>
          </div>

          <Button
            onClick={handleSyncOdoo}
            disabled={syncing || userRole !== 'admin'}
            className="h-10"
          >
            <RefreshCw className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} />
            {syncing ? 'Syncing...' : 'Sync Odoo Catalog'}
          </Button>
        </div>

        {/* Tabs Bar */}
        <div className="flex gap-2 border-b border-[#E5E7EB] pb-4 mb-6 overflow-x-auto flex-nowrap scrollbar-none whitespace-nowrap">
          {[
            { id: 'logs', name: 'Odoo Logs', icon: History },
            { id: 'products', name: 'Product Catalog', icon: Package },
            { id: 'categories', name: 'Categories', icon: Tag },
            { id: 'countries', name: 'Countries & Duty', icon: Globe },
            { id: 'calculations', name: 'Saved Calculations', icon: Calculator },
            { id: 'users', name: 'User Accounts', icon: User },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`rounded-lg px-4 py-2 text-[13px] font-semibold border transition ${isActive
                    ? 'bg-[#145E36]/5 text-[#145E36] border-[#145E36]/10'
                    : 'text-[#64748B] border-transparent hover:text-[#1E293B] hover:bg-[#F5F7F8]'
                  }`}
              >
                {tab.name}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        {loading ? (
          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-12 text-center text-[#64748B]">
            Loading controls...
          </div>
        ) : (
          <div className="space-y-6">

            {/* Logs Tab */}
            {activeTab === 'logs' && (
              <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-sm">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-[14px] font-bold text-[#1E293B] uppercase tracking-wider">Sync Log History</h3>
                  <button onClick={handleClearLogs} className="text-[13px] text-[#64748B] hover:text-[#DC2626]">
                    Clear logs
                  </button>
                </div>

                <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                  {logs.length === 0 ? (
                    <div className="text-center py-12 text-[#64748B] text-[13px]">No logged operations.</div>
                  ) : (
                    logs.map((log) => (
                      <div key={log.id} className="p-4 rounded-xl border border-[#E5E7EB] bg-[#F5F7F8]/40">
                        <div className="flex justify-between items-center gap-2 mb-1.5">
                          <span className="text-[11px] font-bold text-[#145E36]">{log.action}</span>
                          <span className="text-[11px] text-[#64748B]">{new Date(log.createdAt).toLocaleString()}</span>
                        </div>
                        <p className="text-[13px] text-[#1E293B] leading-relaxed">{log.details}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Products Tab */}
            {activeTab === 'products' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-sm">
                  <h3 className="text-[14px] font-bold text-[#1E293B] uppercase tracking-wider mb-6">Available Products</h3>
                  <div className="divide-y divide-[#E5E7EB]">
                    {products.map((p) => (
                      <div key={p.id} className="flex flex-col py-3">
                        {editingProductId === p.id ? (
                          <div className="w-full flex flex-col gap-3">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <Input
                                label="Product Title"
                                value={editProductData.name}
                                onChange={(e) => setEditProductData({ ...editProductData, name: e.target.value })}
                              />
                              <Input
                                label="SKU"
                                value={editProductData.sku}
                                onChange={(e) => setEditProductData({ ...editProductData, sku: e.target.value })}
                              />
                              <Input
                                label="Price (£)"
                                type="number"
                                value={editProductData.price}
                                onChange={(e) => setEditProductData({ ...editProductData, price: e.target.value })}
                              />
                              <div className="flex flex-col gap-1.5">
                                <label className="text-[13px] font-semibold text-[#1E293B]">Category</label>
                                <select
                                  value={editProductData.category}
                                  onChange={(e) => setEditProductData({ ...editProductData, category: e.target.value })}
                                  className="premium-input bg-white"
                                >
                                  <option value="Cold Room">Cold Room</option>
                                  <option value="Freezer Room">Freezer Room</option>
                                  <option value="Cold Room Panels">Cold Room Panels</option>
                                  <option value="Sliding Door">Sliding Door</option>
                                  <option value="Hinged Door">Hinged Door</option>
                                </select>
                              </div>
                            </div>
                            <div className="flex gap-2 justify-end">
                              <Button variant="secondary" onClick={() => setEditingProductId(null)} className="h-8 px-3 text-[12px]">Cancel</Button>
                              <Button onClick={() => handleUpdateProduct(p.id)} className="h-8 px-4 text-[12px]">Save Changes</Button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex justify-between items-center w-full">
                            <div>
                              <span className="text-[14px] font-bold text-[#1E293B] block">{p.name}</span>
                              <span className="text-[12px] text-[#64748B] block mt-0.5">{p.category} • SKU: {p.sku}</span>
                            </div>
                            <div className="flex items-center gap-4">
                              <span className="text-[14px] font-semibold text-[#145E36]">£{p.price.toLocaleString()}</span>
                              {userRole === 'admin' && (
                                <div className="flex items-center gap-1">
                                  <button
                                    onClick={() => {
                                      setEditingProductId(p.id);
                                      setEditProductData({ name: p.name, sku: p.sku, category: p.category, price: String(p.price), hsCode: p.hsCode || '8418.69.00' });
                                    }}
                                    className="h-8 w-8 flex items-center justify-center rounded-lg text-[#64748B] hover:text-[#1E293B] hover:bg-[#F5F7F8] transition"
                                    title="Edit Product"
                                  >
                                    <Edit className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteProduct(p.id)}
                                    className="h-8 w-8 flex items-center justify-center rounded-lg text-[#DC2626] hover:bg-[#DC2626]/5 transition"
                                    title="Delete Product"
                                  >
                                    <Trash className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {userRole === 'admin' ? (
                  <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-sm h-fit">
                    <h3 className="text-[14px] font-bold text-[#1E293B] uppercase tracking-wider mb-4">Add Product</h3>
                    <form onSubmit={handleAddProduct} className="space-y-4">
                      <Input
                        label="Product Title"
                        required
                        value={newProduct.name}
                        onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                      />
                      <Input
                        label="SKU"
                        required
                        value={newProduct.sku}
                        onChange={(e) => setNewProduct({ ...newProduct, sku: e.target.value })}
                      />
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[13px] font-semibold text-[#1E293B]">Category</label>
                        <select
                          value={newProduct.category}
                          onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                          className="premium-input bg-white"
                        >
                          <option value="Cold Room">Cold Room</option>
                          <option value="Freezer Room">Freezer Room</option>
                          <option value="Cold Room Panels">Cold Room Panels</option>
                          <option value="Sliding Door">Sliding Door</option>
                          <option value="Hinged Door">Hinged Door</option>
                        </select>
                      </div>
                      <Input
                        label="Base Price (£)"
                        type="number"
                        required
                        value={newProduct.price}
                        onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                      />
                      <Button type="submit" className="w-full mt-4">
                        Add Item
                      </Button>
                    </form>
                  </div>
                ) : (
                  <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 h-fit text-[13px] text-amber-800 leading-relaxed">
                    <Shield className="h-5 w-5 mb-2 text-amber-700" />
                    <span className="font-bold block mb-1">Restricted Access</span>
                    You are logged in as a Sales Agent. Catalog modifications, additions, and edits are restricted to Administrators.
                  </div>
                )}
              </div>
            )}

            {/* Countries Tab */}
            {activeTab === 'countries' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-sm">
                  <h3 className="text-[14px] font-bold text-[#1E293B] uppercase tracking-wider mb-6">Configured Countries</h3>
                  <div className="divide-y divide-[#E5E7EB]">
                    {countries.map((c) => (
                      <div key={c.id} className="flex flex-col py-3">
                        {editingCountryId === c.id ? (
                          <div className="w-full flex flex-col gap-3">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <Input
                                label="Country Name"
                                value={editCountryData.name}
                                onChange={(e) => setEditCountryData({ ...editCountryData, name: e.target.value })}
                              />
                              <Input
                                label="ISO 2 Code"
                                value={editCountryData.code}
                                onChange={(e) => setEditCountryData({ ...editCountryData, code: e.target.value })}
                              />
                              <Input
                                label="Flag Emoji"
                                value={editCountryData.flag}
                                onChange={(e) => setEditCountryData({ ...editCountryData, flag: e.target.value })}
                              />
                              <Input
                                label="Duty Rate (%)"
                                type="number"
                                value={editCountryData.defaultDutyRate}
                                onChange={(e) => setEditCountryData({ ...editCountryData, defaultDutyRate: e.target.value })}
                              />
                              <Input
                                label="VAT Rate (%)"
                                type="number"
                                value={editCountryData.defaultVatRate}
                                onChange={(e) => setEditCountryData({ ...editCountryData, defaultVatRate: e.target.value })}
                              />
                              <div className="flex items-center gap-2 py-2">
                                <input
                                  type="checkbox"
                                  checked={editCountryData.hasTradeAgreement}
                                  onChange={(e) => setEditCountryData({ ...editCountryData, hasTradeAgreement: e.target.checked })}
                                  className="rounded border-[#E5E7EB] text-[#145E36] focus:ring-0"
                                />
                                <label className="text-[13px] text-[#64748B]">Bilateral Trade Treaty</label>
                              </div>
                            </div>
                            <div className="flex gap-2 justify-end">
                              <Button variant="secondary" onClick={() => setEditingCountryId(null)} className="h-8 px-3 text-[12px]">Cancel</Button>
                              <Button onClick={() => handleUpdateCountry(c.id)} className="h-8 px-4 text-[12px]">Save Changes</Button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex justify-between items-center w-full">
                            <div className="flex items-center gap-3">
                              <span className="text-xl">{c.flag}</span>
                              <div>
                                <span className="text-[14px] font-bold text-[#1E293B] block">{c.name} ({c.code})</span>
                                <span className="text-[12px] text-[#64748B] block mt-0.5">Duty: {c.defaultDutyRate}% • VAT: {c.defaultVatRate}%</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              {c.hasTradeAgreement && (
                                <span className="text-[11px] font-semibold bg-[#16A34A]/10 text-[#16A34A] px-2 py-0.5 rounded-full">
                                  Agreement
                                </span>
                              )}
                              {userRole === 'admin' && (
                                <div className="flex items-center gap-1">
                                  <button
                                    onClick={() => {
                                      setEditingCountryId(c.id);
                                      setEditCountryData({
                                        name: c.name,
                                        code: c.code,
                                        flag: c.flag || '',
                                        hasTradeAgreement: c.hasTradeAgreement,
                                        defaultDutyRate: String(c.defaultDutyRate),
                                        defaultVatRate: String(c.defaultVatRate)
                                      });
                                    }}
                                    className="h-8 w-8 flex items-center justify-center rounded-lg text-[#64748B] hover:text-[#1E293B] hover:bg-[#F5F7F8] transition"
                                    title="Edit Country"
                                  >
                                    <Edit className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteCountry(c.id)}
                                    className="h-8 w-8 flex items-center justify-center rounded-lg text-[#DC2626] hover:bg-[#DC2626]/5 transition"
                                    title="Delete Country"
                                  >
                                    <Trash className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
                {userRole === 'admin' ? (
                  <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-sm h-fit">
                    <h3 className="text-[14px] font-bold text-[#1E293B] uppercase tracking-wider mb-4">Add Country</h3>
                    <form onSubmit={handleAddCountry} className="space-y-4">
                      <Input
                        label="Country Name"
                        required
                        value={newCountry.name}
                        onChange={(e) => setNewCountry({ ...newCountry, name: e.target.value })}
                      />
                      <Input
                        label="ISO 2 Code"
                        required
                        value={newCountry.code}
                        onChange={(e) => setNewCountry({ ...newCountry, code: e.target.value })}
                      />
                      <Input
                        label="Flag Emoji"
                        value={newCountry.flag}
                        onChange={(e) => setNewCountry({ ...newCountry, flag: e.target.value })}
                      />
                      <Input
                        label="Duty Rate (%)"
                        type="number"
                        value={newCountry.defaultDutyRate}
                        onChange={(e) => setNewCountry({ ...newCountry, defaultDutyRate: e.target.value })}
                      />
                      <div className="flex items-center gap-2 py-2">
                        <input
                          type="checkbox"
                          checked={newCountry.hasTradeAgreement}
                          onChange={(e) => setNewCountry({ ...newCountry, hasTradeAgreement: e.target.checked })}
                          className="rounded border-[#E5E7EB] text-[#145E36] focus:ring-0"
                        />
                        <label className="text-[13px] text-[#64748B]">Bilateral Trade Treaty</label>
                      </div>
                      <Button type="submit" className="w-full mt-4">
                        Add Country
                      </Button>
                    </form>
                  </div>
                ) : (
                  <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 h-fit text-[13px] text-amber-800 leading-relaxed">
                    <Shield className="h-5 w-5 mb-2 text-amber-700" />
                    <span className="font-bold block mb-1">Restricted Access</span>
                    You are logged in as a Sales Agent. Country parameters, bilateral agreements, and duty profiles are restricted to Administrators.
                  </div>
                )}
              </div>
            )}

            {activeTab === 'calculations' && (() => {
              const filteredCalcs = calcs.filter(c =>
                c.id.toLowerCase().includes(calcSearchQuery.toLowerCase()) ||
                c.productType.toLowerCase().includes(calcSearchQuery.toLowerCase()) ||
                c.countryCode.toLowerCase().includes(calcSearchQuery.toLowerCase())
              );
              return (
                <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                    <h3 className="text-[14px] font-bold text-[#1E293B] uppercase tracking-wider">Saved Landed Cost Calculations</h3>
                    <div className="w-full sm:w-72">
                      <input
                        type="text"
                        placeholder="Search by ID, Category or Origin..."
                        value={calcSearchQuery}
                        onChange={(e) => setCalcSearchQuery(e.target.value)}
                        className="w-full premium-input bg-white"
                      />
                    </div>
                  </div>
                  <div className="hidden md:block">
                    <table className="w-full text-left text-[13px] border-collapse">
                      <thead>
                        <tr className="border-b border-[#E5E7EB] text-[#64748B]">
                          <th className="pb-3 font-semibold">Calculation ID</th>
                          <th className="pb-3 font-semibold">Date</th>
                          <th className="pb-3 font-semibold">Category</th>
                          <th className="pb-3 font-semibold">Country</th>
                          <th className="pb-3 font-semibold">Value</th>
                          <th className="pb-3 font-semibold text-right">Landed Cost</th>
                          <th className="pb-3 font-semibold text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E5E7EB]/50">
                        {filteredCalcs.length === 0 ? (
                          <tr>
                            <td colSpan={7} className="text-center py-12 text-[#64748B]">No matching calculations found.</td>
                          </tr>
                        ) : (
                          filteredCalcs.map((c) => (
                            <tr key={c.id} className="hover:bg-[#F5F7F8]/40 transition">
                              <td className="py-3 font-mono font-semibold text-[#145E36]">{c.id.startsWith('CAL_') || c.id.startsWith('CALC-') ? c.id : c.id.substring(0, 8).toUpperCase()}</td>
                              <td className="py-3 text-[#1E293B]">{new Date(c.createdAt).toLocaleDateString('en-GB')}</td>
                              <td className="py-3 text-[#1E293B] font-medium">{c.productType}</td>
                              <td className="py-3 text-[#1E293B]">{c.countryCode}</td>
                              <td className="py-3 text-[#1E293B]">£{c.productValue?.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                              <td className="py-3 text-right text-[#145E36] font-bold font-mono">£{c.totalLandedCost?.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                              <td className="py-3 text-right flex justify-end gap-2">
                                <Button
                                  variant="secondary"
                                  onClick={() => {
                                    loadCalculation(c);
                                    useCalculatorStore.getState().setStep(6);
                                    router.push('/calculator');
                                  }}
                                  className="h-8 px-2.5 text-[11px] rounded-lg inline-flex items-center gap-1"
                                >
                                  <Edit className="h-3 w-3" />
                                  Re-Edit
                                </Button>
                                <Button
                                  variant="secondary"
                                  onClick={() => {
                                    loadCalculation(c);
                                    router.push('/dashboard');
                                    setTimeout(() => {
                                      window.print();
                                    }, 600);
                                  }}
                                  className="h-8 px-2.5 text-[11px] rounded-lg inline-flex items-center gap-1"
                                >
                                  <Printer className="h-3 w-3" />
                                  Re-Print / PDF
                                </Button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile Card List View */}
                  <div className="block md:hidden space-y-4">
                    {filteredCalcs.length === 0 ? (
                      <div className="text-center py-12 text-[#64748B] text-[13px]">No matching calculations found.</div>
                    ) : (
                      filteredCalcs.map((c) => (
                        <div key={c.id} className="p-4 rounded-xl border border-[#E5E7EB] bg-[#F5F7F8]/40 flex flex-col gap-3">
                          <div className="flex justify-between items-center">
                            <span className="font-mono font-bold text-[13px] text-[#145E36]">
                              {c.id.startsWith('CAL_') || c.id.startsWith('CALC-') ? c.id : c.id.substring(0, 8).toUpperCase()}
                            </span>
                            <span className="text-[11px] text-[#64748B]">
                              {new Date(c.createdAt).toLocaleDateString('en-GB')}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-y-2.5 text-[12px] border-t border-b border-[#E5E7EB]/50 py-3">
                            <div>
                              <span className="text-[#64748B] block text-[11px] uppercase tracking-wider mb-0.5">Category</span>
                              <span className="font-semibold text-[#1E293B]">{c.productType}</span>
                            </div>
                            <div>
                              <span className="text-[#64748B] block text-[11px] uppercase tracking-wider mb-0.5">Origin</span>
                              <span className="font-semibold text-[#1E293B]">{c.countryCode}</span>
                            </div>
                            <div>
                              <span className="text-[#64748B] block text-[11px] uppercase tracking-wider mb-0.5">Invoice Value</span>
                              <span className="font-semibold text-[#1E293B]">£{c.productValue?.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                            </div>
                            <div>
                              <span className="text-[#64748B] block text-[11px] uppercase tracking-wider mb-0.5">Landed Cost</span>
                              <span className="font-bold text-[#145E36] text-[13px]">£{c.totalLandedCost?.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                            </div>
                          </div>

                          <div className="flex gap-2 w-full pt-1">
                            <Button
                              variant="secondary"
                              onClick={() => {
                                loadCalculation(c);
                                useCalculatorStore.getState().setStep(6);
                                router.push('/calculator');
                              }}
                              className="flex-1 h-9 text-[12px] rounded-lg justify-center inline-flex items-center gap-1.5"
                            >
                              <Edit className="h-3.5 w-3.5" />
                              Re-Edit
                            </Button>
                            <Button
                              variant="secondary"
                              onClick={() => {
                                loadCalculation(c);
                                router.push('/dashboard');
                                setTimeout(() => {
                                  window.print();
                                }, 600);
                              }}
                              className="flex-1 h-9 text-[12px] rounded-lg justify-center inline-flex items-center gap-1.5"
                            >
                              <Printer className="h-3.5 w-3.5" />
                              Re-Print
                            </Button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })()}

            {activeTab === 'users' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-sm">
                  <h3 className="text-[14px] font-bold text-[#1E293B] uppercase tracking-wider mb-6">User Accounts</h3>
                  <div className="divide-y divide-[#E5E7EB]">
                    {usersList.map((u) => (
                      <div key={u.id} className="flex justify-between items-center py-3">
                        <div>
                          <span className="text-[14px] font-bold text-[#1E293B] block">{u.name || 'No Name'}</span>
                          <span className="text-[12px] text-[#64748B] block mt-0.5">{u.email}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                            u.role === 'admin' ? 'bg-[#145E36]/10 text-[#145E36]' : 'bg-[#3A7080]/10 text-[#3A7080]'
                          }`}>
                            {u.role}
                          </span>
                          {userRole === 'admin' && (
                            <button
                              onClick={() => handleDeleteUserAcc(u.id)}
                              disabled={u.id === currentUser?.id}
                              className="h-8 w-8 flex items-center justify-center rounded-lg text-[#DC2626] hover:bg-[#DC2626]/5 transition disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer"
                              title="Delete User Account"
                            >
                              <Trash className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {userRole === 'admin' ? (
                  <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-sm h-fit">
                    <h3 className="text-[14px] font-bold text-[#1E293B] uppercase tracking-wider mb-4">Create Account</h3>
                    <form onSubmit={handleAddUserAcc} className="space-y-4">
                      <Input
                        label="Full Name"
                        required
                        placeholder="John Doe"
                        value={newUserAcc.name}
                        onChange={(e) => setNewUserAcc({ ...newUserAcc, name: e.target.value })}
                      />
                      <Input
                        label="Email Address"
                        type="email"
                        required
                        placeholder="john@coldco.com"
                        value={newUserAcc.email}
                        onChange={(e) => setNewUserAcc({ ...newUserAcc, email: e.target.value })}
                      />
                      <Input
                        label="Password"
                        type="password"
                        required
                        placeholder="••••••••"
                        value={newUserAcc.password}
                        onChange={(e) => setNewUserAcc({ ...newUserAcc, password: e.target.value })}
                      />
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[13px] font-semibold text-[#1E293B]">Role Permission</label>
                        <select
                          value={newUserAcc.role}
                          onChange={(e) => setNewUserAcc({ ...newUserAcc, role: e.target.value })}
                          className="premium-input bg-white cursor-pointer"
                        >
                          <option value="sales">Sales Agent (Read-only Catalog)</option>
                          <option value="admin">Administrator (Full Access)</option>
                        </select>
                      </div>
                      <Button type="submit" className="w-full mt-4">
                        Create Account
                      </Button>
                    </form>
                  </div>
                ) : (
                          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 h-fit text-[13px] text-amber-800 leading-relaxed">
                    <Shield className="h-5 w-5 mb-2 text-amber-700" />
                    <span className="font-bold block mb-1">Restricted Access</span>
                    You are logged in as a Sales Agent. User account provisioning is restricted to Administrators.
                  </div>
                )}
              </div>
            )}

            {activeTab === 'categories' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Category List */}
                <div className="lg:col-span-2 bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-sm">
                  <h3 className="text-[14px] font-bold text-[#1E293B] uppercase tracking-wider mb-5">Product Categories</h3>

                  {/* Desktop table */}
                  <div className="hidden md:block">
                    <table className="w-full text-left text-[13px] border-collapse">
                      <thead>
                        <tr className="border-b border-[#E5E7EB] text-[#64748B]">
                          <th className="pb-3 font-semibold">Category Name</th>
                          <th className="pb-3 font-semibold">Code</th>
                          {userRole === 'admin' && <th className="pb-3 font-semibold text-right">Actions</th>}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E5E7EB]/50">
                        {categories.length === 0 ? (
                          <tr><td colSpan={3} className="text-center py-12 text-[#64748B]">No categories found. Add one below.</td></tr>
                        ) : categories.map((cat) => (
                          <tr key={cat.id} className="hover:bg-[#F5F7F8]/40 transition">
                            <td className="py-3 pr-4">
                              {editingCategoryId === cat.id ? (
                                <input
                                  autoFocus
                                  value={editCategoryData.name}
                                  onChange={(e) => setEditCategoryData(prev => ({ ...prev, name: e.target.value }))}
                                  className="premium-input w-full max-w-[200px] h-8 text-[12px]"
                                />
                              ) : (
                                <span className="font-semibold text-[#1E293B]">{cat.name}</span>
                              )}
                            </td>
                            <td className="py-3 pr-4">
                              {editingCategoryId === cat.id ? (
                                <input
                                  value={editCategoryData.code}
                                  onChange={(e) => setEditCategoryData(prev => ({ ...prev, code: e.target.value.toUpperCase() }))}
                                  className="premium-input w-full max-w-[120px] h-8 text-[12px] font-mono uppercase"
                                />
                              ) : (
                                <span className="font-mono text-[12px] text-[#64748B] bg-[#F5F7F8] px-2 py-0.5 rounded">{cat.code}</span>
                              )}
                            </td>
                            {userRole === 'admin' && (
                              <td className="py-3 text-right">
                                <div className="flex justify-end gap-1.5">
                                  {editingCategoryId === cat.id ? (
                                    <>
                                      <button type="button" onClick={() => handleUpdateCategory(cat.id)} className="h-8 px-3 text-[11px] font-semibold text-white bg-[#145E36] rounded-lg hover:bg-[#0E4226] transition cursor-pointer">Save</button>
                                      <button type="button" onClick={() => setEditingCategoryId(null)} className="h-8 px-3 text-[11px] font-semibold text-[#64748B] bg-[#F5F7F8] rounded-lg hover:bg-[#E2E8F0] transition cursor-pointer">Cancel</button>
                                    </>
                                  ) : (
                                    <>
                                      <button type="button" onClick={() => { setEditingCategoryId(cat.id); setEditCategoryData({ name: cat.name, code: cat.code }); }} className="h-8 w-8 flex items-center justify-center rounded-lg text-[#3A7080] hover:bg-[#3A7080]/5 transition cursor-pointer"><Edit className="h-3.5 w-3.5" /></button>
                                      <button type="button" onClick={() => handleDeleteCategory(cat.id)} className="h-8 w-8 flex items-center justify-center rounded-lg text-[#DC2626] hover:bg-[#DC2626]/5 transition cursor-pointer"><Trash className="h-3.5 w-3.5" /></button>
                                    </>
                                  )}
                                </div>
                              </td>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile cards */}
                  <div className="md:hidden space-y-3">
                    {categories.map((cat) => (
                      <div key={cat.id} className="border border-[#E5E7EB] rounded-xl p-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="text-[14px] font-bold text-[#1E293B]">{cat.name}</p>
                            <span className="font-mono text-[11px] text-[#64748B] bg-[#F5F7F8] px-2 py-0.5 rounded mt-1 inline-block">{cat.code}</span>
                          </div>
                          {userRole === 'admin' && (
                            <div className="flex gap-1.5">
                              <button type="button" onClick={() => { setEditingCategoryId(cat.id); setEditCategoryData({ name: cat.name, code: cat.code }); }} className="h-8 w-8 flex items-center justify-center rounded-lg text-[#3A7080] hover:bg-[#3A7080]/5 transition cursor-pointer"><Edit className="h-3.5 w-3.5" /></button>
                              <button type="button" onClick={() => handleDeleteCategory(cat.id)} className="h-8 w-8 flex items-center justify-center rounded-lg text-[#DC2626] hover:bg-[#DC2626]/5 transition cursor-pointer"><Trash className="h-3.5 w-3.5" /></button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Add Category Form */}
                {userRole === 'admin' && (
                  <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-sm h-fit">
                    <h3 className="text-[14px] font-bold text-[#1E293B] uppercase tracking-wider mb-4">Add Category</h3>
                    <form onSubmit={handleAddCategory} className="space-y-4">
                      <Input
                        label="Category Name"
                        required
                        placeholder="e.g. Cold Rooms"
                        value={newCategory.name}
                        onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                      />
                      <Input
                        label="Category Code"
                        required
                        placeholder="e.g. COLD_ROOMS"
                        value={newCategory.code}
                        onChange={(e) => setNewCategory({ ...newCategory, code: e.target.value.toUpperCase() })}
                      />
                      <Button type="submit" className="w-full">
                        <Plus className="h-4 w-4" />
                        Add Category
                      </Button>
                    </form>
                  </div>
                )}
              </div>
            )}

          </div>
        )}

      </main>
    </div>
  );
}
