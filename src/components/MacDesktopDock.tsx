import React, { useState } from 'react';
import { useWindowManager, MODULE_REGISTRY } from '../context/WindowManagerContext';
import { useApp } from '../context/AppContext';
import {
  Minus, Maximize2, X, Layers
} from 'lucide-react';

const DOCK_APPS = [
  'dashboard',
  'resume',
  'resume-maker',
  'skillgap',
  'roadmap',
  'companies',
  'questions',
  'roles',
  'mentor',
  'analytics',
  'profile',
];

export default function MacDesktopDock() {
  const { 
    windows, 
    activeWindowId, 
    openWindow, 
    restoreWindow, 
    minimizeWindow, 
    focusWindow, 
    minimizeAllWindows, 
    restoreAllWindows,
    closeAllWindows
  } = useWindowManager();

  const { darkMode } = useApp();
  const [hoveredApp, setHoveredApp] = useState<string | null>(null);
  const [showDockActions, setShowDockActions] = useState<boolean>(false);

  const handleDockItemClick = (moduleId: string) => {
    const existing = windows.find(w => w.moduleId === moduleId);

    if (!existing) {
      // Not open yet -> open new window
      openWindow(moduleId);
      return;
    }

    if (existing.isMinimized) {
      // Minimized -> restore and bring to front
      restoreWindow(existing.id);
      return;
    }

    if (activeWindowId === existing.id) {
      // Already active in front -> minimize it!
      minimizeWindow(existing.id);
      return;
    }

    // Open but behind -> focus and bring to front
    focusWindow(existing.id);
  };

  return (
    <div 
      className="fixed bottom-3 left-1/2 -translate-x-1/2 z-[85] select-none pointer-events-auto"
      role="toolbar"
      aria-label="macOS Application Dock"
    >
      <div 
        className={`px-3 py-2 rounded-2xl border flex items-end gap-1.5 sm:gap-2 backdrop-blur-3xl transition-all shadow-2xl relative ${
          darkMode 
            ? 'bg-slate-900/75 border-white/15 text-white shadow-[0_20px_50px_rgba(0,0,0,0.8)]' 
            : 'bg-white/80 border-slate-300/80 text-slate-800 shadow-[0_20px_50px_rgba(0,0,0,0.25)]'
        }`}
        style={{
          boxShadow: '0 20px 45px -10px rgba(0, 0, 0, 0.6), inset 0 1px 1px rgba(255, 255, 255, 0.25)',
        }}
      >
        {/* Core Apps in Dock */}
        {DOCK_APPS.map(moduleId => {
          const meta = MODULE_REGISTRY[moduleId];
          if (!meta) return null;
          const Icon = meta.icon;

          const win = windows.find(w => w.moduleId === moduleId);
          const isOpen = !!win;
          const isMinimized = win?.isMinimized;
          const isActive = isOpen && activeWindowId === win?.id && !isMinimized;

          return (
            <div key={moduleId} className="relative group">
              {/* Tooltip */}
              {hoveredApp === moduleId && (
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2.5 py-1 rounded-lg text-[11px] font-semibold tracking-wide bg-slate-900/95 text-white border border-white/15 shadow-xl whitespace-nowrap z-50 pointer-events-none animate-fade-in backdrop-blur-md">
                  {meta.title.split('·')[0].trim()}
                  {isMinimized && <span className="ml-1 text-[9px] text-amber-300 font-normal">(Minimized)</span>}
                  {isActive && <span className="ml-1 text-[9px] text-emerald-400 font-normal">(Active)</span>}
                </div>
              )}

              <button
                type="button"
                onClick={() => handleDockItemClick(moduleId)}
                onMouseEnter={() => setHoveredApp(moduleId)}
                onMouseLeave={() => setHoveredApp(null)}
                aria-label={`Launch or focus ${meta.title}`}
                className={`relative w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center transition-all duration-200 transform hover:scale-125 hover:-translate-y-2 active:scale-95 ${
                  isActive 
                    ? 'shadow-glow-blue border border-primary-400/40' 
                    : isMinimized 
                      ? 'border border-amber-400/30 opacity-80 hover:opacity-100' 
                      : 'border border-white/10 hover:border-white/30'
                }`}
                style={{
                  background: isActive 
                    ? 'linear-gradient(135deg, var(--theme-primary), var(--theme-secondary))' 
                    : isMinimized
                      ? 'linear-gradient(135deg, rgba(254, 188, 46, 0.25), rgba(217, 70, 239, 0.25))'
                      : darkMode ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.04)',
                }}
              >
                <Icon 
                  size={18} 
                  className={`transition-colors ${
                    isActive 
                      ? 'text-white' 
                      : isMinimized 
                        ? 'text-amber-300' 
                        : 'text-slate-300 dark:text-slate-200 light:text-slate-700'
                  }`} 
                />

                {/* Minimized Indicator Glow */}
                {isMinimized && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-400 border border-slate-900 animate-pulse" />
                )}
              </button>

              {/* Running Indicator Dot */}
              <div className="flex justify-center mt-1 h-1">
                {isOpen && (
                  <span className={`w-1 h-1 rounded-full ${isMinimized ? 'bg-amber-400' : 'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]'}`} />
                )}
              </div>
            </div>
          );
        })}

        {/* Separator */}
        <div className="h-8 w-[1px] bg-white/15 dark:bg-white/15 light:bg-black/15 mx-1 mb-1" />

        {/* Dock Controls & Window Switcher */}
        <div className="relative group">
          {hoveredApp === 'actions' && (
            <div className="absolute bottom-full right-0 mb-2 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-900/95 text-white border border-white/15 shadow-xl whitespace-nowrap z-50 pointer-events-none">
              Desktop Management ({windows.length} Windows)
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowDockActions(!showDockActions)}
            onMouseEnter={() => setHoveredApp('actions')}
            onMouseLeave={() => setHoveredApp(null)}
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center transition-all duration-200 transform hover:scale-125 hover:-translate-y-2 active:scale-95 bg-white/5 hover:bg-white/10 border border-white/10"
            title="Desktop Window Controls"
          >
            <Layers size={18} className="text-primary-400" />
          </button>

          {/* Quick Actions Popup */}
          {showDockActions && (
            <div 
              className="absolute bottom-full right-0 mb-3 w-52 glass-card p-2 rounded-xl border border-white/15 shadow-2xl z-50 animate-fade-in"
              onMouseLeave={() => setShowDockActions(false)}
            >
              <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400 px-2 py-1 border-b border-white/5 mb-1">
                Window Management
              </p>
              <button
                type="button"
                onClick={() => {
                  minimizeAllWindows();
                  setShowDockActions(false);
                }}
                className="w-full text-left px-2.5 py-1.5 text-xs text-slate-300 hover:text-white hover:bg-white/10 rounded-lg flex items-center justify-between transition"
              >
                <span>Minimize All</span>
                <Minus size={12} className="text-amber-400" />
              </button>
              <button
                type="button"
                onClick={() => {
                  restoreAllWindows();
                  setShowDockActions(false);
                }}
                className="w-full text-left px-2.5 py-1.5 text-xs text-slate-300 hover:text-white hover:bg-white/10 rounded-lg flex items-center justify-between transition"
              >
                <span>Restore All</span>
                <Maximize2 size={12} className="text-emerald-400" />
              </button>
              <button
                type="button"
                onClick={() => {
                  closeAllWindows();
                  setShowDockActions(false);
                }}
                className="w-full text-left px-2.5 py-1.5 text-xs text-red-400 hover:bg-red-500/10 rounded-lg flex items-center justify-between transition font-semibold"
              >
                <span>Close All Windows</span>
                <X size={12} />
              </button>
            </div>
          )}

          {/* Badge showing total open windows */}
          <div className="flex justify-center mt-1 h-1">
            {windows.length > 0 && (
              <span className="text-[9px] font-mono text-slate-400 font-bold -mt-0.5">
                {windows.length}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
