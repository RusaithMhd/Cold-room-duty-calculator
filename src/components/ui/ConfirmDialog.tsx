'use client';

import { useCalculatorStore } from '@/lib/store';
import { AlertTriangle, X } from 'lucide-react';

export default function ConfirmDialog() {
  const { confirmDialog } = useCalculatorStore();

  if (!confirmDialog) return null;

  return (
    <div className="fixed inset-0 z-[100000] flex items-center justify-center p-4 sm:p-6">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-950/60 backdrop-blur-md transition-opacity duration-200"
        onClick={confirmDialog.onCancel}
      />

      {/* Dialog panel */}
      <div className="relative bg-white/95 backdrop-blur-xl border border-slate-200/80 rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-scale-in">
        {/* Top gradient accent line */}
        <div className="h-1.5 w-full bg-gradient-to-r from-[#145E36] via-amber-500 to-[#3A7080]" />

        {/* Header */}
        <div className="flex items-start justify-between p-6 pb-4">
          <div className="flex items-center gap-3.5">
            <div className="h-11 w-11 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 tracking-tight">Confirm Action</h3>
              <p className="text-[12px] text-slate-500">Please review before continuing</p>
            </div>
          </div>
          <button
            onClick={confirmDialog.onCancel}
            className="text-slate-400 hover:text-slate-700 hover:bg-slate-100 p-1.5 rounded-xl transition cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 pb-6">
          <p className="text-[13.5px] text-slate-600 leading-relaxed mb-6 bg-slate-50/80 p-4 rounded-2xl border border-slate-100">
            {confirmDialog.message}
          </p>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={confirmDialog.onCancel}
              className="flex-1 h-11 rounded-xl text-[13.5px] font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition cursor-pointer active:scale-98"
            >
              Cancel
            </button>
            <button
              onClick={confirmDialog.onConfirm}
              className="flex-1 h-11 rounded-xl text-[13.5px] font-semibold text-white bg-gradient-to-r from-rose-600 to-red-700 hover:from-rose-700 hover:to-red-800 transition cursor-pointer shadow-md shadow-rose-600/20 active:scale-98"
            >
              Yes, Confirm
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
