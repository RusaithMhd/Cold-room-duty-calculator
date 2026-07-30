'use client';

import { useCalculatorStore } from '@/lib/store';
import { CheckCircle2, AlertCircle, Info, X, Sparkles } from 'lucide-react';

export default function ToastContainer() {
  const { toasts, removeToast } = useCalculatorStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 z-[99999] flex flex-col gap-3 sm:max-w-[400px] w-auto pointer-events-none">
      {toasts.map((toast) => {
        const config = {
          success: {
            icon: <CheckCircle2 className="h-5 w-5 text-emerald-600" />,
            badgeBg: 'bg-emerald-500/10 text-emerald-700 border-emerald-200/60',
            borderColor: 'border-emerald-500/30',
            glow: 'shadow-emerald-900/5',
            accentBar: 'bg-emerald-500',
          },
          error: {
            icon: <AlertCircle className="h-5 w-5 text-rose-600" />,
            badgeBg: 'bg-rose-500/10 text-rose-700 border-rose-200/60',
            borderColor: 'border-rose-500/30',
            glow: 'shadow-rose-900/5',
            accentBar: 'bg-rose-500',
          },
          info: {
            icon: <Info className="h-5 w-5 text-sky-600" />,
            badgeBg: 'bg-sky-500/10 text-sky-700 border-sky-200/60',
            borderColor: 'border-sky-500/30',
            glow: 'shadow-sky-900/5',
            accentBar: 'bg-sky-500',
          },
        }[toast.type];

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto relative overflow-hidden bg-white/95 backdrop-blur-xl border ${config.borderColor} shadow-xl ${config.glow} rounded-2xl p-4 transition-all duration-300 animate-slide-in flex items-start justify-between gap-3`}
          >
            {/* Left Status Accent Indicator */}
            <div className={`absolute top-0 left-0 bottom-0 w-1 ${config.accentBar}`} />

            <div className="flex items-start gap-3 pl-1.5 min-w-0">
              <div className={`p-2 rounded-xl border ${config.badgeBg} shrink-0 mt-0.5`}>
                {config.icon}
              </div>
              <div className="min-w-0 pt-0.5">
                <p className="text-[13px] font-semibold text-slate-800 leading-snug break-words">
                  {toast.message}
                </p>
              </div>
            </div>

            <button
              onClick={() => removeToast(toast.id)}
              className="text-slate-400 hover:text-slate-700 hover:bg-slate-100 p-1.5 rounded-xl transition cursor-pointer shrink-0"
              aria-label="Close notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
