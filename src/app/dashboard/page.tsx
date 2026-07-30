'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import { useCalculatorStore } from '@/lib/store';
import { 
  BarChart3, 
  Calculator, 
  FolderKanban, 
  Users, 
  Package, 
  FileText, 
  Plus, 
  ArrowUpRight, 
  TrendingUp, 
  CheckCircle2, 
  Clock, 
  Zap, 
  ShieldCheck, 
  Layers, 
  ChevronRight,
  Boxes,
  Activity
} from 'lucide-react';

export default function DashboardPage() {
  const router = useRouter();
  const store = useCalculatorStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (store.isHydrated && !store.currentUser) {
      router.push('/login');
    }
  }, [store.isHydrated, store.currentUser, router]);

  useEffect(() => {
    setMounted(true);
  }, [store.isHydrated]);

  if (!mounted || !store.isHydrated || !store.currentUser) return null;

  // Key KPI Statistics
  const stats = [
    { name: 'Active Projects', value: '14', change: '+2 this month', icon: FolderKanban, color: 'text-[#145E36] bg-[#145E36]/10' },
    { name: 'Quote Pipeline', value: '£163,440', change: '3 Open Proposals', icon: FileText, color: 'text-emerald-700 bg-emerald-50' },
    { name: 'Engineered Duty', value: '142.5 kW', change: 'Avg 10.2 kW/room', icon: Zap, color: 'text-amber-700 bg-amber-50' },
    { name: 'Catalog Store', value: '84 Items', change: '6 Categories', icon: Package, color: 'text-blue-700 bg-blue-50' },
  ];

  // Recent Commercial Projects
  const recentProjects = [
    { id: 'PRJ-2026-001', name: 'Apex London Logistics Chiller', customer: 'Apex Cold Logistics Ltd', specs: '12m × 8m × 4m (-20°C)', duty: '24.5 kW', quote: '£41,400.00', status: 'In Progress', statusColor: 'bg-amber-100 text-amber-800' },
    { id: 'PRJ-2026-002', name: 'Berlin Deep Freeze Plant', customer: 'Fresh Harvest Foods GmbH', specs: '20m × 12m × 5m (-25°C)', duty: '68.0 kW', quote: '£94,680.00', status: 'Quoted', statusColor: 'bg-blue-100 text-blue-800' },
    { id: 'PRJ-2026-003', name: 'Milan Artisanal Gelato Storage', customer: 'Milano Gelato Imports SRL', specs: '8m × 6m × 3.5m (+2°C)', duty: '14.2 kW', quote: '£27,360.00', status: 'Won', statusColor: 'bg-emerald-100 text-emerald-800' },
  ];

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900 selection:bg-[#145E36] selection:text-white pb-12">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-6">
        {/* Welcome Executive Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-slate-200 p-5 sm:p-6 rounded-3xl shadow-sm">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[#145E36] text-xs font-extrabold uppercase tracking-widest">Engineering Command Center</span>
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Welcome, {store.currentUser.name}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              ColdCo thermodynamic heat load calculations, equipment selection, and quote management.
            </p>
          </div>

          <Link
            href="/design-wizard"
            className="w-full md:w-auto px-5 py-3 bg-[#145E36] hover:bg-[#0E4226] text-white rounded-2xl text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
          >
            <Plus className="h-4 w-4" /> New Cold Room Design
          </Link>
        </div>

        {/* MOBILE VIEW: Quick 1-Tap Touch Access Grid (Shown on < 768px) */}
        <div className="block md:hidden space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Link
              href="/design-wizard"
              className="p-4 bg-[#145E36] text-white rounded-2xl shadow-sm flex flex-col justify-between h-28 cursor-pointer"
            >
              <div className="flex justify-between items-start">
                <div className="p-2 bg-white/20 rounded-xl">
                  <Calculator className="h-5 w-5" />
                </div>
                <ArrowUpRight className="h-4 w-4 text-white/80" />
              </div>
              <div>
                <h4 className="text-sm font-extrabold">Design Studio</h4>
                <p className="text-[10px] text-emerald-100">Calculations & BOM</p>
              </div>
            </Link>

            <Link
              href="/projects"
              className="p-4 bg-emerald-700 text-white rounded-2xl shadow-sm flex flex-col justify-between h-28 cursor-pointer"
            >
              <div className="flex justify-between items-start">
                <div className="p-2 bg-white/20 rounded-xl">
                  <FolderKanban className="h-5 w-5" />
                </div>
                <ArrowUpRight className="h-4 w-4 text-white/80" />
              </div>
              <div>
                <h4 className="text-sm font-extrabold">Projects</h4>
                <p className="text-[10px] text-emerald-100">14 Active Projects</p>
              </div>
            </Link>

            <Link
              href="/catalog"
              className="p-4 bg-blue-700 text-white rounded-2xl shadow-sm flex flex-col justify-between h-28 cursor-pointer"
            >
              <div className="flex justify-between items-start">
                <div className="p-2 bg-white/20 rounded-xl">
                  <Package className="h-5 w-5" />
                </div>
                <ArrowUpRight className="h-4 w-4 text-white/80" />
              </div>
              <div>
                <h4 className="text-sm font-extrabold">Catalog</h4>
                <p className="text-[10px] text-blue-100">84 Inventory Items</p>
              </div>
            </Link>

            <Link
              href="/quotes"
              className="p-4 bg-slate-800 text-white rounded-2xl shadow-sm flex flex-col justify-between h-28 cursor-pointer"
            >
              <div className="flex justify-between items-start">
                <div className="p-2 bg-white/20 rounded-xl">
                  <FileText className="h-5 w-5" />
                </div>
                <ArrowUpRight className="h-4 w-4 text-white/80" />
              </div>
              <div>
                <h4 className="text-sm font-extrabold">Quotes</h4>
                <p className="text-[10px] text-slate-300">£163.4k Pipeline</p>
              </div>
            </Link>
          </div>

          {/* Mobile KPI Cards (2x2) */}
          <div className="grid grid-cols-2 gap-3">
            {stats.map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <div key={idx} className="bg-white border border-slate-200 p-3.5 rounded-2xl shadow-2xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-slate-500 uppercase">{stat.name}</span>
                    <Icon className="h-3.5 w-3.5 text-[#145E36]" />
                  </div>
                  <h3 className="text-lg font-black text-slate-900">{stat.value}</h3>
                  <span className="text-[9.5px] text-slate-500 block">{stat.change}</span>
                </div>
              );
            })}
          </div>

          {/* Mobile Active Projects List */}
          <div className="bg-white border border-slate-200 p-4 rounded-2xl space-y-3">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h3 className="text-sm font-extrabold text-slate-900">Active Commercial Projects</h3>
              <Link href="/projects" className="text-xs font-bold text-[#145E36]">View All</Link>
            </div>

            <div className="space-y-3">
              {recentProjects.map((prj) => (
                <div key={prj.id} className="bg-slate-50 border border-slate-200 p-3 rounded-xl space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="font-mono text-[11px] font-bold text-[#145E36] block">{prj.id}</span>
                      <h4 className="text-xs font-bold text-slate-900">{prj.name}</h4>
                      <p className="text-[11px] text-slate-500">{prj.customer}</p>
                    </div>
                    <span className={`px-2 py-0.5 rounded-md text-[9.5px] font-bold uppercase ${prj.statusColor}`}>
                      {prj.status}
                    </span>
                  </div>

                  <div className="flex justify-between items-center pt-2 border-t border-slate-200/60 text-xs">
                    <span className="font-mono text-[#145E36] font-bold">{prj.duty} ({prj.specs.split(' ')[3] || ''})</span>
                    <span className="font-extrabold text-emerald-700 font-mono">{prj.quote}</span>
                  </div>

                  <Link
                    href="/design-wizard"
                    className="w-full py-2 bg-[#145E36] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition"
                  >
                    Open Studio <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* DESKTOP VIEW: High-Density Layout (Shown on >= 768px) */}
        <div className="hidden md:block space-y-6">
          {/* Executive KPI Stats Bar */}
          <div className="grid grid-cols-4 gap-4">
            {stats.map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <div key={idx} className="bg-white border border-slate-200 p-5 rounded-3xl shadow-2xs space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{stat.name}</span>
                    <div className={`p-2 rounded-xl ${stat.color}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-slate-900 tracking-tight">{stat.value}</h3>
                    <span className="text-[11px] font-semibold text-slate-500 mt-0.5 block">{stat.change}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick Launch Suite (One-Click Modules) */}
          <div className="bg-white border border-slate-200 p-6 rounded-3xl shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Activity className="h-5 w-5 text-[#145E36]" /> Commercial System Launchpad
              </h3>
              <span className="text-xs text-slate-500 font-medium">Quick Access Modules</span>
            </div>

            <div className="grid grid-cols-4 gap-3">
              <Link
                href="/design-wizard"
                className="p-4 bg-slate-50 hover:bg-[#145E36]/5 border border-slate-200/90 hover:border-[#145E36]/30 rounded-2xl transition group"
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="p-2 rounded-xl bg-[#145E36]/10 text-[#145E36]">
                    <Calculator className="h-5 w-5" />
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-[#145E36] transition" />
                </div>
                <h4 className="text-sm font-bold text-slate-900 group-hover:text-[#145E36] transition">8-Step Design Studio</h4>
                <p className="text-xs text-slate-500 mt-1">Thermodynamics, heat load, equipment selection & BOM generator.</p>
              </Link>

              <Link
                href="/projects"
                className="p-4 bg-slate-50 hover:bg-emerald-50/60 border border-slate-200/90 hover:border-emerald-300 rounded-2xl transition group"
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="p-2 rounded-xl bg-emerald-100 text-emerald-800">
                    <FolderKanban className="h-5 w-5" />
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-emerald-700 transition" />
                </div>
                <h4 className="text-sm font-bold text-slate-900 group-hover:text-emerald-700 transition">Project Manager</h4>
                <p className="text-xs text-slate-500 mt-1">Track active cold room projects, revisions & engineering drawings.</p>
              </Link>

              <Link
                href="/catalog"
                className="p-4 bg-slate-50 hover:bg-blue-50/60 border border-slate-200/90 hover:border-blue-300 rounded-2xl transition group"
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="p-2 rounded-xl bg-blue-100 text-blue-800">
                    <Package className="h-5 w-5" />
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-blue-700 transition" />
                </div>
                <h4 className="text-sm font-bold text-slate-900 group-hover:text-blue-700 transition">Product Catalog</h4>
                <p className="text-xs text-slate-500 mt-1">Multi-tier pricing, inventory stock quantities & HS codes.</p>
              </Link>

              <Link
                href="/quotes"
                className="p-4 bg-slate-50 hover:bg-amber-50/60 border border-slate-200/90 hover:border-amber-300 rounded-2xl transition group"
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="p-2 rounded-xl bg-amber-100 text-amber-800">
                    <FileText className="h-5 w-5" />
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-amber-700 transition" />
                </div>
                <h4 className="text-sm font-bold text-slate-900 group-hover:text-amber-700 transition">Quotation Manager</h4>
                <p className="text-xs text-slate-500 mt-1">Review commercial proposals, PDF exports & Odoo 18 sync.</p>
              </Link>
            </div>
          </div>

          {/* Active Projects Table & Recent Engineering Activity */}
          <div className="bg-white border border-slate-200 p-6 rounded-3xl shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">Active Commercial Projects</h3>
                <p className="text-xs text-slate-500">Live projects undergoing thermodynamic engineering & commercial quotation.</p>
              </div>
              <Link
                href="/projects"
                className="text-xs font-bold text-[#145E36] hover:underline flex items-center gap-1"
              >
                View All Projects <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-700 font-bold uppercase tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">Project ID & Title</th>
                    <th className="py-3 px-4">Customer</th>
                    <th className="py-3 px-4">Room Dimensions & Temp</th>
                    <th className="py-3 px-4 text-center">Required Duty</th>
                    <th className="py-3 px-4 text-right">Quotation Value</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentProjects.map((prj) => (
                    <tr key={prj.id} className="hover:bg-slate-50 transition">
                      <td className="py-3 px-4">
                        <span className="font-mono font-bold text-[#145E36] block">{prj.id}</span>
                        <span className="font-bold text-slate-900 block mt-0.5">{prj.name}</span>
                      </td>
                      <td className="py-3 px-4 text-slate-700 font-medium">{prj.customer}</td>
                      <td className="py-3 px-4 text-slate-600 font-mono">{prj.specs}</td>
                      <td className="py-3 px-4 text-center font-bold text-[#145E36]">{prj.duty}</td>
                      <td className="py-3 px-4 text-right font-extrabold text-emerald-700 font-mono text-sm">{prj.quote}</td>
                      <td className="py-3 px-4 text-center">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${prj.statusColor}`}>
                          {prj.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Link
                          href="/design-wizard"
                          className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-[#145E36] font-bold rounded-xl transition text-xs inline-flex items-center gap-1"
                        >
                          Open Studio <ChevronRight className="h-3.5 w-3.5" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
