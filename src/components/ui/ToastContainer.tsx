'use client';

import { useCalculatorStore } from '@/lib/store';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export default function ToastContainer() {
  const { toasts, removeToast } = useCalculatorStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[9999] flex flex-col gap-2.5 max-w-sm w-full">
      {toasts.map((toast) => {
        const icons = {
          success: <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />,
          error: <AlertCircle className="h-5 w-5 text-rose-600 shrink-0" />,
          info: <Info className="h-5 w-5 text-sky-600 shrink-0" />,
        };

        const bgColors = {
          success: 'bg-[#ECFDF5] border-emerald-200 text-emerald-800',
          error: 'bg-[#FEF2F2] border-rose-200 text-rose-800',
          info: 'bg-[#F0F9FF] border-sky-200 text-sky-800',
        };

        return (
          <div
            key={toast.id}
            className={`flex items-start justify-between gap-3 p-4 rounded-xl border shadow-lg animate-slide-in ${bgColors[toast.type]}`}
          >
            <div className="flex gap-2.5">
              {icons[toast.type]}
              <span className="text-[13px] font-semibold leading-relaxed">{toast.message}</span>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-[#64748B] hover:text-[#1E293B] shrink-0 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
