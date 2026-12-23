import React from 'react';
import { useApp } from '../context/AppContext';
import { Info, AlertTriangle, CheckCircle2, X } from 'lucide-react';

export default function WindowNotification() {
  const { windowNotice, dismissWindowNotice, darkMode } = useApp();

  if (!windowNotice) return null;

  const iconMap = {
    info: <Info size={18} className="text-blue-400 flex-shrink-0" />,
    warning: <AlertTriangle size={18} className="text-amber-400 flex-shrink-0" />,
    success: <CheckCircle2 size={18} className="text-emerald-400 flex-shrink-0" />,
  };

  const borderGlowMap = {
    info: 'border-blue-500/30 shadow-[0_10px_30px_rgba(59,130,246,0.15)]',
    warning: 'border-amber-500/30 shadow-[0_10px_30px_rgba(245,158,11,0.15)]',
    success: 'border-emerald-500/30 shadow-[0_10px_30px_rgba(16,185,129,0.15)]',
  };

  return (
    <div className="fixed top-20 right-6 z-[100] max-w-sm animate-slide-down">
      <div 
        className={`p-4 rounded-2xl border backdrop-blur-xl transition-all duration-300 flex items-start gap-3 ${
          darkMode ? 'bg-slate-900/90 text-white' : 'bg-white/95 text-slate-800'
        } ${borderGlowMap[windowNotice.type]}`}
        role="alert"
        aria-live="polite"
      >
        <div className="pt-0.5">
          {iconMap[windowNotice.type]}
        </div>

        <div className="flex-1 min-w-0">
          <h4 className="text-xs font-bold tracking-tight">
            {windowNotice.title}
          </h4>
          <p className="text-xs text-slate-400 dark:text-slate-400 light:text-slate-600 mt-0.5 leading-relaxed">
            {windowNotice.message}
          </p>
        </div>

        <button
          type="button"
          onClick={dismissWindowNotice}
          className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition"
          aria-label="Dismiss notification"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}
