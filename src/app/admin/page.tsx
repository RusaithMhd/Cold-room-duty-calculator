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
  Tag,
  TrendingUp,
  Download,
  AlertTriangle,
  CheckCircle,
  Clock,
  Eye
} from 'lucide-react';
import { useCalculatorStore } from '@/lib/store';
import { useRouter } from 'next/navigation';

export default function AdminPage() {
  const router = useRouter();
  const { loadCalculation, userRole, currentUser, isHydrated, addToast, showConfirm } = useCalculatorStore();

  useEffect(() => {
    if (!isHydrated) return;
    if (!currentUser) {
      router.push('/login');
    } else if (currentUser.role !== 'admin' && currentUser.role !== 'sales') {
      addToast('Admin Console access is restricted.', 'error');
      router.push('/calculator');
    }
  }, [isHydrated, currentUser, router, addToast]);

  const [activeTab, setActiveTab] = useState<'analytics' | 'logs' | 'queue' | 'products' | 'countries' | 'calculations' | 'users' | 'categories'>('analytics');
  const [logs, setLogs] = useState<any[]>([]);
  const [queueJobs, setQueueJobs] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [countries, setCountries] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [calcs, setCalcs] = useState<any[]>([]);
  
  // Modals & UI states
  const [selectedCalcRef, setSelectedCalcRef] = useState<string | null>(null);
  const [calcSearchQuery, setCalcSearchQuery] = useState('');
  const [calcFilterCountry, setCalcFilterCountry] = useState('');
  const [calcFilterStatus, setCalcFilterStatus] = useState('');

  // Editing states
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [editCategoryData, setEditCategoryData] = useState({ name: '', code: '' });
  const [newCategory, setNewCategory] = useState({ name: '', code: '' });
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [editProductData, setEditProductData] = useState({ name: '', sku: '', category: 'Panels', price: '', hsCode: '8418.69.00' });
  const [editingCountryId, setEditingCountryId] = useState<string | null>(null);
  const [editCountryData, setEditCountryData] = useState({ name: '', code: '', flag: '', hasTradeAgreement: false, defaultDutyRate: '', defaultVatRate: '20' });
  const [usersList, setUsersList] = useState<any[]>([]);
  const [newUserAcc, setNewUserAcc] = useState({ name: '', email: '', password: '', role: 'sales' });
  
  // Forms
  const [newProduct, setNewProduct] = useState({ name: '', sku: '', category: 'Panels', price: '', hsCode: '8418.69.00' });
  const [newCountry, setNewCountry] = useState({ name: '', code: '', flag: '', hasTradeAgreement: false, defaultDutyRate: '', defaultVatRate: '20' });

  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [processingQueue, setProcessingQueue] = useState(false);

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

      // Load background queue jobs
      try {
        const queueRes = await fetch('/api/odoo/sync'); // or simple database fetch endpoint
        // fall back to mock queue read if not fully configured
        if (queueRes.ok) {
          const queueData = await queueRes.json();
          setQueueJobs(queueData.queueJobs || []);
        } else {
          // fallback to reading dev db schema list if available
          setQueueJobs([]);
        }
      } catch (e) {
        setQueueJobs([]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    Promise.resolve().then(() => loadData());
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

  const handleTriggerQueueSync = async () => {
    setProcessingQueue(true);
    try {
      const res = await fetch('/api/odoo/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await res.json();
      if (data.success) {
        addToast(`Queue sync processing completed: processed ${data.processedCount || 0} jobs.`, 'success');
        await loadData();
      } else {
        addToast('Queue processing failed: ' + (data.error || 'Unknown error'), 'error');
      }
    } catch (err) {
      console.error(err);
      addToast('Error communicating with sync engine', 'error');
    } finally {
      setProcessingQueue(false);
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
        setNewProduct({ name: '', sku: '', category: categories.length > 0 ? categories[0].name : 'Panels', price: '', hsCode: '8418.69.00' });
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
    const ok = await showConfirm('Are you sure you want to delete this product?');
    if (!ok) return;
    try {
      const res = await fetch(`/api/products?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        addToast('Product removed.', 'info');
        await loadData();
      } else {
        addToast('Failed to delete product.', 'error');
      }
    } catch (err) {
      console.error(err);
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
        addToast('Failed to update product.', 'error');
      }
    } catch (err) {
      console.error(err);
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
    }
  };

  const handleDeleteCountry = async (id: string) => {
    const ok = await showConfirm('Are you sure you want to delete this country?');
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
        addToast('Failed to update country.', 'error');
      }
    } catch (err) {
      console.error(err);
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
        addToast(data.error || 'Failed to create user.', 'error');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteUserAcc = async (id: string) => {
    if (id === currentUser?.id) {
      addToast('Cannot delete your own account.', 'error');
      return;
    }
    const ok = await showConfirm('Delete this account permanently?');
    if (!ok) return;
    try {
      const res = await fetch(`/api/users?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        addToast('User account deleted.', 'info');
        await loadData();
      } else {
        addToast('Failed to delete user.', 'error');
      }
    } catch (err) {
      console.error(err);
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
    }
  };

  const handleDeleteCategory = async (id: string) => {
    const ok = await showConfirm('Delete this category?');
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
    }
  };

  // CSV Export utility
  const exportCalculationsToCSV = () => {
    if (calcs.length === 0) return;
    const headers = [
      'Reference ID', 'Version', 'Date', 'Product Type', 'Country Of Origin', 
      'Incoterms', 'Shipping Mode', 'Product Value (GBP)', 'Import Duty (GBP)', 
      'Import VAT (GBP)', 'Shipping Freight (GBP)', 'Total Landed Cost (GBP)', 
      'Status', 'Customer Name', 'Customer Email', 'Customer Phone', 
      'Odoo Lead ID', 'Odoo Quotation ID'
    ];

    const rows = calcs.map(c => [
      c.reference || c.id,
      c.version || 1,
      new Date(c.createdAt).toLocaleDateString(),
      c.productType,
      c.countryCode,
      c.incoterm,
      c.shippingMode,
      c.productValue || 0,
      c.dutyCost || 0,
      c.vatCost || 0,
      c.freightCost || 0,
      c.totalLandedCost || 0,
      c.status,
      c.customerName || '',
      c.customerEmail || '',
      c.customerPhone || '',
      c.odooLeadId || '',
      c.odooQuotationId || ''
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' 
      + [headers.join(','), ...rows.map(e => e.map(val => `"${String(val).replace(/"/g, '""')}"`).join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `coldco_landed_costs_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addToast('Landed cost database successfully exported to CSV!', 'success');
  };

  // Compute stats for the Analytics tab
  const getAnalyticsStats = () => {
    const totalCount = calcs.length;
    const today = new Date().toDateString();
    const todayCalcs = calcs.filter(c => new Date(c.createdAt).toDateString() === today).length;
    const pendingSyncs = queueJobs.filter(j => j.status === 'pending' || j.status === 'processing').length;
    
    // Synced rate
    const quoteRequestedCount = calcs.filter(c => c.status === 'quote_requested' || c.status === 'quotation_created' || c.status === 'sales_order').length;
    const conversionRate = totalCount > 0 ? (quoteRequestedCount / totalCount) * 100 : 0;

    // Averages
    let sumLanded = 0;
    let sumDuty = 0;
    let sumVat = 0;
    calcs.forEach(c => {
      sumLanded += c.totalLandedCost || 0;
      sumDuty += c.dutyCost || 0;
      sumVat += c.vatCost || 0;
    });

    const avgLanded = totalCount > 0 ? sumLanded / totalCount : 0;
    const avgDuty = totalCount > 0 ? sumDuty / totalCount : 0;
    const avgVat = totalCount > 0 ? sumVat / totalCount : 0;

    // Top Countries mapping
    const countryCounts: Record<string, number> = {};
    calcs.forEach(c => {
      countryCounts[c.countryCode] = (countryCounts[c.countryCode] || 0) + 1;
    });
    const topCountries = Object.entries(countryCounts)
      .map(([code, count]) => ({ code, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    // Top Products mapping
    const productCounts: Record<string, number> = {};
    calcs.forEach(c => {
      productCounts[c.productType] = (productCounts[c.productType] || 0) + 1;
    });
    const topProducts = Object.entries(productCounts)
      .map(([type, count]) => ({ type, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return {
      totalCount,
      todayCalcs,
      pendingSyncs,
      conversionRate,
      avgLanded,
      avgDuty,
      avgVat,
      topCountries,
      topProducts,
      countryCounts
    };
  };

  const stats = getAnalyticsStats();

  if (!isHydrated || !currentUser) {
    return (
      <div className="min-h-screen bg-[#F9FAFB] flex flex-col items-center justify-center p-6">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#145E36]"></div>
        <p className="text-[13px] text-[#64748B] mt-4 font-medium">
          {!isHydrated ? 'Loading session...' : 'Redirecting...'}
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-[#FAFAFA] pb-24 md:pb-8">
      <Navbar />

      <main className="flex-1 container mx-auto max-w-[1024px] px-4 sm:px-6 pt-6 sm:pt-10">
        {/* Admin Header */}
        <div className="bg-white/80 backdrop-blur-xl border border-slate-200/80 rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-sm mb-6 sm:mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#145E36]/10 text-[#145E36] border border-[#145E36]/20 shrink-0">
              <Shield className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">Enterprise Admin Console</h1>
                <span className="text-[10px] uppercase font-bold text-[#145E36] bg-[#145E36]/10 border border-[#145E36]/20 px-2 py-0.5 rounded-md">Live</span>
              </div>
              <p className="text-[12.5px] text-slate-500 mt-0.5">Odoo SaaS v19 standard sync engine, caching controls & data pipeline</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto">
            {activeTab === 'calculations' && (
              <Button onClick={exportCalculationsToCSV} variant="secondary" className="h-11 px-4 text-xs sm:text-[13px] font-semibold w-full sm:w-auto whitespace-nowrap justify-center">
                <Download className="h-4 w-4" />
                Export CSV
              </Button>
            )}
            <Button
              onClick={handleSyncOdoo}
              disabled={syncing}
              className="h-11 px-5 text-xs sm:text-[13.5px] font-semibold bg-gradient-to-r from-[#145E36] to-[#0E4226] hover:from-[#114F2E] hover:to-[#0A331D] text-white shadow-md shadow-[#145E36]/20 rounded-xl w-full sm:w-auto justify-center whitespace-nowrap"
            >
              <RefreshCw className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} />
              {syncing ? 'Syncing...' : 'Sync Odoo Catalog'}
            </Button>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="bg-slate-200/50 p-1.5 rounded-2xl border border-slate-200/80 mb-6 flex items-center gap-1.5 overflow-x-auto scrollbar-none max-w-full">
          {[
            { id: 'analytics', name: 'Analytics', icon: Activity },
            { id: 'calculations', name: 'Saved Estimates', icon: Calculator },
            { id: 'queue', name: 'Sync Queue', icon: RefreshCw },
            { id: 'logs', name: 'Sync Logs', icon: History },
            { id: 'products', name: 'Products', icon: Package },
            { id: 'categories', name: 'Categories', icon: Tag },
            { id: 'countries', name: 'Countries', icon: Globe },
            { id: 'users', name: 'Users', icon: User },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id as any);
                  setSelectedCalcRef(null);
                }}
                className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs sm:text-[13px] font-semibold transition shrink-0 cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-white text-[#145E36] shadow-sm border border-slate-200/60'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 border border-transparent'
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-[#145E36]' : 'text-slate-400'}`} />
                <span>{tab.name}</span>
              </button>
            );
          })}
        </div>

        {/* Loading state wrapper */}
        {loading ? (
          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-12 text-center text-[#64748B]">
            <RefreshCw className="h-8 w-8 animate-spin mx-auto text-[#145E36] mb-4" />
            Loading admin configurations...
          </div>
        ) : (
          <div className="space-y-6">

            {/* Analytics Tab */}
            {activeTab === 'analytics' && (
              <div className="space-y-6">
                {/* Visual Stats Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  <Card className="p-5 flex flex-col justify-between">
                    <div>
                      <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">Total Calculations</span>
                      <h4 className="text-3xl font-bold text-[#1E293B] mt-2">{stats.totalCount}</h4>
                    </div>
                    <span className="text-[11px] text-[#64748B] mt-2 block font-medium">Accumulated customer runs</span>
                  </Card>

                  <Card className="p-5 flex flex-col justify-between">
                    <div>
                      <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">Today&apos;s Calculations</span>
                      <h4 className="text-3xl font-bold text-[#145E36] mt-2">{stats.todayCalcs}</h4>
                    </div>
                    <span className="text-[11px] text-[#64748B] mt-2 block font-medium">Runs in last 24h</span>
                  </Card>

                  <Card className="p-5 flex flex-col justify-between">
                    <div>
                      <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">Quote Conversion Rate</span>
                      <h4 className="text-3xl font-bold text-[#3A7080] mt-2">{stats.conversionRate.toFixed(1)}%</h4>
                    </div>
                    <span className="text-[11px] text-[#64748B] mt-2 block font-medium">Calculations translated to leads</span>
                  </Card>

                  <Card className="p-5 flex flex-col justify-between">
                    <div>
                      <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">Pending Sync Queue</span>
                      <h4 className="text-3xl font-bold text-[#F59E0B] mt-2">{stats.pendingSyncs}</h4>
                    </div>
                    <span className="text-[11px] text-[#64748B] mt-2 block font-medium">Offline queued transactions</span>
                  </Card>
                </div>

                {/* Average Landed Cost Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5 shadow-sm text-center">
                    <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider block">Average Landed Cost</span>
                    <h5 className="text-[24px] font-bold text-[#1E293B] mt-2">£{stats.avgLanded.toLocaleString(undefined, { maximumFractionDigits: 0 })}</h5>
                  </div>
                  <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5 shadow-sm text-center">
                    <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider block">Average Customs Duty</span>
                    <h5 className="text-[24px] font-bold text-[#F59E0B] mt-2">£{stats.avgDuty.toLocaleString(undefined, { maximumFractionDigits: 0 })}</h5>
                  </div>
                  <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5 shadow-sm text-center">
                    <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider block">Average Import VAT</span>
                    <h5 className="text-[24px] font-bold text-[#16A34A] mt-2">£{stats.avgVat.toLocaleString(undefined, { maximumFractionDigits: 0 })}</h5>
                  </div>
                </div>

                {/* Popular charts columns */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-sm">
                    <h4 className="text-[13px] font-bold text-[#1E293B] uppercase tracking-wider mb-4">Most Selected Countries</h4>
                    <div className="space-y-4">
                      {stats.topCountries.length === 0 ? (
                        <p className="text-slate-400 text-xs text-center py-6">No country calculations run yet.</p>
                      ) : (
                        stats.topCountries.map((c, i) => {
                          const flag = countries.find(count => count.code === c.code)?.flag || '🏳️';
                          const name = countries.find(count => count.code === c.code)?.name || c.code;
                          const percent = (c.count / stats.totalCount) * 100;
                          return (
                            <div key={c.code} className="space-y-1">
                              <div className="flex justify-between items-center text-xs">
                                <span className="font-semibold text-slate-700">{flag} {name}</span>
                                <span className="font-bold text-slate-900">{c.count} runs ({percent.toFixed(0)}%)</span>
                              </div>
                              <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                                <div className="h-full bg-[#145E36]" style={{ width: `${percent}%` }} />
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>

                  <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-sm">
                    <h4 className="text-[13px] font-bold text-[#1E293B] uppercase tracking-wider mb-4">Most Popular Products</h4>
                    <div className="space-y-4">
                      {stats.topProducts.length === 0 ? (
                        <p className="text-slate-400 text-xs text-center py-6">No product calculations run yet.</p>
                      ) : (
                        stats.topProducts.map((p, i) => {
                          const percent = (p.count / stats.totalCount) * 100;
                          return (
                            <div key={p.type} className="space-y-1">
                              <div className="flex justify-between items-center text-xs">
                                <span className="font-semibold text-slate-700">{p.type}</span>
                                <span className="font-bold text-slate-900">{p.count} runs ({percent.toFixed(0)}%)</span>
                              </div>
                              <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                                <div className="h-full bg-[#3A7080]" style={{ width: `${percent}%` }} />
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                </div>

                {/* Country Heat Maps description list */}
                <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-sm">
                  <h4 className="text-[13px] font-bold text-[#1E293B] uppercase tracking-wider mb-3">Country Heat Maps & Tariff Treaty Coverage</h4>
                  <p className="text-xs text-[#64748B] mb-4">Tariff analysis maps importing frequency matching bilateral trade agreement preferences.</p>
                  <div className="overflow-x-auto -mx-6 px-6 sm:mx-0 sm:px-0">
                    <table className="w-full text-left text-xs border-collapse min-w-[500px]">
                      <thead>
                        <tr className="border-b border-slate-100 text-slate-400">
                          <th className="pb-2">Country</th>
                          <th className="pb-2">Runs</th>
                          <th className="pb-2">Bilateral Treaty</th>
                          <th className="pb-2 text-right">Landed Cost Volume</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100/50">
                        {countries.map(c => {
                          const count = (stats.countryCounts && stats.countryCounts[c.code]) || 0;
                          const sumCost = calcs
                            .filter(calc => calc.countryCode === c.code)
                            .reduce((acc, curr) => acc + (curr.totalLandedCost || 0), 0);
                          if (count === 0) return null;
                          return (
                            <tr key={c.id}>
                              <td className="py-2.5 font-semibold text-slate-700">{c.flag} {c.name}</td>
                              <td className="py-2.5 text-slate-500">{count}</td>
                              <td className="py-2.5">
                                <span className={`px-2 py-0.5 rounded-full text-[9px] font-semibold ${
                                  c.hasTradeAgreement ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-500'
                                }`}>
                                  {c.hasTradeAgreement ? 'Yes (Lower Tariff)' : 'No'}
                                </span>
                              </td>
                              <td className="py-2.5 text-right font-mono font-bold text-slate-900">£{sumCost.toLocaleString(undefined, { maximumFractionDigits: 0 })}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* Calculations Tab */}
            {activeTab === 'calculations' && (() => {
              const filteredCalcs = calcs.filter(c => {
                const reference = c.reference || c.id || '';
                const productType = c.productType || '';
                const customerName = c.customerName || '';
                const customerEmail = c.customerEmail || '';

                const matchesSearch = 
                  reference.toLowerCase().includes(calcSearchQuery.toLowerCase()) ||
                  productType.toLowerCase().includes(calcSearchQuery.toLowerCase()) ||
                  customerName.toLowerCase().includes(calcSearchQuery.toLowerCase()) ||
                  customerEmail.toLowerCase().includes(calcSearchQuery.toLowerCase());

                const countryCode = c.countryCode || '';
                const status = c.status || 'draft';

                const matchesCountry = calcFilterCountry ? countryCode === calcFilterCountry : true;
                const matchesStatus = calcFilterStatus ? status === calcFilterStatus : true;
                return matchesSearch && matchesCountry && matchesStatus;
              });

              // Group by reference to allow listing versions
              const uniqueReferences = Array.from(new Set(filteredCalcs.map(c => c.reference || c.id)));

              return (
                <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-sm">
                  {/* Filters Bar */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                    <h3 className="text-xs sm:text-[14px] font-bold text-slate-900 uppercase tracking-wider">Landed Cost Calculations Database</h3>
                    <div className="grid grid-cols-1 sm:flex sm:flex-wrap gap-2.5 w-full sm:w-auto">
                      <input
                        type="text"
                        placeholder="Search reference, name..."
                        value={calcSearchQuery}
                        onChange={(e) => setCalcSearchQuery(e.target.value)}
                        className="w-full sm:w-48 h-10 px-3 text-xs bg-white font-medium border border-slate-200 rounded-xl shadow-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#145E36] focus:ring-1 focus:ring-[#145E36]"
                      />
                      <select
                        value={calcFilterCountry}
                        onChange={(e) => setCalcFilterCountry(e.target.value)}
                        className="w-full sm:w-36 h-10 px-3 text-xs bg-white font-medium border border-slate-200 rounded-xl shadow-xs text-slate-800 focus:outline-none focus:border-[#145E36] focus:ring-1 focus:ring-[#145E36] cursor-pointer"
                      >
                        <option value="">All Countries</option>
                        {countries.map(c => <option key={c.id} value={c.code}>{c.name}</option>)}
                      </select>
                      <select
                        value={calcFilterStatus}
                        onChange={(e) => setCalcFilterStatus(e.target.value)}
                        className="w-full sm:w-36 h-10 px-3 text-xs bg-white font-medium border border-slate-200 rounded-xl shadow-xs text-slate-800 focus:outline-none focus:border-[#145E36] focus:ring-1 focus:ring-[#145E36] cursor-pointer"
                      >
                        <option value="">All Statuses</option>
                        <option value="draft">Draft</option>
                        <option value="calculated">Calculated</option>
                        <option value="quote_requested">Quote Requested</option>
                        <option value="quotation_created">Quotation Drafted</option>
                      </select>
                    </div>
                  </div>

                  {/* Calculations Table - Desktop View */}
                  <div className="hidden lg:block overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse min-w-[800px]">
                      <thead>
                        <tr className="border-b border-[#E5E7EB] text-[#64748B]">
                          <th className="pb-3 font-semibold">Reference</th>
                          <th className="pb-3 font-semibold">Latest Version</th>
                          <th className="pb-3 font-semibold">Category</th>
                          <th className="pb-3 font-semibold">Client</th>
                          <th className="pb-3 font-semibold">VAT / Duty</th>
                          <th className="pb-3 font-semibold text-right">Landed Cost</th>
                          <th className="pb-3 font-semibold text-right">Sync Status</th>
                          <th className="pb-3 font-semibold text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E5E7EB]/50">
                        {uniqueReferences.length === 0 ? (
                          <tr>
                            <td colSpan={8} className="text-center py-12 text-[#64748B]">No calculation records match the criteria.</td>
                          </tr>
                        ) : (
                          uniqueReferences.map((ref) => {
                            const refCalcs = filteredCalcs.filter(c => c.reference === ref);
                            if (refCalcs.length === 0) return null;
                            const sortedRefCalcs = [...refCalcs].sort((a, b) => b.version - a.version);
                            const latest = sortedRefCalcs[0];
                            const totalVersions = sortedRefCalcs.length;

                            return (
                              <tr key={latest.id} className="hover:bg-[#F5F7F8]/40 transition">
                                <td className="py-3 font-mono font-bold text-[#145E36]">{latest.reference}</td>
                                <td className="py-3 text-slate-700">v{latest.version} ({totalVersions} edits)</td>
                                <td className="py-3 text-[#1E293B] font-medium">{latest.productType}</td>
                                <td className="py-3">
                                  {latest.customerName ? (
                                    <div>
                                      <span className="font-semibold block text-slate-900">{latest.customerName}</span>
                                      <span className="text-[10px] text-slate-400 block">{latest.customerEmail}</span>
                                    </div>
                                  ) : (
                                    <span className="text-slate-400 italic">Anonymous guest</span>
                                  )}
                                </td>
                                <td className="py-3 text-slate-700">£{latest.dutyCost?.toFixed(0)} / £{latest.vatCost?.toFixed(0)}</td>
                                <td className="py-3 text-right text-[#145E36] font-bold font-mono">£{latest.totalLandedCost?.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                                <td className="py-3 text-right">
                                  <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                                    latest.status === 'quotation_created'
                                      ? 'bg-emerald-50 text-emerald-600'
                                      : latest.status === 'quote_requested'
                                        ? 'bg-blue-50 text-blue-600'
                                        : 'bg-slate-50 text-slate-500'
                                  }`}>
                                    {latest.status.replace('_', ' ')}
                                  </span>
                                </td>
                                <td className="py-3 text-right flex justify-end gap-1.5">
                                  <button
                                    onClick={() => setSelectedCalcRef(selectedCalcRef === latest.reference ? null : latest.reference)}
                                    className="h-8 px-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 flex items-center gap-1 cursor-pointer"
                                    title="Compare Versions"
                                  >
                                    <Eye className="h-3.5 w-3.5" />
                                    Versions
                                  </button>
                                  <Button
                                    variant="secondary"
                                    onClick={() => {
                                      loadCalculation(latest);
                                      router.push('/dashboard');
                                    }}
                                    className="h-8 px-2 text-[11px] rounded-lg cursor-pointer"
                                  >
                                    Dashboard
                                  </Button>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Calculations - Mobile Responsive Cards */}
                  <div className="block lg:hidden space-y-4">
                    {uniqueReferences.length === 0 ? (
                      <p className="text-center py-8 text-slate-500 text-xs bg-slate-50 rounded-2xl border border-slate-100">No calculation records match the criteria.</p>
                    ) : (
                      uniqueReferences.map((ref) => {
                        const refCalcs = filteredCalcs.filter(c => c.reference === ref);
                        if (refCalcs.length === 0) return null;
                        const sortedRefCalcs = [...refCalcs].sort((a, b) => b.version - a.version);
                        const latest = sortedRefCalcs[0];
                        const totalVersions = sortedRefCalcs.length;

                        return (
                          <div key={latest.id} className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs space-y-3">
                            <div className="flex justify-between items-start gap-2">
                              <div>
                                <span className="text-xs font-mono font-bold text-[#145E36] block">{latest.reference || latest.id}</span>
                                <span className="text-[10px] text-slate-500">v{latest.version} • {totalVersions} edits</span>
                              </div>
                              <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase shrink-0 ${
                                latest.status === 'quotation_created'
                                  ? 'bg-emerald-50 text-emerald-600 border border-emerald-200/60'
                                  : latest.status === 'quote_requested'
                                    ? 'bg-blue-50 text-blue-600 border border-blue-200/60'
                                    : 'bg-slate-50 text-slate-500 border border-slate-200/60'
                              }`}>
                                {latest.status.replace('_', ' ')}
                              </span>
                            </div>
                            <div className="grid grid-cols-2 gap-2 text-[11px] border-t border-b border-slate-100 py-2.5">
                              <div>
                                <span className="text-slate-400 block font-medium">Category</span>
                                <span className="font-semibold text-slate-800">{latest.productType}</span>
                              </div>
                              <div>
                                <span className="text-slate-400 block font-medium">VAT / Duty</span>
                                <span className="font-semibold text-slate-800">£{latest.dutyCost?.toFixed(0)} / £{latest.vatCost?.toFixed(0)}</span>
                              </div>
                              <div className="col-span-2">
                                <span className="text-slate-400 block font-medium">Client</span>
                                {latest.customerName ? (
                                  <span className="font-semibold text-slate-800">{latest.customerName} ({latest.customerEmail})</span>
                                ) : (
                                  <span className="text-slate-400 italic">Anonymous guest</span>
                                )}
                              </div>
                            </div>
                            <div className="flex flex-col gap-2.5 pt-1">
                              <div className="flex items-center justify-between bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                                <span className="text-[11px] text-slate-500 font-semibold">Landed Cost</span>
                                <span className="font-bold text-[#145E36] font-mono text-base">£{latest.totalLandedCost?.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                <button
                                  onClick={() => setSelectedCalcRef(selectedCalcRef === latest.reference ? null : latest.reference)}
                                  className="h-9 px-3 rounded-xl text-slate-700 bg-white border border-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-slate-50 transition cursor-pointer shadow-2xs"
                                >
                                  <Eye className="h-3.5 w-3.5 text-slate-500" />
                                  History
                                </button>
                                <Button
                                  variant="secondary"
                                  onClick={() => {
                                    loadCalculation(latest);
                                    router.push('/dashboard');
                                  }}
                                  className="h-9 px-3 text-xs font-semibold rounded-xl justify-center cursor-pointer shadow-2xs"
                                >
                                  View
                                </Button>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Versions Comparison Drawer/Modal if calculation selected */}
                  {selectedCalcRef && (() => {
                    const refCalcs = calcs.filter(c => c.reference === selectedCalcRef).sort((a, b) => b.version - a.version);
                    return (
                      <div className="mt-8 border-t border-slate-200 pt-6">
                        <div className="flex justify-between items-center mb-4">
                          <h4 className="text-xs font-bold text-[#1E293B] uppercase tracking-wider">Version History: {selectedCalcRef}</h4>
                          <button onClick={() => setSelectedCalcRef(null)} className="text-xs text-[#DC2626] font-semibold cursor-pointer">Close History</button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                          {refCalcs.map((c) => (
                            <div key={c.id} className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 flex flex-col justify-between">
                              <div>
                                <div className="flex justify-between items-center mb-2">
                                  <span className="text-xs font-bold text-slate-900">Version {c.version}</span>
                                  <span className="text-[10px] text-slate-400">{new Date(c.createdAt).toLocaleDateString()}</span>
                                </div>
                                <div className="space-y-1.5 text-xs text-slate-600 mb-4 border-t border-slate-100 pt-2">
                                  <div className="flex justify-between"><span>Country:</span><span className="font-semibold text-slate-900">{c.countryCode}</span></div>
                                  <div className="flex justify-between"><span>Incoterm:</span><span className="font-semibold text-slate-900">{c.incoterm}</span></div>
                                  <div className="flex justify-between"><span>Valuation:</span><span className="font-semibold text-slate-900">£{c.productValue?.toLocaleString()}</span></div>
                                  <div className="flex justify-between"><span>Freight:</span><span className="font-semibold text-slate-900">£{c.freightCost?.toLocaleString()}</span></div>
                                  <div className="flex justify-between"><span>Import Duty:</span><span className="font-semibold text-slate-900">£{c.dutyCost?.toLocaleString()}</span></div>
                                  <div className="flex justify-between"><span>Import VAT:</span><span className="font-semibold text-slate-900">£{c.vatCost?.toLocaleString()}</span></div>
                                </div>
                              </div>
                              <div className="border-t border-slate-100 pt-3 flex justify-between items-center">
                                <span className="font-bold text-[#145E36] font-mono text-sm">£{c.totalLandedCost?.toLocaleString()}</span>
                                <Button
                                  variant="secondary"
                                  onClick={() => {
                                    loadCalculation(c);
                                    router.push('/dashboard');
                                  }}
                                  className="h-7 px-2 text-[10px] cursor-pointer"
                                >
                                  View
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })()}

                </div>
              );
            })()}

            {/* Sync Queue Tab */}
            {activeTab === 'queue' && (
              <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-sm">
                <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
                  <div>
                    <h3 className="text-[14px] font-bold text-[#1E293B] uppercase tracking-wider">Background Sync Queue</h3>
                    <p className="text-xs text-[#64748B] mt-1">Shows jobs queued for background transmission when Odoo is offline or connection is lost.</p>
                  </div>
                  <Button 
                    onClick={handleTriggerQueueSync}
                    disabled={processingQueue}
                    className="h-9 text-xs"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${processingQueue ? 'animate-spin' : ''}`} />
                    Process Queue Now
                  </Button>
                       {/* Sync Queue - Desktop View */}
                <div className="hidden lg:block overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse min-w-[700px]">
                    <thead>
                      <tr className="border-b border-[#E5E7EB] text-[#64748B]">
                        <th className="pb-3 font-semibold">Job ID</th>
                        <th className="pb-3 font-semibold">Created Date</th>
                        <th className="pb-3 font-semibold">Type</th>
                        <th className="pb-3 font-semibold">Status</th>
                        <th className="pb-3 font-semibold">Retries</th>
                        <th className="pb-3 font-semibold">Error Message</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E7EB]/50">
                      {queueJobs.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="text-center py-12 text-[#64748B]">No sync jobs currently queued. All items fully synced.</td>
                        </tr>
                      ) : (
                        queueJobs.map((job) => {
                          let payloadObj: any = {};
                          try {
                            payloadObj = JSON.parse(job.payload);
                          } catch (e) {}

                          return (
                            <tr key={job.id} className="hover:bg-[#F5F7F8]/40 transition">
                              <td className="py-3 font-mono font-bold text-slate-800">{job.id.substring(0, 8).toUpperCase()}</td>
                              <td className="py-3 text-slate-500">{new Date(job.createdAt).toLocaleString()}</td>
                              <td className="py-3 font-medium text-slate-700">{job.type} ({payloadObj.email || 'N/A'})</td>
                              <td className="py-3">
                                <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase inline-flex items-center gap-1 ${
                                  job.status === 'completed'
                                    ? 'bg-emerald-50 text-emerald-600'
                                    : job.status === 'failed'
                                      ? 'bg-rose-50 text-rose-600'
                                      : job.status === 'processing'
                                        ? 'bg-amber-50 text-amber-600'
                                        : 'bg-slate-50 text-slate-500'
                                }`}>
                                  {job.status === 'completed' && <CheckCircle className="h-2.5 w-2.5" />}
                                  {job.status === 'failed' && <AlertTriangle className="h-2.5 w-2.5" />}
                                  {job.status === 'processing' && <Clock className="h-2.5 w-2.5 animate-spin" />}
                                  {job.status}
                                </span>
                              </td>
                              <td className="py-3 text-slate-700">{job.retries} / 5</td>
                              <td className="py-3 text-rose-500 max-w-[200px] truncate" title={job.errorDetails || ''}>
                                {job.errorDetails || <span className="text-slate-400 italic">None</span>}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Sync Queue - Mobile View */}
                <div className="block lg:hidden space-y-4">
                  {queueJobs.length === 0 ? (
                    <p className="text-center py-8 text-[#64748B] text-xs bg-[#F5F7F8]/40 rounded-xl">No sync jobs currently queued. All items fully synced.</p>
                  ) : (
                    queueJobs.map((job) => {
                      let payloadObj: any = {};
                      try {
                        payloadObj = JSON.parse(job.payload);
                      } catch (e) {}

                      return (
                        <div key={job.id} className="bg-white border border-[#E5E7EB] rounded-xl p-4 shadow-sm space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="text-xs font-mono font-bold text-slate-800">{job.id.substring(0, 8).toUpperCase()}</span>
                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase inline-flex items-center gap-1 ${
                              job.status === 'completed'
                                ? 'bg-emerald-50 text-emerald-600'
                                : job.status === 'failed'
                                  ? 'bg-rose-50 text-rose-600'
                                  : job.status === 'processing'
                                    ? 'bg-amber-50 text-amber-600'
                                    : 'bg-slate-50 text-slate-500'
                            }`}>
                              {job.status === 'completed' && <CheckCircle className="h-2.5 w-2.5" />}
                              {job.status === 'failed' && <AlertTriangle className="h-2.5 w-2.5" />}
                              {job.status === 'processing' && <Clock className="h-2.5 w-2.5 animate-spin" />}
                              {job.status}
                            </span>
                          </div>
                          <div className="text-[11px] space-y-1 text-slate-600">
                            <div><span className="text-slate-400">Created: </span>{new Date(job.createdAt).toLocaleString()}</div>
                            <div><span className="text-slate-400">Type: </span>{job.type} ({payloadObj.email || 'N/A'})</div>
                            <div><span className="text-slate-400">Retries: </span>{job.retries} / 5</div>
                          </div>
                          {job.errorDetails && (
                            <div className="text-[10px] text-rose-500 bg-rose-50/50 p-2 rounded border border-rose-100 break-words">
                              <span className="font-semibold block mb-0.5">Error Message:</span>
                              {job.errorDetails}
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>           </div>
              </div>
            )}

            {/* Logs Tab */}
            {activeTab === 'logs' && (
              <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-sm">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-[14px] font-bold text-[#1E293B] uppercase tracking-wider">Sync Log History</h3>
                  <button onClick={handleClearLogs} className="text-[13px] text-[#64748B] hover:text-[#DC2626] font-semibold cursor-pointer">
                    Clear logs
                  </button>
                </div>

                <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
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
                                  className="premium-input bg-white cursor-pointer"
                                >
                                  {categories.length > 0
                                    ? categories.map((cat: any) => (
                                        <option key={cat.id} value={cat.name}>{cat.name}</option>
                                      ))
                                    : (
                                      <>
                                        <option value="Panels">Panels</option>
                                        <option value="Doors">Doors</option>
                                        <option value="Condensing Units">Condensing Units</option>
                                        <option value="Evaporators">Evaporators</option>
                                        <option value="Controllers">Controllers</option>
                                        <option value="Accessories">Accessories</option>
                                      </>
                                    )
                                  }
                                </select>
                              </div>
                            </div>
                            <div className="flex gap-2 justify-end">
                              <Button variant="secondary" onClick={() => setEditingProductId(null)} className="h-8 px-3 text-[12px] cursor-pointer">Cancel</Button>
                              <Button onClick={() => handleUpdateProduct(p.id)} className="h-8 px-4 text-[12px] cursor-pointer">Save Changes</Button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col sm:flex-row justify-between sm:items-center py-2.5 gap-2 w-full">
                            <div>
                              <span className="text-[14px] font-bold text-[#1E293B] block">{p.name}</span>
                              <span className="text-[12px] text-[#64748B] block mt-0.5">{p.category} • SKU: {p.sku}</span>
                            </div>
                            <div className="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto border-t sm:border-t-0 border-slate-100 pt-2 sm:pt-0">
                              <span className="text-[14px] font-semibold text-[#145E36]">£{p.price.toLocaleString()}</span>
                              {userRole === 'admin' && (
                                <div className="flex items-center gap-1">
                                  <button
                                    onClick={() => {
                                      setEditingProductId(p.id);
                                      setEditProductData({ name: p.name, sku: p.sku, category: p.category, price: String(p.price), hsCode: p.hsCode || '8418.69.00' });
                                    }}
                                    className="h-8 w-8 flex items-center justify-center rounded-lg text-[#64748B] hover:text-[#1E293B] hover:bg-[#F5F7F8] transition cursor-pointer"
                                    title="Edit Product"
                                  >
                                    <Edit className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteProduct(p.id)}
                                    className="h-8 w-8 flex items-center justify-center rounded-lg text-[#DC2626] hover:bg-[#DC2626]/5 transition cursor-pointer"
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
                          className="premium-input bg-white cursor-pointer"
                        >
                          {categories.length > 0
                            ? categories.map((cat: any) => (
                                <option key={cat.id} value={cat.name}>{cat.name}</option>
                              ))
                            : (
                              <>
                                <option value="Panels">Panels</option>
                                <option value="Doors">Doors</option>
                                <option value="Condensing Units">Condensing Units</option>
                                <option value="Evaporators">Evaporators</option>
                                <option value="Controllers">Controllers</option>
                                <option value="Accessories">Accessories</option>
                              </>
                            )
                          }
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
                    You are logged in as a Sales Agent. Catalog modifications are restricted to Administrators.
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
                                  className="rounded border-[#E5E7EB] text-[#145E36] focus:ring-0 cursor-pointer"
                                />
                                <label className="text-[13px] text-[#64748B]">Bilateral Trade Treaty</label>
                              </div>
                            </div>
                            <div className="flex gap-2 justify-end">
                              <Button variant="secondary" onClick={() => setEditingCountryId(null)} className="h-8 px-3 text-[12px] cursor-pointer">Cancel</Button>
                              <Button onClick={() => handleUpdateCountry(c.id)} className="h-8 px-4 text-[12px] cursor-pointer">Save Changes</Button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col sm:flex-row justify-between sm:items-center py-3 gap-3 w-full">
                            <div className="flex items-center gap-3">
                              <span className="text-2xl shrink-0 p-1 bg-slate-50 border border-slate-200/60 rounded-xl">{c.flag || '🏳️'}</span>
                              <div>
                                <span className="text-sm font-bold text-slate-900 block">{c.name} ({c.code})</span>
                                <span className="text-xs text-slate-500 block mt-0.5">Duty: {c.defaultDutyRate}% • VAT: {c.defaultVatRate}%</span>
                              </div>
                            </div>
                            <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto border-t sm:border-t-0 border-slate-100/80 pt-2.5 sm:pt-0">
                              {c.hasTradeAgreement && (
                                <span className="text-[10.5px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-700 border border-emerald-500/20 px-2.5 py-0.5 rounded-full">
                                  Agreement
                                </span>
                              )}
                              {userRole === 'admin' && (
                                <div className="flex items-center gap-1.5 ml-auto sm:ml-0">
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
                                    className="h-8.5 w-8.5 flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition cursor-pointer"
                                    title="Edit Country"
                                  >
                                    <Edit className="h-4 w-4" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteCountry(c.id)}
                                    className="h-8.5 w-8.5 flex items-center justify-center rounded-xl text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                                    title="Delete Country"
                                  >
                                    <Trash className="h-4 w-4" />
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
                          className="rounded border-[#E5E7EB] text-[#145E36] focus:ring-0 cursor-pointer"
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
                    You are logged in as a Sales Agent. Country parameters are restricted to Administrators.
                  </div>
                )}
              </div>
            )}

            {/* User Accounts Tab */}
            {activeTab === 'users' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-sm">
                  <h3 className="text-[14px] font-bold text-[#1E293B] uppercase tracking-wider mb-6">User Accounts</h3>
                  <div className="divide-y divide-[#E5E7EB]">
                    {usersList.map((u) => (
                      <div key={u.id} className="flex flex-col sm:flex-row justify-between sm:items-center py-3 gap-2 w-full">
                        <div>
                          <span className="text-[14px] font-bold text-[#1E293B] block">{u.name || 'No Name'}</span>
                          <span className="text-[12px] text-[#64748B] block mt-0.5">{u.email}</span>
                        </div>
                        <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto border-t sm:border-t-0 border-slate-100 pt-2 sm:pt-0">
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

            {/* Categories Tab */}
            {activeTab === 'categories' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-sm">
                  <h3 className="text-[14px] font-bold text-[#1E293B] uppercase tracking-wider mb-5">Product Categories</h3>
                  <div className="overflow-x-auto -mx-6 px-6 sm:mx-0 sm:px-0">
                    <table className="w-full text-left text-[13px] border-collapse min-w-[450px]">
                      <thead>
                        <tr className="border-b border-[#E5E7EB] text-[#64748B]">
                          <th className="pb-3 font-semibold">Category Name</th>
                          <th className="pb-3 font-semibold">Code</th>
                          {userRole === 'admin' && <th className="pb-3 font-semibold text-right">Actions</th>}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E5E7EB]/50">
                        {categories.length === 0 ? (
                          <tr><td colSpan={3} className="text-center py-12 text-[#64748B]">No categories found.</td></tr>
                        ) : categories.map((cat) => (
                          <tr key={cat.id} className="hover:bg-[#F5F7F8]/40 transition">
                            <td className="py-3">
                              {editingCategoryId === cat.id ? (
                                <input
                                  autoFocus
                                  value={editCategoryData.name}
                                  onChange={(e) => setEditCategoryData(prev => ({ ...prev, name: e.target.value }))}
                                  className="premium-input w-full max-w-[200px] h-8 text-[12px] bg-white"
                                />
                              ) : (
                                <span className="font-semibold text-[#1E293B]">{cat.name}</span>
                              )}
                            </td>
                            <td className="py-3">
                              {editingCategoryId === cat.id ? (
                                <input
                                  value={editCategoryData.code}
                                  onChange={(e) => setEditCategoryData(prev => ({ ...prev, code: e.target.value.toUpperCase() }))}
                                  className="premium-input w-full max-w-[120px] h-8 text-[12px] font-mono uppercase bg-white"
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
                </div>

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
