import { useState, useEffect, Component } from 'react';
import type { ReactNode, ErrorInfo } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import AmbientBackground from './components/AmbientBackground';
import Dashboard from './pages/Dashboard';
import ResumePage from './pages/ResumePage';
import SkillGapPage from './pages/SkillGapPage';
import RoadmapPage from './pages/RoadmapPage';
import CompaniesPage from './pages/CompaniesPage';
import QuestionsPage from './pages/QuestionsPage';
import RolesPage from './pages/RolesPage';
import MentorPage from './pages/MentorPage';
import AchievementsPage from './pages/AchievementsPage';
import AnalyticsPage from './pages/AnalyticsPage';
import ReportsPage from './pages/ReportsPage';
import HistoryPage from './pages/HistoryPage';
import AdminPage from './pages/AdminPage';
import AuthPage from './pages/AuthPage';
import ResumeMakerPage from './pages/ResumeMakerPage';
import OneClickResumePage from './pages/OneClickResumePage';
import ProfilePage from './pages/ProfilePage';
import { Loader, Zap, AlertTriangle } from 'lucide-react';
import { WindowManagerProvider } from './context/WindowManagerContext';
import MacDesktopWorkspace from './components/MacDesktopWorkspace';

const MODULE_MAP: Record<string, React.ComponentType> = {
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
  'one-click-resume': OneClickResumePage,
  settings: ProfilePage,
  profile: ProfilePage,
};

// ─── Error Boundary ──────────────────────────────────────────────────────────
class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean; error: Error | null }> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('PDD Final App Error:', error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-dark-900 text-white p-8">
          <div className="glass-card p-8 max-w-md text-center space-y-4">
            <AlertTriangle size={48} className="text-red-400 mx-auto" />
            <h2 className="text-xl font-bold">Something went wrong</h2>
            <p className="text-sm text-slate-400">{this.state.error?.message || 'An unexpected error occurred.'}</p>
            <button
              onClick={() => { this.setState({ hasError: false, error: null }); window.location.reload(); }}
              className="btn-primary w-full"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// ─── Footer ──────────────────────────────────────────────────────────────────
function AppFooter() {
  const { darkMode } = useApp();
  return (
    <footer className={`border-t py-3 px-4 sm:px-6 text-center ${darkMode ? 'border-white/5' : 'border-black/5'}`}>
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-1.5">
        <p className="text-xs text-slate-600">
          © {new Date().getFullYear()} PDD Final App. All rights reserved.
        </p>
        <p className="text-xs text-slate-600">
          v1.0.0 · Patent-level Career Intelligence
        </p>
      </div>
    </footer>
  );
}

function AppLayout() {
  const { 
    activeModule, 
    darkMode, 
    user, 
    authLoading, 
    multiWindowEnabled
  } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (mobile) setSidebarOpen(false);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // If Firebase Auth status is being determined, show a premium loading experience
  if (authLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-dark-900 text-white">
        <div className="relative mb-6">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-glow-blue animate-pulse-slow" style={{ background: 'linear-gradient(135deg, var(--theme-primary), var(--theme-secondary))' }}>
            <Zap size={32} className="text-white" />
          </div>
        </div>
        <div className="flex items-center gap-2 text-slate-400">
          <Loader size={16} className="animate-spin text-primary-400" />
          <span className="text-sm font-medium">Securing connection...</span>
        </div>
      </div>
    );
  }

  // If user is not logged in, present AuthPage
  if (!user) {
    return (
      <AuthPage />
    );
  }

  const isAdminUser = user?.role === 'admin';
  const requestedModule = activeModule;
  // RBAC: non-admin users cannot access admin module
  const safeModule = requestedModule === 'admin' && !isAdminUser ? 'dashboard' : requestedModule;
  const ActiveComponent = MODULE_MAP[safeModule] || Dashboard;
  const isDesktopMultiWindow = multiWindowEnabled && !isMobile;

  return (
    <div className={`min-h-screen animated-bg ${darkMode ? 'dark' : 'light'} flex flex-col relative`}>
      <AmbientBackground />
      <Navbar onMenuToggle={() => setSidebarOpen(!sidebarOpen)} sidebarOpen={sidebarOpen} />
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <main
        className={`transition-all duration-300 pt-16 flex-1 relative z-10 ${isDesktopMultiWindow ? 'overflow-hidden' : 'overflow-y-auto'}`}
        style={{ marginLeft: sidebarOpen && !isMobile ? '256px' : '0' }}
      >
        {isDesktopMultiWindow ? (
          <MacDesktopWorkspace />
        ) : (
          <div className={`p-4 md:p-6 mx-auto space-y-5 ${activeModule === 'resume-maker' ? 'max-w-[1750px] w-full' : 'max-w-7xl'}`}>
            <ActiveComponent />
            <AppFooter />
          </div>
        )}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <WindowManagerProvider>
          <AppLayout />
        </WindowManagerProvider>
      </AppProvider>
    </ErrorBoundary>
  );
}
