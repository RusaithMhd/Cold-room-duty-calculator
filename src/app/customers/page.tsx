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
  ExternalLink,
  ShieldAlert,
  Download,
  Globe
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
    totalSpentGbp: 142500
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
    totalSpentGbp: 89000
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
    totalSpentGbp: 115000
  }
];

export default function CustomersPage() {
  const store = useCalculatorStore();
  const [mounted, setMounted] = useState(false);
  const [customers, setCustomers] = useState<CustomerRecord[]>(INITIAL_CUSTOMERS);
  const [searchQuery, setSearchQuery] = useState('');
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
    notes: ''
  });

  useEffect(() => {
    setMounted(true);
  }, [store.isHydrated]);

  if (!mounted || !store.isHydrated) return null;

  const filtered = customers.filter((c) =>
    c.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.contactPerson.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const newId = `CUS-2026-000${customers.length + 1}`;
    const newRecord: CustomerRecord = {
      id: newId,
      ...formData,
      projectCount: 0,
      quoteCount: 0,
      totalSpentGbp: 0
    };
    setCustomers([newRecord, ...customers]);
    setShowAddModal(false);
    setFormData({ companyName: '', contactPerson: '', email: '', phone: '', address: '', country: 'United Kingdom', vatNumber: '', notes: '' });
    store.addToast(`Customer ${newRecord.companyName} created successfully! ID: ${newId}`, 'success');
  };

  const handleDelete = (id: string) => {
    setCustomers(customers.filter((c) => c.id !== id));
    store.addToast('Customer record archived.', 'info');
  };

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900 selection:bg-[#145E36] selection:text-white">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Header Title */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/90 backdrop-blur-xl border border-slate-200/80 p-6 rounded-3xl shadow-sm">
          <div>
            <span className="text-[#145E36] text-xs font-bold uppercase tracking-widest block mb-1">CRM Client Database</span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Customer Management & Portfolio</h1>
            <p className="text-sm text-slate-600 mt-1">Manage commercial customer accounts, project histories, quotation logs, and Odoo CRM synchronization.</p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => store.addToast('Exporting customer database report to CSV...', 'info')}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-2xl text-xs font-bold flex items-center gap-2 transition cursor-pointer"
            >
              <Download className="h-4 w-4" /> Export CSV
            </button>
            <button
              onClick={() => setShowAddModal(true)}
              className="px-5 py-2.5 bg-[#145E36] hover:bg-[#0E4226] text-white rounded-2xl text-xs font-bold flex items-center gap-2 shadow-sm transition cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Add New Customer
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-4 top-3.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by company, contact person, email, or Customer ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border border-slate-200/80 rounded-2xl pl-11 pr-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-[#145E36]"
          />
        </div>

        {/* Customer Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((c) => (
            <div key={c.id} className="bg-white/90 backdrop-blur-xl border border-slate-200/80 rounded-3xl p-5 shadow-sm space-y-4 hover:border-slate-300 transition">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] font-mono font-bold text-[#145E36] block">{c.id}</span>
                  <h3 className="text-base font-bold text-slate-900 mt-0.5">{c.companyName}</h3>
                  <span className="text-xs text-slate-600 flex items-center gap-1 mt-0.5"><Users className="h-3 w-3" /> {c.contactPerson}</span>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => handleDelete(c.id)} className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl transition cursor-pointer">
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

              <div className="grid grid-cols-3 gap-2 bg-slate-50 p-3 rounded-2xl border border-slate-200/60 text-center text-xs">
                <div><span className="text-slate-500 block text-[10px]">Projects</span><span className="font-bold text-slate-900 mt-0.5 block">{c.projectCount}</span></div>
                <div><span className="text-slate-500 block text-[10px]">Quotes</span><span className="font-bold text-[#145E36] mt-0.5 block">{c.quoteCount}</span></div>
                <div><span className="text-slate-500 block text-[10px]">Total Revenue</span><span className="font-bold text-emerald-700 mt-0.5 block">£{(c.totalSpentGbp / 1000).toFixed(0)}k</span></div>
              </div>
            </div>
          ))}
        </div>

        {/* Add Modal */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl max-w-lg w-full space-y-4 shadow-2xl">
              <h3 className="text-lg font-bold text-white">Create Commercial Customer Account</h3>
              <form onSubmit={handleAdd} className="space-y-3 text-xs">
                <div>
                  <label className="text-slate-300 block mb-1 font-semibold">Company Name</label>
                  <input required type="text" value={formData.companyName} onChange={(e) => setFormData({ ...formData, companyName: e.target.value })} className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white" />
                </div>
                <div>
                  <label className="text-slate-300 block mb-1 font-semibold">Contact Person Name</label>
                  <input required type="text" value={formData.contactPerson} onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })} className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-300 block mb-1 font-semibold">Email</label>
                    <input required type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white" />
                  </div>
                  <div>
                    <label className="text-slate-300 block mb-1 font-semibold">Phone</label>
                    <input type="text" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white" />
                  </div>
                </div>
                <div>
                  <label className="text-slate-300 block mb-1 font-semibold">Street Address</label>
                  <input type="text" value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-300 block mb-1 font-semibold">Country</label>
                    <input type="text" value={formData.country} onChange={(e) => setFormData({ ...formData, country: e.target.value })} className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white" />
                  </div>
                  <div>
                    <label className="text-slate-300 block mb-1 font-semibold">VAT Number</label>
                    <input type="text" value={formData.vatNumber} onChange={(e) => setFormData({ ...formData, vatNumber: e.target.value })} className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white" />
                  </div>
                </div>
                <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                  <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl font-bold">Cancel</button>
                  <button type="submit" className="px-5 py-2 bg-cyan-500 text-slate-950 rounded-xl font-bold">Save Account</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
