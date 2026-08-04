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
  ExternalLink,
  Kanban,
  List,
  CheckCircle2,
  Clock,
  TrendingUp,
  X,
  MapPin,
  Thermometer,
  Zap,
  Tag
} from 'lucide-react';
import Link from 'next/link';

export interface ProjectRecord {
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
  location?: string;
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
    location: 'London Heathrow, UK',
    createdAt: '2026-07-29'
  },
  {
    id: 'prj-2',
    projectRef: 'PRJ-2026-0002',
    name: 'Fresh Harvest Deep Freeze Plant',
    customerName: 'Fresh Harvest Foods GmbH',
    salesEngineer: 'Sarah Jenkins',
    status: 'in_progress',
    revision: 1,
    roomType: 'Blast Freezer (-35°C)',
    volumeM3: 210.0,
    requiredKw: 18.5,
    totalCostGbp: 78900,
    location: 'Manchester Distribution Hub',
    createdAt: '2026-07-28'
  },
  {
    id: 'prj-3',
    projectRef: 'PRJ-2026-0003',
    name: 'Milan Artisanal Gelato Cold Store',
    customerName: 'Milano Gelato Imports SRL',
    salesEngineer: 'Alex Mercer (Lead Eng)',
    status: 'won',
    revision: 3,
    roomType: 'Freezer (-20°C)',
    volumeM3: 64.0,
    requiredKw: 5.2,
    totalCostGbp: 22800,
    location: 'Birmingham Cold Logistics',
    createdAt: '2026-07-25'
  },
  {
    id: 'prj-4',
    projectRef: 'PRJ-2026-0004',
    name: 'Seafood Processing & Holding Facility',
    customerName: 'Atlantic Catch Co',
    salesEngineer: 'David Ross',
    status: 'in_progress',
    revision: 1,
    roomType: 'Dual Temp (+4°C / -18°C)',
    volumeM3: 180.0,
    requiredKw: 14.2,
    totalCostGbp: 52400,
    location: 'Grimsby Port Industrial Park',
    createdAt: '2026-07-24'
  },
  {
    id: 'prj-5',
    projectRef: 'PRJ-2026-0005',
    name: 'Pharmaceutical Vaccine Cold Vault',
    customerName: 'BioMed Logistics UK',
    salesEngineer: 'Sarah Jenkins',
    status: 'won',
    revision: 2,
    roomType: 'Precision Chiller (+5°C ±0.5)',
    volumeM3: 95.0,
    requiredKw: 7.8,
    totalCostGbp: 41200,
    location: 'Cambridge Science Park',
    createdAt: '2026-07-20'
  }
];

