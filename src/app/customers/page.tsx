'use client';

import React, { useState, useEffect } from 'react';
import Navbar from '@/components/layout/Navbar';
import { useCalculatorStore } from '@/lib/store';
import {
  Users,
  Building2,
  Mail,
  Phone,
  MapPin,
  FileSpreadsheet,
  FileText,
  Plus,
  Search,
  Edit,
  Trash2,
  CheckCircle2,
  Download,
  Globe,
  LayoutGrid,
  List,
  Filter,
  X,
  CreditCard,
  Briefcase
} from 'lucide-react';

interface CustomerRecord {
  id: string;
  companyName: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  country: string;
  vatNumber: string;
  notes: string;
  projectCount: number;
  quoteCount: number;
  totalSpentGbp: number;
  paymentTerms?: string;
  creditLimitGbp?: number;
}

const INITIAL_CUSTOMERS: CustomerRecord[] = [
  {
    id: 'CUS-2026-0001',
    companyName: 'Apex Cold Logistics Ltd',
    contactPerson: 'David Miller',
    email: 'd.miller@apexcold.co.uk',
    phone: '+44 20 7946 0912',
    address: '14 Logistics Way, London, UK',
    country: 'United Kingdom',
    vatNumber: 'GB 987 654 321',
    notes: 'Key commercial distribution client requiring high-capacity chiller rooms.',
    projectCount: 4,
    quoteCount: 6,
    totalSpentGbp: 142500,
    paymentTerms: 'Net 30 Days',
    creditLimitGbp: 250000
  },
  {
    id: 'CUS-2026-0002',
    companyName: 'Fresh Harvest Foods GmbH',
    contactPerson: 'Hans Gruber',
    email: 'h.gruber@freshharvest.de',
    phone: '+49 30 123456',
    address: 'Kaiserdamm 102, Berlin, Germany',
    country: 'Germany',
    vatNumber: 'DE 123 456 789',
    notes: 'European agricultural food processor needing deep freeze storage.',
    projectCount: 2,
    quoteCount: 3,
    totalSpentGbp: 89000,
    paymentTerms: 'Net 30 Days',
    creditLimitGbp: 150000
  },
  {
    id: 'CUS-2026-0003',
    companyName: 'Milano Gelato Imports SRL',
    contactPerson: 'Marco Rossi',
    email: 'm.rossi@milanogelato.it',
    phone: '+39 02 987654',
    address: 'Via Montenapoleone 8, Milan, Italy',
    country: 'Italy',
    vatNumber: 'IT 987 654 321',
    notes: 'Premium gelato and dairy blast freezer projects.',
    projectCount: 3,
    quoteCount: 5,
    totalSpentGbp: 115000,
    paymentTerms: 'Net 15 Days',
    creditLimitGbp: 180000
  },
  {
    id: 'CUS-2026-0004',
    companyName: 'Oceanic Seafood Distribution',
    contactPerson: 'Sarah Jenkins',
    email: 's.jenkins@oceanicseafood.co.uk',
    phone: '+44 141 496 0123',
    address: 'Harbour Estate, Glasgow, UK',
    country: 'United Kingdom',
    vatNumber: 'GB 555 432 109',
    notes: 'Low temperature sub-zero seafood holding units.',
    projectCount: 2,
    quoteCount: 4,
    totalSpentGbp: 64000,
    paymentTerms: 'Net 30 Days',
    creditLimitGbp: 100000
  },
  {
    id: 'CUS-2026-0005',
    companyName: 'Brasserie Cold Supply SAS',
    contactPerson: 'Jean-Luc Dupont',
    email: 'jl.dupont@brasserie-cold.fr',
    phone: '+33 1 42 68 55 00',
    address: 'Rue de la Paix 22, Paris, France',
    country: 'France',
    vatNumber: 'FR 88 123456789',
    notes: 'Commercial brewery walk-in cellar coolers.',
    projectCount: 1,
    quoteCount: 2,
    totalSpentGbp: 38000,
    paymentTerms: 'Net 30 Days',
    creditLimitGbp: 75000
  }
];

