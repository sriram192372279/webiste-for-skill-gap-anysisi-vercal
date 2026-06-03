import { Trophy, Star, Zap, Award, Target, BookOpen } from 'lucide-react';

const ACHIEVEMENTS = [
  { id: 'a1', title: 'First Upload', description: 'Uploaded your first resume', icon: '📄', earned: true, level: 'beginner', earnedAt: '2024-01-15' },
  { id: 'a2', title: 'Skill Scanner', description: 'Completed first skill gap analysis', icon: '🎯', earned: true, level: 'beginner', earnedAt: '2024-01-16' },
  { id: 'a3', title: 'Road Warrior', description: 'Generated your first learning roadmap', icon: '🗺️', earned: true, level: 'intermediate', earnedAt: '2024-01-20' },
  { id: 'a4', title: 'ATS Ace', description: 'Achieved ATS score above 80', icon: '⚡', earned: true, level: 'intermediate', earnedAt: '2024-02-10' },
  { id: 'a5', title: 'Company Hunter', description: 'Researched 5+ dream companies', icon: '🏢', earned: false, level: 'advanced' },
  { id: 'a6', title: 'Interview Ready', description: 'Completed 50 practice questions', icon: '💬', earned: false, level: 'advanced' },
  { id: 'a7', title: 'Skill Master', description: 'Mastered 20+ skills', icon: '🧠', earned: false, level: 'placement' },
  { id: 'a8', title: 'Placement Ready', description: 'Achieved 85%+ employability score', icon: '🚀', earned: false, level: 'placement' },
  { id: 'a9', title: 'Industry Expert', description: 'Completed 90-day roadmap', icon: '🏆', earned: false, level: 'industry' },
];

const LEVEL_COLORS: Record<string, string> = {
  beginner: '#00ff88', intermediate: '#0ea5e9', advanced: '#d946ef', placement: '#ff6b35', industry: '#fbbf24',
};

export default function AchievementsPage() {
  const earned = ACHIEVEMENTS.filter(a => a.earned).length;
  const total = ACHIEVEMENTS.length;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <div className="section-label w-fit">🏆 Achievement System</div>
        <h2 className="text-2xl font-display font-bold text-white">Your Achievements</h2>
        <p className="text-slate-400 mt-1">Track your progress with badges and milestones</p>
      </div>

      {/* Progress Banner */}
      <div className="glass-card p-5" style={{ background: 'linear-gradient(135deg,rgba(251,191,36,0.1),rgba(217,70,239,0.1))' }}>
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl" style={{ background: 'rgba(251,191,36,0.15)' }}>🏆</div>
          <div className="flex-1">
            <p className="text-lg font-bold text-white">{earned}/{total} Achievements Earned</p>
            <div className="progress-bar mt-2"><div className="progress-fill" style={{ width: `${(earned / total) * 100}%`, background: 'linear-gradient(90deg,#fbbf24,#d946ef)' }} /></div>
            <p className="text-xs text-slate-500 mt-1">{Math.round((earned / total) * 100)}% complete</p>
          </div>
        </div>
      </div>

      {/* Achievement Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {ACHIEVEMENTS.map(a => (
          <div key={a.id} className={`glass-card p-5 transition-all duration-200 ${a.earned ? 'hover:scale-[1.02]' : 'opacity-50 grayscale'}`}
            style={a.earned ? { border: `1px solid ${LEVEL_COLORS[a.level]}30`, background: `${LEVEL_COLORS[a.level]}08` } : {}}>
            <div className="flex items-start gap-3">
              <div className="text-3xl">{a.earned ? a.icon : '🔒'}</div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white">{a.title}</h3>
                  {a.earned && <span className="text-green-400"><Trophy size={12} /></span>}
                </div>
                <p className="text-xs text-slate-400 mt-0.5">{a.description}</p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-[10px] font-semibold uppercase" style={{ color: LEVEL_COLORS[a.level] }}>{a.level}</span>
                  {a.earnedAt && <span className="text-[10px] text-slate-600">{new Date(a.earnedAt).toLocaleDateString()}</span>}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
