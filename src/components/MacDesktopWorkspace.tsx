import React, { useState, useEffect } from 'react';
import { useWindowManager } from '../context/WindowManagerContext';
import MacFloatingWindow from './MacFloatingWindow';
import MacDesktopDock from './MacDesktopDock';

import Dashboard from '../pages/Dashboard';
import ResumePage from '../pages/ResumePage';
import SkillGapPage from '../pages/SkillGapPage';
import RoadmapPage from '../pages/RoadmapPage';
import CompaniesPage from '../pages/CompaniesPage';
import QuestionsPage from '../pages/QuestionsPage';
import RolesPage from '../pages/RolesPage';
import MentorPage from '../pages/MentorPage';
import AchievementsPage from '../pages/AchievementsPage';
import AnalyticsPage from '../pages/AnalyticsPage';
import ReportsPage from '../pages/ReportsPage';
import HistoryPage from '../pages/HistoryPage';
import AdminPage from '../pages/AdminPage';
import ResumeMakerPage from '../pages/ResumeMakerPage';
import ProfilePage from '../pages/ProfilePage';

export const DESKTOP_MODULE_MAP: Record<string, React.ComponentType> = {
  dashboard: Dashboard,
  resume: ResumePage,
  skillgap: SkillGapPage,
  roadmap: RoadmapPage,
  companies: CompaniesPage,
  questions: QuestionsPage,
  roles: RolesPage,
  mentor: MentorPage,
  achievements: AchievementsPage,
  analytics: AnalyticsPage,
  reports: ReportsPage,
  history: HistoryPage,
  admin: AdminPage,
  'resume-maker': ResumeMakerPage,
  profile: ProfilePage,
  settings: ProfilePage,
};

export default function MacDesktopWorkspace() {
  const { windows, activeWindowId, openWindow } = useWindowManager();
  const [isMobile, setIsMobile] = useState<boolean>(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const openWindows = windows.filter(w => !w.isMinimized);

  // Mobile layout fallback: renders the active window full-screen
  if (isMobile) {
    const activeWindow = windows.find(w => w.id === activeWindowId) || openWindows[0];
    const ActiveComp = activeWindow ? (DESKTOP_MODULE_MAP[activeWindow.moduleId] || Dashboard) : Dashboard;

    return (
      <div className="flex-1 flex flex-col pt-16 pb-20 px-3 relative z-10 overflow-y-auto">
        <div className="glass-card rounded-2xl border border-white/10 p-4 mb-4">
          <div className="flex items-center justify-between pb-3 border-b border-white/5 mb-3">
            <span className="text-sm font-bold text-white">
              {activeWindow ? activeWindow.title : 'Dashboard'}
            </span>
            <span className="text-[10px] text-primary-400 font-mono">Mobile View</span>
          </div>
          <ActiveComp />
        </div>
        <MacDesktopDock />
      </div>
    );
  }

  return (
    <div className="relative w-full h-[calc(100vh-64px)] overflow-hidden pointer-events-none">
      {/* Floating Windows Area (pointer events enabled on each window) */}
      <div className="absolute inset-0">
        {openWindows.map(win => {
          const PageComponent = DESKTOP_MODULE_MAP[win.moduleId] || Dashboard;

          return (
            <div key={win.id} className="pointer-events-auto">
              <MacFloatingWindow window={win}>
                <PageComponent />
              </MacFloatingWindow>
            </div>
          );
        })}
      </div>

      {/* Empty Desktop Prompt if all windows are closed */}
      {openWindows.length === 0 && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 pointer-events-auto">
          <div className="glass-card p-8 max-w-md border border-white/10 shadow-2xl space-y-4 animate-fade-in">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto shadow-glow-blue" style={{ background: 'linear-gradient(135deg, var(--theme-primary), var(--theme-secondary))' }}>
              <span className="text-2xl font-bold text-white">⌘</span>
            </div>
            <h3 className="text-lg font-bold text-white">macOS Desktop Workspace</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              All windows are closed or minimized. Click any application in the bottom dock or sidebar to launch floating windows.
            </p>
            <button
              type="button"
              onClick={() => openWindow('dashboard')}
              className="btn-primary w-full text-xs py-2.5"
            >
              Open Dashboard
            </button>
          </div>
        </div>
      )}

      {/* Bottom macOS Dock */}
      <div className="pointer-events-auto">
        <MacDesktopDock />
      </div>
    </div>
  );
}
