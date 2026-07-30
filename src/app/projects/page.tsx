'use client';

import React, { useState, useEffect } from 'react';
import Navbar from '@/components/layout/Navbar';
import { useCalculatorStore } from '@/lib/store';
import {
  FolderKanban,
  Building2,
  Calendar,
  User,
  Plus,
  Search,
  Filter,
  FileText,
  Layers,
  Sparkles,
  ChevronRight,
  Trash2,
  Edit,
  ExternalLink
} from 'lucide-react';
import Link from 'next/link';

interface ProjectRecord {
  id: string;
  projectRef: string;
  name: string;
  customerName: string;
  salesEngineer: string;
  status: 'in_progress' | 'quoted' | 'won' | 'lost';
  revision: number;
  roomType: string;
  volumeM3: number;
  requiredKw: number;
  totalCostGbp: number;
  createdAt: string;
}

const INITIAL_PROJECTS: ProjectRecord[] = [
  {
    id: 'prj-1',
    projectRef: 'PRJ-2026-0001',
    name: 'Apex London Logistics Chiller Facility',
    customerName: 'Apex Cold Logistics Ltd',
    salesEngineer: 'Alex Mercer (Lead Eng)',
    status: 'quoted',
    revision: 2,
    roomType: 'Chiller (+2°C)',
    volumeM3: 142.5,
    requiredKw: 8.9,
    totalCostGbp: 34500,
    createdAt: '2026-07-29'
  },
  {
    id: 'prj-2',
    projectRef: 'PRJ-2026-0002',
    name: 'Berlin Agricultural Deep Freeze Plant',
    customerName: 'Fresh Harvest Foods GmbH',
    salesEngineer: 'Sarah Jenkins',
    status: 'in_progress',
    revision: 1,
    roomType: 'Blast Freezer (-35°C)',
    volumeM3: 210.0,
    requiredKw: 18.5,
    totalCostGbp: 78900,
    createdAt: '2026-07-28'
  },
  {
    id: 'prj-3',
    projectRef: 'PRJ-2026-0003',
    name: 'Milan Artisanal Gelato Storage',
    customerName: 'Milano Gelato Imports SRL',
    salesEngineer: 'Alex Mercer (Lead Eng)',
    status: 'won',
    revision: 3,
    roomType: 'Freezer (-20°C)',
    volumeM3: 64.0,
    requiredKw: 5.2,
    totalCostGbp: 22800,
    createdAt: '2026-07-25'
  }
];

export default function ProjectsPage() {
  const store = useCalculatorStore();
  const [mounted, setMounted] = useState(false);
  const [projects, setProjects] = useState<ProjectRecord[]>(INITIAL_PROJECTS);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setMounted(true);
  }, [store.isHydrated]);

  if (!mounted || !store.isHydrated) return null;

  const filtered = projects.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.projectRef.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.customerName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'won':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase">Won / Contract</span>;
      case 'quoted':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 uppercase">Quotation Issued</span>;
      case 'in_progress':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 uppercase">Design In Progress</span>;
      default:
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-400 uppercase">{status}</span>;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900 selection:bg-[#145E36] selection:text-white">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Header Title */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/90 backdrop-blur-xl border border-slate-200/80 p-6 rounded-3xl shadow-sm">
          <div>
            <span className="text-[#145E36] text-xs font-bold uppercase tracking-widest block mb-1">Engineering Projects</span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Project Management & Drawings</h1>
            <p className="text-sm text-slate-600 mt-1">Multi-revision engineering designs, volume calculations, and quotation history.</p>
          </div>

          <Link
            href="/design-wizard"
            className="px-5 py-2.5 bg-[#145E36] hover:bg-[#0E4226] text-white rounded-2xl text-xs font-bold flex items-center gap-2 shadow-sm transition cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Start New Project Design
          </Link>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-3.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search projects by reference, name, or customer..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-slate-200/80 rounded-2xl pl-11 pr-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-[#145E36]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-white border border-slate-200/80 rounded-2xl px-4 py-3 text-xs text-slate-800 focus:outline-none focus:border-[#145E36] font-bold"
          >
            <option value="all">All Statuses</option>
            <option value="in_progress">In Progress</option>
            <option value="quoted">Quoted</option>
            <option value="won">Won / Contract</option>
          </select>
        </div>

        {/* Projects List */}
        <div className="space-y-4">
          {filtered.map((p) => (
            <div key={p.id} className="bg-white/90 backdrop-blur-xl border border-slate-200/80 rounded-3xl p-5 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-slate-300 transition">
              <div className="space-y-1">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono font-bold text-[#145E36]">{p.projectRef}</span>
                  {getStatusBadge(p.status)}
                  <span className="text-[10px] font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full border border-slate-200">Rev {p.revision}</span>
                </div>
                <h3 className="text-base font-bold text-slate-900">{p.name}</h3>
                <p className="text-xs text-slate-600 flex items-center gap-2">
                  <span>Customer: <strong className="text-slate-800">{p.customerName}</strong></span> • 
                  <span>Engineer: <strong className="text-slate-800">{p.salesEngineer}</strong></span>
                </p>
              </div>

              <div className="flex items-center gap-6 text-xs w-full md:w-auto justify-between border-t md:border-t-0 border-slate-100 pt-3 md:pt-0">
                <div>
                  <span className="text-slate-500 block text-[10px]">Type / Capacity</span>
                  <span className="font-bold text-slate-900">{p.roomType} • {p.requiredKw} kW</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Total Est. Value</span>
                  <span className="font-bold text-emerald-700">£{p.totalCostGbp.toLocaleString()}</span>
                </div>
                <Link
                  href="/design-wizard"
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-[#145E36] border border-slate-200 rounded-xl font-bold flex items-center gap-1 transition"
                >
                  Open Design <ChevronRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
