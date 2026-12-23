import { useApp } from '../context/AppContext';
import { useWindowManager } from '../context/WindowManagerContext';
import {
  LayoutDashboard, FileText, Target,
  Map, Building2, HelpCircle, Briefcase, MessageSquare,
  BarChart3, Trophy, Sparkles, Wand2,
  History, ChevronRight
} from 'lucide-react';

const NAV_SECTIONS = [
  {
    label: 'Main',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'analytics', label: 'Analytics', icon: BarChart3 },
      { id: 'history', label: 'Analysis History', icon: History },
      { id: 'achievements', label: 'Achievements', icon: Trophy },
    ],
  },
  {
    label: 'Resume Intelligence',
    items: [
      { id: 'resume', label: 'Resume Center', icon: FileText },
      { id: 'one-click-resume', label: 'One-Click Complete Resume', icon: Wand2, badge: 'NEW' },
      { id: 'resume-maker', label: 'AI Resume Builder', icon: Sparkles },
      { id: 'skillgap', label: 'Skill Gap Analysis', icon: Target },
    ],
  },
  {
    label: 'Career Intelligence',
    items: [
      { id: 'roadmap', label: 'Learning Roadmap', icon: Map },
    ],
  },
  {
    label: 'Company Prep',
    items: [
      { id: 'companies', label: 'Dream Companies', icon: Building2 },
      { id: 'questions', label: 'Question Bank', icon: HelpCircle },
    ],
  },
  {
    label: 'Role Preparation',
    items: [
      { id: 'roles', label: 'Role Intelligence', icon: Briefcase },
      { id: 'mentor', label: 'AI Career Mentor', icon: MessageSquare, badge: 'AI' },
    ],
  },
];

const BADGE_STYLES: Record<string, string> = {
  PATENT: 'apple-glass-badge bg-purple-500/20 text-purple-300 dark:text-purple-300 light:text-purple-700 border border-purple-400/30',
  AI: 'apple-glass-badge bg-cyan-500/20 text-cyan-300 dark:text-cyan-300 light:text-cyan-700 border border-cyan-400/30',
  NEW: 'apple-glass-badge bg-emerald-500/20 text-emerald-300 dark:text-emerald-300 light:text-emerald-700 border border-emerald-400/30',
};

interface SidebarProps { open: boolean; onClose: () => void; }

