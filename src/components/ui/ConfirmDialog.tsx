'use client';

import { useCalculatorStore } from '@/lib/store';
import { AlertTriangle, X } from 'lucide-react';

export default function ConfirmDialog() {
  const { confirmDialog } = useCalculatorStore();

  if (!confirmDialog) return null;

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={confirmDialog.onCancel}
      />

      {/* Dialog panel */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 overflow-hidden animate-scale-in">
        {/* Top accent bar */}
        <div className="h-1 w-full bg-gradient-to-r from-[#145E36] to-[#3A7080]" />

        {/* Header */}
        <div className="flex items-start justify-between p-5 pb-3">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
            </div>
            <h3 className="text-[15px] font-bold text-[#1E293B]">Confirm Action</h3>
          </div>
          <button
            onClick={confirmDialog.onCancel}
            className="text-[#94A3B8] hover:text-[#1E293B] cursor-pointer transition mt-0.5"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="px-5 pb-5">
          <p className="text-[13px] text-[#64748B] leading-relaxed mb-5">
            {confirmDialog.message}
          </p>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={confirmDialog.onCancel}
              className="flex-1 h-10 rounded-xl text-[13px] font-semibold text-[#64748B] bg-[#F1F5F9] hover:bg-[#E2E8F0] transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={confirmDialog.onConfirm}
              className="flex-1 h-10 rounded-xl text-[13px] font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] transition cursor-pointer shadow-sm"
            >
              Yes, Confirm
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
