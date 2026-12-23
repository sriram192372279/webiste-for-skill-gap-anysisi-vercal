import React from 'react';
import { useApp } from '../context/AppContext';
import { Zap, Maximize2 } from 'lucide-react';

export default function MinimizedDock() {
  const { isMinimized, restoreApp, activeModule, darkMode } = useApp();

  if (!isMinimized) return null;

  const moduleDisplayNames: Record<string, string> = {
    dashboard: 'Dashboard',
    resume: 'Resume Center',
    skillgap: 'Skill Gap Analysis',
    roadmap: 'Learning Roadmap',
    companies: 'Dream Companies',
    questions: 'Question Bank',
    roles: 'Role Intelligence',
    mentor: 'AI Career Mentor',
    achievements: 'Achievements',
    analytics: 'Analytics',
    history: 'Analysis History',
    reports: 'Reports',
    admin: 'Admin Console',
    'resume-maker': 'AI Resume Builder',
    settings: 'Settings & Profile',
    profile: 'Profile',
  };

  const currentModuleName = moduleDisplayNames[activeModule] || 'Dashboard';

  return (
    <>
      {/* Dimmed Ambient Backdrop (click to restore) */}
      <div
        onClick={restoreApp}
        className="fixed inset-0 z-40 bg-black/60 backdrop-blur-md transition-opacity duration-300 flex flex-col items-center justify-center p-4 cursor-pointer select-none animate-fade-in"
        title="Click anywhere to restore workspace"
        role="button"
        tabIndex={0}
        aria-label="Application minimized backdrop. Click to restore."
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            restoreApp();
          }
        }}
      >
        <div className="text-center space-y-3 pointer-events-none">
          <div className="w-14 h-14 rounded-2xl mx-auto flex items-center justify-center shadow-glow-blue animate-pulse-slow" style={{ background: 'linear-gradient(135deg, var(--theme-primary), var(--theme-secondary))' }}>
            <Zap size={28} className="text-white" />
          </div>
          <p className="text-base font-semibold text-white tracking-wide">Workspace Minimized</p>
          <p className="text-xs text-slate-400">Click anywhere or press <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-white font-mono text-[10px] border border-white/20">Esc</kbd> to restore view</p>
        </div>
      </div>

      {/* Floating macOS Minimized Dock Capsule */}
      <div 
        className="fixed bottom-6 right-6 z-50 animate-slide-up select-none"
        role="dialog"
        aria-label="Minimized Application Dock"
      >
        <div 
          onClick={restoreApp}
          className={`p-3.5 pr-4 rounded-2xl border transition-all duration-300 shadow-2xl flex items-center gap-4 cursor-pointer group hover:scale-[1.02] ${
            darkMode 
              ? 'bg-slate-900/90 border-white/15 text-white shadow-[0_20px_50px_rgba(0,0,0,0.8)] backdrop-blur-2xl' 
              : 'bg-white/90 border-black/10 text-slate-900 shadow-[0_20px_50px_rgba(0,0,0,0.2)] backdrop-blur-2xl'
          }`}
          style={{
            boxShadow: '0 20px 40px -10px rgba(0, 0, 0, 0.5), inset 0 1px 1px rgba(255, 255, 255, 0.15)',
          }}
        >
          {/* Traffic Lights Mini Accent */}
          <div className="flex items-center gap-1.5 pl-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F57] border border-[#E0443E]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#FEBC2E] border border-[#DFA123] animate-pulse" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#28C840] border border-[#1BAC2C]" />
          </div>

          <div className="h-6 w-[1px] bg-white/10" />

          {/* Brand Icon */}
          <div 
            className="w-8 h-8 rounded-xl flex items-center justify-center text-white shadow-md flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, var(--theme-primary), var(--theme-secondary))' }}
          >
            <Zap size={16} />
          </div>

          {/* Module & Info */}
          <div className="min-w-0 pr-1">
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-sm tracking-tight gradient-text">
                PDD Final App
              </span>
              <span className="px-1.5 py-0.5 rounded text-[9px] font-semibold bg-primary-500/15 text-primary-300 border border-primary-500/25">
                MINIMIZED
              </span>
            </div>
            <p className="text-xs text-slate-400 truncate max-w-[140px] sm:max-w-[200px]">
              {currentModuleName}
            </p>
          </div>

          {/* Restore Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              restoreApp();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-white transition-all transform group-hover:scale-105 active:scale-95"
            style={{
              background: 'linear-gradient(135deg, var(--theme-primary), var(--theme-secondary))',
              boxShadow: '0 4px 14px rgba(var(--theme-primary-rgb), 0.4)',
            }}
          >
            <Maximize2 size={13} />
            <span>Restore</span>
          </button>
        </div>
      </div>
    </>
  );
}