export default function Sidebar({ open, onClose }: SidebarProps) {
  const { activeModule, setActiveModule, user, resumeScore, darkMode, multiWindowEnabled } = useApp();
  const { openWindow, isWindowOpen, activeWindowId, windows } = useWindowManager();
  const hasData = !!resumeScore && (resumeScore.ats > 0 || resumeScore.technical > 0);

  const handleNav = (id: string, label?: string) => {
    setActiveModule(id);
    if (multiWindowEnabled) {
      openWindow(id, label);
    }
    if (window.innerWidth < 768) onClose();
  };

  return (
    <>
      {/* Mobile overlay with Apple iOS frosted blur */}
      {open && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 md:hidden transition-opacity duration-300" 
          onClick={onClose} 
        />
      )}

      <aside 
        className={`fixed left-0 top-16 bottom-0 z-40 w-64 flex flex-col apple-glass-sidebar transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Apple Glass Specular Highlights & Surface Glow */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-r-2xl z-0">
          {/* Top-left subtle ambient light bounce */}
          <div className="absolute -top-20 -left-20 w-72 h-72 rounded-full bg-gradient-to-br from-white/[0.08] via-white/[0.02] to-transparent blur-2xl" />
          {/* Top specular hairline */}
          <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/35 to-transparent" />
          {/* Right edge hairline reflection */}
          <div className="absolute inset-y-0 right-0 w-[1px] bg-gradient-to-b from-white/20 via-white/8 to-transparent" />
        </div>

        {/* Apple Glass Profile Card */}
        <div className="p-3 border-b border-white/[0.08] dark:border-white/[0.08] light:border-black/[0.06] relative z-10">
          <div className="apple-glass-profile flex items-center gap-3 p-2.5 rounded-2xl relative overflow-hidden group">
            {/* Ambient hover sheen */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.06] to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 pointer-events-none" />

            <div className="relative flex-shrink-0">
              <div 
                className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold text-white shadow-md relative overflow-hidden" 
                style={{ 
                  background: 'linear-gradient(135deg, var(--theme-primary), var(--theme-secondary))',
                  boxShadow: '0 4px 12px rgba(var(--theme-primary-rgb), 0.35)'
                }}
              >
                <div className="absolute inset-0 rounded-xl border border-white/30" />
                {user?.name ? user.name.charAt(0).toUpperCase() : 'A'}
              </div>
              {/* Online pulse indicator */}
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-slate-900 shadow-[0_0_6px_rgba(16,185,129,0.8)]" />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <p className={`text-xs font-semibold truncate ${darkMode ? 'text-white' : 'text-slate-800'}`}>
                  {user?.name || 'Alex Johnson'}
                </p>
                <span className="inline-flex items-center px-1 py-0.2 rounded text-[8px] font-bold bg-primary-500/15 text-primary-400 border border-primary-500/25">
                  PRO
                </span>
              </div>
              <p className={`text-[10px] truncate ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                {hasData ? (user?.targetRole || 'Software Developer') : 'Setup Pending'}
              </p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-4 no-scrollbar relative z-10">
          {NAV_SECTIONS.map(section => (
            <div key={section.label} className="space-y-1">
              <div className="flex items-center justify-between px-3 mb-1">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500/90 light:text-slate-500">
                  {section.label}
                </p>
                <div className="w-5 h-[1px] bg-white/[0.06] dark:bg-white/[0.06] light:bg-black/[0.06]" />
              </div>

              <div className="space-y-0.5">
                {section.items.map(({ id, label, icon: Icon, badge }) => {
                  const isLocked = !hasData && id !== 'resume' && id !== 'resume-maker' && id !== 'history' && id !== 'roles';
                  const isRunning = multiWindowEnabled && isWindowOpen(id);
                  const activeWin = multiWindowEnabled ? windows.find(w => w.id === activeWindowId) : null;
                  const isActive = (multiWindowEnabled && activeWin ? activeWin.moduleId === id : activeModule === id) && !isLocked;

                  return (
                    <button 
                      key={id} 
                      onClick={() => handleNav(id, label)}
                      disabled={isLocked}
                      className={`apple-glass-nav w-full text-left group relative ${
                        isActive ? 'active' : ''
                      } ${isLocked ? 'opacity-40 cursor-not-allowed hover:transform-none' : ''}`}
                    >
                      {/* Apple Liquid Glass Active Indicator Bar */}
                      {isActive && (
                        <div 
                          className="absolute left-1 w-1 h-5 rounded-full"
                          style={{
                            background: 'linear-gradient(180deg, var(--theme-primary), var(--theme-secondary))',
                            boxShadow: '0 0 10px rgba(var(--theme-primary-rgb), 0.9)'
                          }}
                        />
                      )}

                      <Icon 
                        size={16} 
                        className={`flex-shrink-0 transition-transform duration-200 ${
                          isActive 
                            ? 'scale-110 text-white' 
                            : isLocked 
                              ? 'text-slate-600' 
                              : 'text-slate-400 group-hover:text-white dark:text-slate-400 dark:group-hover:text-white light:text-slate-500 light:group-hover:text-slate-900 group-hover:scale-105'
                        }`} 
                      />

                      <span className={`flex-1 truncate text-xs ${
                        isActive 
                          ? 'font-semibold text-white light:text-slate-900' 
                          : isLocked 
                            ? 'text-slate-500' 
                            : 'font-medium'
                      }`}>
                        {label}
                      </span>

                      {/* Running window indicator dot */}
                      {isRunning && !isLocked && (
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)] mr-1" title="Running Window" />
                      )}

                      {isLocked ? (
                        <span className="text-[10px] text-slate-500 font-semibold px-1 flex items-center justify-center">🔒</span>
                      ) : (
                        badge && (
                          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${BADGE_STYLES[badge] || ''}`}>
                            {badge}
                          </span>
                        )
                      )}

                      {isActive && !isLocked && (
                        <ChevronRight size={12} className="text-white/80 transition-transform group-hover:translate-x-0.5" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Apple Glass Status Footer Card */}
        <div className="p-3 border-t border-white/[0.08] dark:border-white/[0.08] light:border-black/[0.06] relative z-10">
          <div className="apple-glass-footer p-2.5 rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <div className="text-[10px]">
                <p className="font-semibold text-slate-300 dark:text-slate-300 light:text-slate-700">AI Platform</p>
                <p className="text-[9px] text-slate-400">Patent Core v2.4</p>
              </div>
            </div>
            <div className="px-2 py-0.5 rounded-md text-[9px] font-mono font-medium text-slate-400 dark:text-slate-400 light:text-slate-600 bg-white/[0.06] border border-white/[0.08]">
              ⌘K
            </div>
          </div>
        </div>

      </aside>
    </>
  );
}
