import { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import ResumePage from './pages/ResumePage';
import SkillGapPage from './pages/SkillGapPage';
import FutureSkillsPage from './pages/FutureSkillsPage';
import CareerRiskPage from './pages/CareerRiskPage';
import RoadmapPage from './pages/RoadmapPage';
import CompaniesPage from './pages/CompaniesPage';
import QuestionsPage from './pages/QuestionsPage';
import RolesPage from './pages/RolesPage';
import SkillGraphPage from './pages/SkillGraphPage';
import MentorPage from './pages/MentorPage';
import EvolutionPage from './pages/EvolutionPage';
import AchievementsPage from './pages/AchievementsPage';
import AnalyticsPage from './pages/AnalyticsPage';
import ReportsPage from './pages/ReportsPage';
import AdminPage from './pages/AdminPage';
import PatentDashboard from './pages/PatentDashboard';
import InterviewGenPage from './pages/InterviewGenPage';
import PlacementPage from './pages/PlacementPage';
import AuthPage from './pages/AuthPage';
import { Loader, Zap } from 'lucide-react';

const MODULE_MAP: Record<string, React.ComponentType> = {
  dashboard: Dashboard,
  resume: ResumePage,
  skillgap: SkillGapPage,
  'future-skills': FutureSkillsPage,
  'career-risk': CareerRiskPage,
  roadmap: RoadmapPage,
  companies: CompaniesPage,
  questions: QuestionsPage,
  roles: RolesPage,
  'skill-graph': SkillGraphPage,
  mentor: MentorPage,
  evolution: EvolutionPage,
  achievements: AchievementsPage,
  analytics: AnalyticsPage,
  reports: ReportsPage,
  admin: AdminPage,
  'patent-dashboard': PatentDashboard,
  'interview-gen': InterviewGenPage,
  placement: PlacementPage,
  settings: Dashboard,
  profile: Dashboard,
};

function AppLayout() {
  const { activeModule, darkMode, user, authLoading } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // If Firebase Auth status is being determined, show a premium loading experience
  if (authLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-dark-900 text-white">
        <div className="relative mb-6">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-glow-blue animate-pulse-slow" style={{ background: 'linear-gradient(135deg, #0ea5e9, #d946ef)' }}>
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

  const ActivePage = MODULE_MAP[activeModule] || Dashboard;

  return (
    <div className={`min-h-screen animated-bg ${darkMode ? 'dark' : 'light'}`}>
      <Navbar onMenuToggle={() => setSidebarOpen(!sidebarOpen)} sidebarOpen={sidebarOpen} />
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <main
        className="transition-all duration-300 pt-16 min-h-screen"
        style={{ marginLeft: sidebarOpen ? '256px' : '0', paddingLeft: 0 }}
      >
        <div className="p-4 sm:p-6 max-w-7xl mx-auto">
          <ActivePage />
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppLayout />
    </AppProvider>
  );
}