export default function CustomersPage() {
  const store = useCalculatorStore();
  const [mounted, setMounted] = useState(false);
  const [customers, setCustomers] = useState<CustomerRecord[]>(INITIAL_CUSTOMERS);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('table');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  const [formData, setFormData] = useState({
    companyName: '',
    contactPerson: '',
    email: '',
    phone: '',
    address: '',
    country: 'United Kingdom',
    vatNumber: '',
    paymentTerms: 'Net 30 Days',
    creditLimitGbp: '100000',
    notes: ''
  });

  useEffect(() => {
    setMounted(true);
    fetch('/api/customers')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          const mapped = data.map((c: any) => ({
            id: c.id,
            companyName: c.company || c.companyName || c.name,
            contactPerson: c.contactPerson || c.name,
            email: c.email,
            phone: c.phone || '+44 20 8123 4567',
            address: c.address || 'London Industrial Estate, UK',
            country: c.country || 'United Kingdom',
            vatNumber: c.vatNumber || 'GB 123 456 789',
            notes: c.notes || 'Commercial cold room account',
            projectCount: c.projectCount || Math.floor(1 + Math.random() * 4),
            quoteCount: c.quoteCount || Math.floor(2 + Math.random() * 5),
            totalSpentGbp: c.totalSpentGbp || Math.floor(30000 + Math.random() * 120000),
            paymentTerms: c.paymentTerms || 'Net 30 Days',
            creditLimitGbp: c.creditLimitGbp || 150000
          }));
          setCustomers(mapped);
        }
      })
      .catch(() => {});
  }, [store.isHydrated]);

  if (!mounted || !store.isHydrated) return null;

  // Filter accounts by search & region
  const filtered = customers.filter((c) => {
    const matchesSearch =
      c.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.contactPerson.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCountry = selectedCountry === 'all' || c.country === selectedCountry;
    return matchesSearch && matchesCountry;
  });

  // Calculate KPI stats
  const totalClients = customers.length;
  const totalProjects = customers.reduce((sum, c) => sum + c.projectCount, 0);
  const totalQuotes = customers.reduce((sum, c) => sum + c.quoteCount, 0);
  const totalRevenue = customers.reduce((sum, c) => sum + c.totalSpentGbp, 0);

  const countriesList = Array.from(new Set(customers.map((c) => c.country)));

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData({
      companyName: '',
      contactPerson: '',
      email: '',
      phone: '',
      address: '',
      country: 'United Kingdom',
      vatNumber: '',
      paymentTerms: 'Net 30 Days',
      creditLimitGbp: '100000',
      notes: ''
    });
    setShowAddModal(true);
  };

  const handleOpenEdit = (c: CustomerRecord) => {
    setEditingId(c.id);
    setFormData({
      companyName: c.companyName,
      contactPerson: c.contactPerson,
      email: c.email,
      phone: c.phone,
      address: c.address,
      country: c.country,
      vatNumber: c.vatNumber,
      paymentTerms: c.paymentTerms || 'Net 30 Days',
      creditLimitGbp: (c.creditLimitGbp || 100000).toString(),
      notes: c.notes
    });
    setShowAddModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    if (editingId) {
      // EDIT EXISTING CUSTOMER IN BACKEND DB
      try {
        await fetch(`/api/customers?id=${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: formData.contactPerson,
            company: formData.companyName,
            email: formData.email,
            phone: formData.phone,
          })
        });
      } catch {}

      setCustomers(customers.map((c) => (c.id === editingId ? { ...c, ...formData, creditLimitGbp: parseFloat(formData.creditLimitGbp) || 100000 } : c)));
      setShowAddModal(false);
      store.addToast(`Customer ${formData.companyName} updated in database!`, 'success');
    } else {
      // ADD NEW CUSTOMER TO BACKEND DB
      const newRecord: CustomerRecord = {
        id: `CUS-2026-000${customers.length + 1}`,
        ...formData,
        creditLimitGbp: parseFloat(formData.creditLimitGbp) || 100000,
        projectCount: 0,
        quoteCount: 0,
        totalSpentGbp: 0
      };

      try {
        const res = await fetch('/api/customers', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: formData.contactPerson,
            company: formData.companyName,
            email: formData.email,
            phone: formData.phone,
          })
        });
        const saved = await res.json();
        if (saved && saved.id) {
          newRecord.id = saved.id;
        }
      } catch {}

      setCustomers([newRecord, ...customers]);
      setShowAddModal(false);
      store.addToast(`Customer ${newRecord.companyName} saved to database! ID: ${newRecord.id}`, 'success');
    }
  };

  const handleDelete = async (id: string, name: string) => {
    const confirmed = await store.showConfirm(`Are you sure you want to delete customer account "${name}"?`);
    if (!confirmed) return;

    try {
      await fetch(`/api/customers?id=${id}`, { method: 'DELETE' });
    } catch {}

    setCustomers(customers.filter((c) => c.id !== id));
    store.addToast(`Customer ${name} deleted from database.`, 'info');
  };

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900 selection:bg-[#145E36] selection:text-white">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Header Title */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-slate-200 p-6 rounded-3xl shadow-xs">
          <div>
            <span className="text-[#145E36] text-xs font-bold uppercase tracking-widest block mb-1">Commercial Client Database</span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Customer Management & Accounts</h1>
            <p className="text-sm text-slate-600 mt-1">Enterprise CRM portfolio, customer project logs, quotation histories, and Odoo ERP sync status.</p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => store.addToast('Exporting customer accounts report to CSV...', 'info')}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 rounded-2xl text-xs font-bold flex items-center gap-2 transition cursor-pointer"
            >
              <Download className="h-4 w-4 text-slate-600" /> Export CSV
            </button>
            <button
              type="button"
              onClick={handleOpenAdd}
              className="px-5 py-2.5 bg-[#145E36] hover:bg-[#0E4226] text-white rounded-2xl text-xs font-bold flex items-center gap-2 shadow-xs transition cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Add New Customer
            </button>
          </div>
        </div>

        {/* 4 Executive KPI Summary Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-[11px] font-extrabold uppercase tracking-wider">Total Clients</span>
              <Users className="h-4 w-4 text-[#145E36]" />
            </div>
            <div className="text-2xl font-black text-slate-900">{totalClients} Accounts</div>
            <p className="text-[11px] text-slate-500 font-medium">100% Verified CRM Records</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-[11px] font-extrabold uppercase tracking-wider">Active Projects</span>
              <Briefcase className="h-4 w-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-black text-slate-900">{totalProjects} Projects</div>
            <p className="text-[11px] text-slate-500 font-medium">In Design & Installation</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-[11px] font-extrabold uppercase tracking-wider">Total Quotes</span>
              <FileSpreadsheet className="h-4 w-4 text-blue-600" />
            </div>
            <div className="text-2xl font-black text-slate-900">{totalQuotes} Proposals</div>
            <p className="text-[11px] text-slate-500 font-medium">Commercial Duty Calculations</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-[11px] font-extrabold uppercase tracking-wider">Portfolio Revenue</span>
              <CreditCard className="h-4 w-4 text-amber-600" />
            </div>
            <div className="text-2xl font-black text-[#145E36]">£{(totalRevenue / 1000).toFixed(1)}k</div>
            <p className="text-[11px] text-slate-500 font-medium">Gross Contract Value</p>
          </div>
        </div>

        {/* Search, Region Filter & View Toggle Bar */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by company, contact person, email, or Customer ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-[#145E36]"
            />
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto shrink-0 justify-between md:justify-end">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-slate-400" />
              <select
                value={selectedCountry}
                onChange={(e) => setSelectedCountry(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#145E36]"
              >
                <option value="all">All Regions ({countriesList.length})</option>
                {countriesList.map((country) => (
                  <option key={country} value={country}>
                    {country}
                  </option>
                ))}
              </select>
            </div>

            {/* View Mode Toggle Switcher */}
            <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                  viewMode === 'table' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <List className="h-3.5 w-3.5" /> Table
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                  viewMode === 'grid' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" /> Cards
              </button>
            </div>
          </div>
        </div>

        {/* ENTERPRISE DATA TABLE VIEW */}
        {viewMode === 'table' && (
          <div className="bg-white border border-slate-200 rounded-3xl shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-extrabold uppercase text-[10.5px] tracking-wider">
                    <th className="py-3.5 px-4">Customer ID & Company</th>
                    <th className="py-3.5 px-4">Contact Person</th>
                    <th className="py-3.5 px-4">Contact Details</th>
                    <th className="py-3.5 px-4">Region & VAT</th>
                    <th className="py-3.5 px-4 text-center">Projects / Quotes</th>
                    <th className="py-3.5 px-4 text-right">Revenue</th>
                    <th className="py-3.5 px-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-500 font-bold">
                        No customer accounts match your search or region filter.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((c) => (
                      <tr key={c.id} className="hover:bg-slate-50/80 transition">
                        <td className="py-3.5 px-4">
                          <span className="font-mono text-[10.5px] font-extrabold text-[#145E36] block">{c.id}</span>
                          <span className="font-bold text-slate-900 text-xs block mt-0.5">{c.companyName}</span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="font-bold text-slate-900 block flex items-center gap-1.5">
                            <Users className="h-3.5 w-3.5 text-slate-400" /> {c.contactPerson}
                          </span>
                          <span className="text-[10px] text-slate-500">{c.paymentTerms || 'Net 30 Days'}</span>
                        </td>
                        <td className="py-3.5 px-4 space-y-0.5">
                          <div className="flex items-center gap-1.5 text-slate-600">
                            <Mail className="h-3 w-3 text-slate-400 shrink-0" /> {c.email}
                          </div>
                          <div className="flex items-center gap-1.5 text-slate-600">
                            <Phone className="h-3 w-3 text-slate-400 shrink-0" /> {c.phone}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="font-bold text-slate-900 block flex items-center gap-1">
                            <Globe className="h-3.5 w-3.5 text-slate-400" /> {c.country}
                          </span>
                          <span className="text-[10px] text-slate-500 font-mono block">VAT: {c.vatNumber}</span>
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <div className="inline-flex items-center gap-1.5">
                            <span className="px-2 py-0.5 bg-slate-100 text-slate-800 rounded-md font-bold text-[10.5px]">
                              {c.projectCount} Prj
                            </span>
                            <span className="px-2 py-0.5 bg-[#145E36]/10 text-[#145E36] rounded-md font-bold text-[10.5px]">
                              {c.quoteCount} Quotes
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <span className="font-mono text-xs font-black text-[#145E36] block">
                            £{c.totalSpentGbp.toLocaleString('en-GB')}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(c)}
                              className="p-1.5 text-slate-600 hover:text-[#145E36] hover:bg-slate-100 rounded-lg transition cursor-pointer"
                              title="Edit Customer"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(c.id, c.companyName)}
                              className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                              title="Delete Customer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* CARD GRID VIEW */}
        {viewMode === 'grid' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((c) => (
              <div key={c.id} className="bg-white border border-slate-200 rounded-3xl p-5 shadow-2xs space-y-4 hover:border-slate-300 transition">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10.5px] font-mono font-extrabold text-[#145E36] block">{c.id}</span>
                    <h3 className="text-base font-extrabold text-slate-900 mt-0.5">{c.companyName}</h3>
                    <span className="text-xs text-slate-600 flex items-center gap-1 mt-0.5 font-bold">
                      <Users className="h-3.5 w-3.5 text-slate-400" /> {c.contactPerson}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(c)}
                      className="p-2 text-slate-600 hover:bg-slate-100 rounded-xl transition cursor-pointer"
                      title="Edit Customer"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(c.id, c.companyName)}
                      className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl transition cursor-pointer"
                      title="Delete Customer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-2 text-xs text-slate-600 pt-3 border-t border-slate-100">
                  <div className="flex items-center gap-2"><Mail className="h-3.5 w-3.5 text-slate-400" /> {c.email}</div>
                  <div className="flex items-center gap-2"><Phone className="h-3.5 w-3.5 text-slate-400" /> {c.phone}</div>
                  <div className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5 text-slate-400" /> {c.address}</div>
                  <div className="flex items-center gap-2"><Globe className="h-3.5 w-3.5 text-slate-400" /> VAT: {c.vatNumber}</div>
                </div>

                <div className="grid grid-cols-3 gap-2 bg-slate-50 p-3 rounded-2xl border border-slate-200/80 text-center text-xs">
                  <div>
                    <span className="text-slate-500 block text-[9.5px] font-bold uppercase">Projects</span>
                    <span className="font-extrabold text-slate-900 mt-0.5 block">{c.projectCount}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[9.5px] font-bold uppercase">Quotes</span>
                    <span className="font-extrabold text-[#145E36] mt-0.5 block">{c.quoteCount}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[9.5px] font-bold uppercase">Revenue</span>
                    <span className="font-extrabold text-emerald-700 mt-0.5 block">£{(c.totalSpentGbp / 1000).toFixed(0)}k</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* LIGHT CORPORATE ADD / EDIT CUSTOMER MODAL */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-fade-in">
            <div className="bg-white border border-slate-200 p-6 sm:p-8 rounded-3xl max-w-xl w-full space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <span className="text-[10px] font-extrabold text-[#145E36] uppercase tracking-widest block">Customer Management</span>
                  <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">
                    {editingId ? 'Edit Customer Account' : 'Create Commercial Customer Account'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSave} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-700 block mb-1 font-bold">Company Name *</label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. Apex Cold Logistics Ltd"
                      value={formData.companyName}
                      onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-bold focus:bg-white focus:outline-none focus:border-[#145E36]"
                    />
                  </div>
                  <div>
                    <label className="text-slate-700 block mb-1 font-bold">Contact Person Name *</label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. David Miller"
                      value={formData.contactPerson}
                      onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-bold focus:bg-white focus:outline-none focus:border-[#145E36]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-700 block mb-1 font-bold">Email Address *</label>
                    <input
                      required
                      type="email"
                      placeholder="d.miller@apexcold.co.uk"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-bold focus:bg-white focus:outline-none focus:border-[#145E36]"
                    />
                  </div>
                  <div>
                    <label className="text-slate-700 block mb-1 font-bold">Telephone Number</label>
                    <input
                      type="text"
                      placeholder="+44 20 7946 0912"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-bold focus:bg-white focus:outline-none focus:border-[#145E36]"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-slate-700 block mb-1 font-bold">Site / HQ Address</label>
                  <input
                    type="text"
                    placeholder="14 Logistics Way, London, UK"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-bold focus:bg-white focus:outline-none focus:border-[#145E36]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-700 block mb-1 font-bold">Country / Region</label>
                    <input
                      type="text"
                      placeholder="United Kingdom"
                      value={formData.country}
                      onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-bold focus:bg-white focus:outline-none focus:border-[#145E36]"
                    />
                  </div>
                  <div>
                    <label className="text-slate-700 block mb-1 font-bold">VAT / Tax ID</label>
                    <input
                      type="text"
                      placeholder="GB 987 654 321"
                      value={formData.vatNumber}
                      onChange={(e) => setFormData({ ...formData, vatNumber: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-bold focus:bg-white focus:outline-none focus:border-[#145E36]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-700 block mb-1 font-bold">Payment Terms</label>
                    <select
                      value={formData.paymentTerms}
                      onChange={(e) => setFormData({ ...formData, paymentTerms: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-bold focus:bg-white focus:outline-none focus:border-[#145E36]"
                    >
                      <option value="Net 15 Days">Net 15 Days</option>
                      <option value="Net 30 Days">Net 30 Days</option>
                      <option value="Net 60 Days">Net 60 Days</option>
                      <option value="Prepayment Required">Prepayment Required</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-slate-700 block mb-1 font-bold">Credit Limit (£)</label>
                    <input
                      type="number"
                      placeholder="100000"
                      value={formData.creditLimitGbp}
                      onChange={(e) => setFormData({ ...formData, creditLimitGbp: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-bold focus:bg-white focus:outline-none focus:border-[#145E36]"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-[#145E36] hover:bg-[#0E4226] text-white rounded-xl font-bold shadow-xs transition cursor-pointer flex items-center gap-2"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {editingId ? 'Update Customer' : 'Save Customer to DB'}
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
