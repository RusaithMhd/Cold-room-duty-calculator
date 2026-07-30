'use client';

import React, { useState, useEffect } from 'react';
import Navbar from '@/components/layout/Navbar';
import { useCalculatorStore } from '@/lib/store';
import {
  FileText,
  Building2,
  Calendar,
  Share2,
  Printer,
  Download,
  Search,
  CheckCircle2,
  Clock,
  ChevronRight,
  Sparkles,
  ExternalLink
} from 'lucide-react';
import Link from 'next/link';

interface QuoteRecord {
  id: string;
  quoteRef: string;
  customerName: string;
  projectName: string;
  status: 'draft' | 'sent' | 'accepted' | 'synced';
  totalCostGbp: number;
  validityDays: number;
  createdAt: string;
  odooId?: number;
}

const INITIAL_QUOTES: QuoteRecord[] = [
  {
    id: 'qte-1',
    quoteRef: 'QTE-2026-0001',
    customerName: 'Apex Cold Logistics Ltd',
    projectName: 'Apex London Logistics Chiller Facility',
    status: 'synced',
    totalCostGbp: 41400.00,
    validityDays: 30,
    createdAt: '2026-07-29',
    odooId: 88134
  },
  {
    id: 'qte-2',
    quoteRef: 'QTE-2026-0002',
    customerName: 'Fresh Harvest Foods GmbH',
    projectName: 'Berlin Agricultural Deep Freeze Plant',
    status: 'sent',
    totalCostGbp: 94680.00,
    validityDays: 30,
    createdAt: '2026-07-28'
  },
  {
    id: 'qte-3',
    quoteRef: 'QTE-2026-0003',
    customerName: 'Milano Gelato Imports SRL',
    projectName: 'Milan Artisanal Gelato Storage',
    status: 'accepted',
    totalCostGbp: 27360.00,
    validityDays: 30,
    createdAt: '2026-07-25',
    odooId: 88130
  }
];

export default function QuotesPage() {
  const store = useCalculatorStore();
  const [mounted, setMounted] = useState(false);
  const [quotes, setQuotes] = useState<QuoteRecord[]>(INITIAL_QUOTES);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => { setMounted(true); }, [store.isHydrated]);
  if (!mounted || !store.isHydrated) return null;

  const filtered = quotes.filter((q) =>
    q.quoteRef.toLowerCase().includes(searchQuery.toLowerCase()) ||
    q.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    q.projectName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'synced':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 uppercase">Odoo 18 Synced</span>;
      case 'accepted':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#145E36]/10 text-[#145E36] border border-[#145E36]/20 uppercase">Client Accepted</span>;
      case 'sent':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200 uppercase">Sent to Client</span>;
      default:
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200 uppercase">Draft</span>;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900 selection:bg-[#145E36] selection:text-white pb-12">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-6">
        {/* Header Title */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-slate-200 p-5 sm:p-6 rounded-3xl shadow-sm">
          <div>
            <span className="text-[#145E36] text-xs font-bold uppercase tracking-widest block mb-1">Commercial Sales & Proposals</span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Quotation Management & ERP Pipeline</h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">Review commercial proposals, download branded PDFs, and synchronize quotes to Odoo 18 Sales Orders.</p>
          </div>

          <Link
            href="/design-wizard"
            className="w-full sm:w-auto px-5 py-2.5 bg-[#145E36] hover:bg-[#0E4226] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
          >
            <FileText className="h-4 w-4" /> Create Commercial Quote
          </Link>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-4 top-3.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search quotes by reference, customer name, or project..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-2xl pl-11 pr-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-[#145E36]"
          />
        </div>

        {/* MOBILE VIEW: Quote Cards (< 768px) */}
        <div className="block md:hidden space-y-3">
          {filtered.map((q) => (
            <div key={q.id} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <span className="font-mono text-xs font-bold text-[#145E36] block">{q.quoteRef}</span>
                  <h3 className="text-sm font-bold text-slate-900 mt-0.5">{q.customerName}</h3>
                  <p className="text-xs text-slate-500">{q.projectName}</p>
                </div>
                {getStatusBadge(q.status)}
              </div>

              <div className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-200/80 text-xs">
                <div>
                  <span className="text-slate-500 text-[10px] block">Gross Quote Value</span>
                  <span className="font-extrabold text-emerald-700 text-sm font-mono">£{q.totalCostGbp.toLocaleString('en-GB', { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="text-right">
                  <span className="text-slate-500 text-[10px] block">Odoo 18 Reference</span>
                  <span className="font-bold text-slate-800 font-mono">{q.odooId ? `SO#${q.odooId}` : 'Unsynced'}</span>
                </div>
              </div>

              <Link
                href="/design-wizard"
                className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-[#145E36] rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition"
              >
                View / Print Quote <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          ))}
        </div>

        {/* DESKTOP VIEW: Table (>= 768px) */}
        <div className="hidden md:block overflow-x-auto rounded-3xl border border-slate-200 bg-white shadow-xs">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-700 font-bold uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-4">Quote Ref</th>
                <th className="py-3.5 px-4">Customer & Project</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Gross Total (£)</th>
                <th className="py-3.5 px-4 text-center">Odoo 18 Ref</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((q) => (
                <tr key={q.id} className="hover:bg-slate-50/80 transition">
                  <td className="py-3.5 px-4 font-mono font-bold text-[#145E36]">{q.quoteRef}</td>
                  <td className="py-3.5 px-4">
                    <span className="font-bold text-slate-900 block">{q.customerName}</span>
                    <span className="text-[11px] text-slate-500 block">{q.projectName}</span>
                  </td>
                  <td className="py-3.5 px-4">{getStatusBadge(q.status)}</td>
                  <td className="py-3.5 px-4 text-right font-bold text-emerald-700 font-mono text-sm">£{q.totalCostGbp.toLocaleString('en-GB', { minimumFractionDigits: 2 })}</td>
                  <td className="py-3.5 px-4 text-center font-mono text-slate-500">
                    {q.odooId ? <span className="text-[#145E36] font-bold">SO#{q.odooId}</span> : '—'}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <Link
                      href="/design-wizard"
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-[#145E36] rounded-xl font-bold transition inline-flex items-center gap-1"
                    >
                      View / Print <ChevronRight className="h-3.5 w-3.5" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
