import { useState, Component } from 'react';
import type { ReactNode, ErrorInfo } from 'react';
import { auth, signOut } from './firebase/config';
import { AppProvider, useApp } from './context/AppContext';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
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
import AdminPage from './pages/AdminPage';
import AuthPage from './pages/AuthPage';
import ResumeMakerPage from './pages/ResumeMakerPage';
import ProfilePage from './pages/ProfilePage';
import { Loader, Zap, AlertTriangle } from 'lucide-react';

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
  admin: AdminPage,
  'resume-maker': ResumeMakerPage,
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
    console.error('SkillGap AI Error:', error, info);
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
  return (
    <footer className="border-t border-white/5 py-4 px-6 text-center">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
        <p className="text-xs text-slate-600">
          © {new Date().getFullYear()} SkillGap AI. All rights reserved.
        </p>
        <p className="text-xs text-slate-600">
          v1.0.0 · Patent-level Career Intelligence
        </p>
      </div>
    </footer>
  );
}

function AppLayout() {
  const { activeModule, darkMode, user, authLoading, resumeScore, setActiveModule } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(true);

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
    return <AuthPage />;
  }

  const hasData = !!resumeScore && (resumeScore.ats > 0 || resumeScore.technical > 0);

  if (!hasData && activeModule !== 'resume-maker') {
    return (
      <div className={`min-h-screen animated-bg ${darkMode ? 'dark' : 'light'} flex flex-col`}>
        {/* Minimal Setup Header */}
        <header className="fixed top-0 left-0 right-0 h-16 flex items-center justify-between px-6 z-50 bg-dark-950/80 backdrop-blur-md border-b border-white/5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-sm" style={{ background: 'linear-gradient(135deg, var(--theme-primary), var(--theme-secondary))' }}>
              <Zap size={14} />
            </div>
            <span className="font-display font-bold text-white text-base tracking-wide">SkillGap AI</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs text-slate-400 hidden sm:inline">Logged in as {user.email}</span>
            <button 
              onClick={() => signOut(auth)} 
              className="text-xs text-red-400 hover:text-red-300 font-semibold transition"
            >
              Sign Out
            </button>
          </div>
        </header>
        <main className="flex-1 pt-16 flex items-center justify-center p-4">
          <div className="w-full max-w-4xl">
            <ResumePage />
          </div>
        </main>
        <AppFooter />
      </div>
    );
  }

  const ActivePage = MODULE_MAP[activeModule] || Dashboard;

  return (
    <div className={`min-h-screen animated-bg ${darkMode ? 'dark' : 'light'} flex flex-col`}>
      <Navbar onMenuToggle={() => setSidebarOpen(!sidebarOpen)} sidebarOpen={sidebarOpen} />
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <main
        className="transition-all duration-300 pt-16 flex-1"
        style={{ marginLeft: sidebarOpen ? '256px' : '0', paddingLeft: 0 }}
      >
        <div className="p-4 sm:p-6 max-w-7xl mx-auto">
          <ActivePage />
        </div>
      </main>
      <div style={{ marginLeft: sidebarOpen ? '256px' : '0' }} className="transition-all duration-300">
        <AppFooter />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppLayout />
      </AppProvider>
    </ErrorBoundary>
  );
}