export default function ProjectsPage() {
  const store = useCalculatorStore();
  const [mounted, setMounted] = useState(false);
  const [projects, setProjects] = useState<ProjectRecord[]>(INITIAL_PROJECTS);
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectRecord | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    customerName: '',
    salesEngineer: 'Alex Mercer (Lead Eng)',
    status: 'in_progress' as ProjectRecord['status'],
    roomType: 'Chiller (+2°C)',
    volumeM3: '120',
    requiredKw: '8.5',
    totalCostGbp: '25000',
    location: 'London, UK'
  });

  useEffect(() => {
    setMounted(true);
    // Load local storage if available
    const saved = localStorage.getItem('coldco_projects_suite');
    if (saved) {
      try {
        setProjects(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse projects from storage', e);
      }
    }
  }, [store.isHydrated]);

  const saveProjectsToStorage = (updated: ProjectRecord[]) => {
    setProjects(updated);
    localStorage.setItem('coldco_projects_suite', JSON.stringify(updated));
  };

  if (!mounted || !store.isHydrated) return null;

  const filtered = projects.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.projectRef.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.salesEngineer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Financial Metrics Summary
  const totalProjects = projects.length;
  const totalPipelineGbp = projects.reduce((acc, p) => acc + p.totalCostGbp, 0);
  const wonGbp = projects.filter(p => p.status === 'won').reduce((acc, p) => acc + p.totalCostGbp, 0);
  const quotedGbp = projects.filter(p => p.status === 'quoted').reduce((acc, p) => acc + p.totalCostGbp, 0);

  const handleOpenAddModal = () => {
    setEditingProject(null);
    setFormData({
      name: '',
      customerName: '',
      salesEngineer: 'Alex Mercer (Lead Eng)',
      status: 'in_progress',
      roomType: 'Chiller (+2°C)',
      volumeM3: '120',
      requiredKw: '8.5',
      totalCostGbp: '28500',
      location: 'London, UK'
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (p: ProjectRecord) => {
    setEditingProject(p);
    setFormData({
      name: p.name,
      customerName: p.customerName,
      salesEngineer: p.salesEngineer,
      status: p.status,
      roomType: p.roomType,
      volumeM3: String(p.volumeM3),
      requiredKw: String(p.requiredKw),
      totalCostGbp: String(p.totalCostGbp),
      location: p.location || ''
    });
    setIsModalOpen(true);
  };

  const handleSaveProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingProject) {
      // Edit existing
      const updated = projects.map(p => {
        if (p.id === editingProject.id) {
          return {
            ...p,
            name: formData.name,
            customerName: formData.customerName,
            salesEngineer: formData.salesEngineer,
            status: formData.status,
            roomType: formData.roomType,
            volumeM3: Number(formData.volumeM3) || 100,
            requiredKw: Number(formData.requiredKw) || 5,
            totalCostGbp: Number(formData.totalCostGbp) || 20000,
            location: formData.location,
            revision: p.revision + 1
          };
        }
        return p;
      });
      saveProjectsToStorage(updated);
      store.addToast('Project details updated successfully!', 'success');
    } else {
      // Create new
      const nextId = `prj-${Date.now()}`;
      const nextRef = `PRJ-2026-000${projects.length + 1}`;
      const newRecord: ProjectRecord = {
        id: nextId,
        projectRef: nextRef,
        name: formData.name,
        customerName: formData.customerName,
        salesEngineer: formData.salesEngineer,
        status: formData.status,
        revision: 1,
        roomType: formData.roomType,
        volumeM3: Number(formData.volumeM3) || 120,
        requiredKw: Number(formData.requiredKw) || 8.5,
        totalCostGbp: Number(formData.totalCostGbp) || 28500,
        location: formData.location,
        createdAt: new Date().toISOString().split('T')[0]
      };
      saveProjectsToStorage([newRecord, ...projects]);
      store.addToast('New project created successfully!', 'success');
    }
    setIsModalOpen(false);
  };

  const handleDeleteProject = (id: string) => {
    if (confirm('Are you sure you want to delete this engineering project?')) {
      const updated = projects.filter(p => p.id !== id);
      saveProjectsToStorage(updated);
      store.addToast('Project deleted', 'info');
    }
  };

  const getStatusBadge = (status: ProjectRecord['status']) => {
    switch (status) {
      case 'won':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800 border border-emerald-300 uppercase tracking-wider">Contract Won</span>;
      case 'quoted':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-blue-100 text-blue-800 border border-blue-300 uppercase tracking-wider">Quotation Issued</span>;
      case 'in_progress':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-800 border border-amber-300 uppercase tracking-wider">In Design Phase</span>;
      case 'lost':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-rose-100 text-rose-800 border border-rose-300 uppercase tracking-wider">Closed / Lost</span>;
      default:
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-slate-100 text-slate-700 uppercase">{status}</span>;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900 selection:bg-[#145E36] selection:text-white pb-20">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Header Title Bar */}
        <div className="bg-white border border-slate-200/80 p-5 sm:p-6 rounded-3xl shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-extrabold uppercase text-[#145E36] bg-[#145E36]/10 px-2 py-0.5 rounded-md border border-[#145E36]/20">
                Enterprise CPQ & Design Suite
              </span>
              <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                Live Portfolio
              </span>
            </div>
            <h1 className="text-xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1">
              Project Management & Technical Workspace
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Manage multi-room cold storage projects, thermal load calculations, engineering revisions, and quotations.
            </p>
          </div>

          <div className="flex items-center gap-2.5 w-full md:w-auto">
            <button
              onClick={handleOpenAddModal}
              className="w-full md:w-auto px-5 py-2.5 bg-[#145E36] hover:bg-[#0E4226] text-white rounded-2xl text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Start New Project
            </button>
          </div>
        </div>

        {/* Financial & Pipeline Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200/80 p-4 rounded-2xl shadow-xs flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#145E36]/10 text-[#145E36] flex items-center justify-center font-black">
              <FolderKanban className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase text-slate-400 block">Total Active Projects</span>
              <span className="text-xl font-black text-slate-900 font-mono">{totalProjects} Projects</span>
            </div>
          </div>

          <div className="bg-white border border-slate-200/80 p-4 rounded-2xl shadow-xs flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center font-black">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase text-slate-400 block">Total Pipeline Value</span>
              <span className="text-xl font-black text-slate-900 font-mono">£{totalPipelineGbp.toLocaleString()}</span>
            </div>
          </div>

          <div className="bg-white border border-slate-200/80 p-4 rounded-2xl shadow-xs flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-black">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase text-slate-400 block">Contracted / Won</span>
              <span className="text-xl font-black text-emerald-800 font-mono">£{wonGbp.toLocaleString()}</span>
            </div>
          </div>

          <div className="bg-white border border-slate-200/80 p-4 rounded-2xl shadow-xs flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center font-black">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase text-slate-400 block">Active Proposals Issued</span>
              <span className="text-xl font-black text-amber-800 font-mono">£{quotedGbp.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Filter & View Switcher Bar */}
        <div className="bg-white border border-slate-200/80 p-3 rounded-2xl shadow-xs flex flex-col sm:flex-row gap-3 justify-between items-stretch sm:items-center">
          <div className="flex flex-col sm:flex-row items-center gap-3 flex-1">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search by ref, project name, customer..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200/80 rounded-xl pl-10 pr-3 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:border-[#145E36]"
              />
            </div>

            <div className="flex items-center gap-1.5 w-full sm:w-auto">
              <Filter className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#145E36] cursor-pointer w-full sm:w-auto"
              >
                <option value="all">All Stages & Statuses</option>
                <option value="in_progress">In Design Phase</option>
                <option value="quoted">Quotation Issued</option>
                <option value="won">Contract Won</option>
                <option value="lost">Closed / Lost</option>
              </select>
            </div>
          </div>

          {/* View Mode Toggle: List vs Kanban */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl shrink-0 self-end sm:self-auto">
            <button
              onClick={() => setViewMode('list')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-white text-[#145E36] shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <List className="h-3.5 w-3.5" /> List View
            </button>
            <button
              onClick={() => setViewMode('kanban')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                viewMode === 'kanban'
                  ? 'bg-white text-[#145E36] shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Kanban className="h-3.5 w-3.5" /> Kanban Board
            </button>
          </div>
        </div>

        {/* View Mode 1: List View */}
        {viewMode === 'list' && (
          <div className="space-y-3">
            {filtered.length === 0 ? (
              <div className="bg-white border border-slate-200/80 rounded-3xl p-12 text-center text-slate-400 text-xs font-bold">
                No projects matched your current search filters.
              </div>
            ) : (
              filtered.map((p) => (
                <div
                  key={p.id}
                  className="bg-white border border-slate-200/80 rounded-3xl p-5 shadow-xs hover:border-[#145E36]/40 transition space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-black text-[#145E36] bg-[#145E36]/10 px-2.5 py-1 rounded-lg border border-[#145E36]/20">
                        {p.projectRef}
                      </span>
                      {getStatusBadge(p.status)}
                      <span className="text-[10px] font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md border border-slate-200">
                        Rev {p.revision}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-auto">
                      <button
                        onClick={() => handleOpenEditModal(p)}
                        className="px-3 py-1 text-[11px] font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg flex items-center gap-1 transition cursor-pointer"
                      >
                        <Edit className="h-3 w-3" /> Edit Details
                      </button>
                      <button
                        onClick={() => handleDeleteProject(p.id)}
                        className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                        title="Delete Project"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                    <div className="space-y-1">
                      <h3 className="text-base font-black text-slate-900">{p.name}</h3>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 font-medium">
                        <span className="flex items-center gap-1">
                          <Building2 className="h-3.5 w-3.5 text-slate-400" />
                          <strong className="text-slate-800">{p.customerName}</strong>
                        </span>
                        {p.location && (
                          <span className="flex items-center gap-1 text-slate-500">
                            <MapPin className="h-3.5 w-3.5 text-slate-400" /> {p.location}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-3 rounded-2xl border border-slate-100">
                      <div>
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">Room Specification</span>
                        <span className="font-extrabold text-slate-900 block truncate">{p.roomType}</span>
                        <span className="text-[11px] font-mono text-slate-500">{p.volumeM3} m³</span>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">Required Capacity</span>
                        <span className="font-extrabold text-slate-900 block">{p.requiredKw} kW</span>
                        <span className="text-[11px] text-slate-500">Lead: {p.salesEngineer.split(' ')[0]}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between md:justify-end gap-4 border-t md:border-t-0 border-slate-100 pt-2 md:pt-0">
                      <div>
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">Project Estimate</span>
                        <span className="text-lg font-black text-[#145E36] font-mono">
                          £{p.totalCostGbp.toLocaleString()}
                        </span>
                      </div>

                      <Link
                        href="/design-wizard"
                        className="px-4 py-2 bg-[#145E36] hover:bg-[#0E4226] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shadow-xs"
                      >
                        Open Workspace <ChevronRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* View Mode 2: Kanban Board View */}
        {viewMode === 'kanban' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 overflow-x-auto pb-4">
            {/* Column 1: In Design Phase */}
            <div className="bg-slate-100/80 border border-slate-200 rounded-3xl p-4 space-y-3 min-w-[280px]">
              <div className="flex items-center justify-between border-b border-slate-200/80 pb-2.5">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-amber-500"></span>
                  <h3 className="font-extrabold text-xs text-slate-800 uppercase tracking-wider">In Design Phase</h3>
                </div>
                <span className="text-xs font-black text-slate-500 bg-white px-2 py-0.5 rounded-lg border border-slate-200">
                  {filtered.filter(p => p.status === 'in_progress').length}
                </span>
              </div>

              <div className="space-y-3">
                {filtered.filter(p => p.status === 'in_progress').map(p => (
                  <div key={p.id} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-2.5 hover:border-[#145E36]/40 transition">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] font-bold text-[#145E36] bg-[#145E36]/10 px-2 py-0.5 rounded">
                        {p.projectRef}
                      </span>
                      <span className="text-[10px] font-bold text-slate-500">Rev {p.revision}</span>
                    </div>

                    <div>
                      <h4 className="font-extrabold text-xs text-slate-900 leading-snug">{p.name}</h4>
                      <span className="text-[11px] font-bold text-slate-500 block mt-0.5">{p.customerName}</span>
                    </div>

                    <div className="text-[11px] bg-slate-50 p-2 rounded-xl border border-slate-100 flex items-center justify-between font-mono">
                      <span>{p.roomType}</span>
                      <strong className="text-[#145E36]">£{p.totalCostGbp.toLocaleString()}</strong>
                    </div>

                    <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                      <span className="text-[10px] text-slate-400 font-medium">{p.salesEngineer}</span>
                      <button
                        onClick={() => handleOpenEditModal(p)}
                        className="text-xs font-bold text-[#145E36] hover:underline cursor-pointer"
                      >
                        Edit →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Column 2: Quotation Issued */}
            <div className="bg-slate-100/80 border border-slate-200 rounded-3xl p-4 space-y-3 min-w-[280px]">
              <div className="flex items-center justify-between border-b border-slate-200/80 pb-2.5">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-blue-500"></span>
                  <h3 className="font-extrabold text-xs text-slate-800 uppercase tracking-wider">Quotation Issued</h3>
                </div>
                <span className="text-xs font-black text-slate-500 bg-white px-2 py-0.5 rounded-lg border border-slate-200">
                  {filtered.filter(p => p.status === 'quoted').length}
                </span>
              </div>

              <div className="space-y-3">
                {filtered.filter(p => p.status === 'quoted').map(p => (
                  <div key={p.id} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-2.5 hover:border-[#145E36]/40 transition">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] font-bold text-[#145E36] bg-[#145E36]/10 px-2 py-0.5 rounded">
                        {p.projectRef}
                      </span>
                      <span className="text-[10px] font-bold text-slate-500">Rev {p.revision}</span>
                    </div>

                    <div>
                      <h4 className="font-extrabold text-xs text-slate-900 leading-snug">{p.name}</h4>
                      <span className="text-[11px] font-bold text-slate-500 block mt-0.5">{p.customerName}</span>
                    </div>

                    <div className="text-[11px] bg-slate-50 p-2 rounded-xl border border-slate-100 flex items-center justify-between font-mono">
                      <span>{p.roomType}</span>
                      <strong className="text-[#145E36]">£{p.totalCostGbp.toLocaleString()}</strong>
                    </div>

                    <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                      <span className="text-[10px] text-slate-400 font-medium">{p.salesEngineer}</span>
                      <button
                        onClick={() => handleOpenEditModal(p)}
                        className="text-xs font-bold text-[#145E36] hover:underline cursor-pointer"
                      >
                        Edit →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Column 3: Contract Won */}
            <div className="bg-slate-100/80 border border-slate-200 rounded-3xl p-4 space-y-3 min-w-[280px]">
              <div className="flex items-center justify-between border-b border-slate-200/80 pb-2.5">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
                  <h3 className="font-extrabold text-xs text-slate-800 uppercase tracking-wider">Contract Won</h3>
                </div>
                <span className="text-xs font-black text-slate-500 bg-white px-2 py-0.5 rounded-lg border border-slate-200">
                  {filtered.filter(p => p.status === 'won').length}
                </span>
              </div>

              <div className="space-y-3">
                {filtered.filter(p => p.status === 'won').map(p => (
                  <div key={p.id} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-2.5 border-l-4 border-l-emerald-500 hover:border-[#145E36]/40 transition">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] font-bold text-[#145E36] bg-[#145E36]/10 px-2 py-0.5 rounded">
                        {p.projectRef}
                      </span>
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">Won</span>
                    </div>

                    <div>
                      <h4 className="font-extrabold text-xs text-slate-900 leading-snug">{p.name}</h4>
                      <span className="text-[11px] font-bold text-slate-500 block mt-0.5">{p.customerName}</span>
                    </div>

                    <div className="text-[11px] bg-slate-50 p-2 rounded-xl border border-slate-100 flex items-center justify-between font-mono">
                      <span>{p.roomType}</span>
                      <strong className="text-[#145E36]">£{p.totalCostGbp.toLocaleString()}</strong>
                    </div>

                    <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                      <span className="text-[10px] text-slate-400 font-medium">{p.salesEngineer}</span>
                      <button
                        onClick={() => handleOpenEditModal(p)}
                        className="text-xs font-bold text-[#145E36] hover:underline cursor-pointer"
                      >
                        Edit →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Project Modal: Create & Edit */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-2xl max-w-lg w-full space-y-5 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-black uppercase text-[#145E36]">Portfolio Manager</span>
                <h3 className="text-lg font-black text-slate-900">
                  {editingProject ? `Edit Project (${editingProject.projectRef})` : 'Start New Project'}
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProject} className="space-y-3.5 text-xs">
              <div>
                <label className="text-slate-700 font-bold block mb-1">Project Name</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. London Logistics Cold Storage"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-900 font-bold focus:bg-white focus:outline-none focus:border-[#145E36]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-700 font-bold block mb-1">Customer / Client</label>
                  <input
                    required
                    type="text"
                    placeholder="Apex Cold Logistics Ltd"
                    value={formData.customerName}
                    onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-900 font-bold focus:bg-white focus:outline-none focus:border-[#145E36]"
                  />
                </div>
                <div>
                  <label className="text-slate-700 font-bold block mb-1">Sales Lead Engineer</label>
                  <input
                    required
                    type="text"
                    value={formData.salesEngineer}
                    onChange={(e) => setFormData({ ...formData, salesEngineer: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-900 font-bold focus:bg-white focus:outline-none focus:border-[#145E36]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-700 font-bold block mb-1">Project Stage / Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-900 font-bold focus:bg-white focus:outline-none focus:border-[#145E36] cursor-pointer"
                  >
                    <option value="in_progress">In Design Phase</option>
                    <option value="quoted">Quotation Issued</option>
                    <option value="won">Contract Won</option>
                    <option value="lost">Closed / Lost</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-700 font-bold block mb-1">Application Type</label>
                  <input
                    required
                    type="text"
                    placeholder="Chiller (+2°C)"
                    value={formData.roomType}
                    onChange={(e) => setFormData({ ...formData, roomType: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-900 font-bold focus:bg-white focus:outline-none focus:border-[#145E36]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-slate-700 font-bold block mb-1">Volume (m³)</label>
                  <input
                    type="number"
                    value={formData.volumeM3}
                    onChange={(e) => setFormData({ ...formData, volumeM3: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 font-mono font-bold focus:bg-white focus:outline-none focus:border-[#145E36]"
                  />
                </div>
                <div>
                  <label className="text-slate-700 font-bold block mb-1">Duty (kW)</label>
                  <input
                    type="number"
                    value={formData.requiredKw}
                    onChange={(e) => setFormData({ ...formData, requiredKw: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 font-mono font-bold focus:bg-white focus:outline-none focus:border-[#145E36]"
                  />
                </div>
                <div>
                  <label className="text-slate-700 font-bold block mb-1">Value (£)</label>
                  <input
                    type="number"
                    value={formData.totalCostGbp}
                    onChange={(e) => setFormData({ ...formData, totalCostGbp: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 font-mono font-bold focus:bg-white focus:outline-none focus:border-[#145E36]"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-700 font-bold block mb-1">Site Location</label>
                <input
                  type="text"
                  placeholder="e.g. London Heathrow, UK"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-900 font-bold focus:bg-white focus:outline-none focus:border-[#145E36]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-[#145E36] hover:bg-[#0E4226] rounded-xl shadow-xs transition cursor-pointer"
                >
                  {editingProject ? 'Save Changes' : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
