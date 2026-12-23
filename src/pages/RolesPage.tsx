import { useMemo, useState } from 'react';
import { ROLES } from '../data/staticData';
import { useApp } from '../context/AppContext';
import { computeRoleRecommendations, CORE_RECOMMENDATION_ROLES } from '../engine/analyzer';
import { Briefcase, ChevronRight, CheckCircle, Sparkles, ArrowRight, Upload } from 'lucide-react';

export default function RolesPage() {
  const { resumeText, selectedCompany, selectedRole: activeTargetRole, setSelectedRole, analyzeResume, setActiveModule } = useApp();
  const [selectedRoleId, setSelectedRoleId] = useState(ROLES[0].id);
  const [filterMode, setFilterMode] = useState<'core' | 'all'>('core');

  const recommendations = useMemo(() => {
    return computeRoleRecommendations(resumeText || '', selectedCompany);
  }, [resumeText, selectedCompany]);

  const visibleRecs = useMemo(() => {
    return filterMode === 'core'
      ? recommendations.filter(r => CORE_RECOMMENDATION_ROLES.includes(r.role))
      : recommendations;
  }, [recommendations, filterMode]);

  const selectedRole = ROLES.find(r => r.id === selectedRoleId) || ROLES[0];
  const hasResume = Boolean(resumeText && resumeText.trim().length > 0);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="section-label w-fit">💼 Role Intelligence</div>
          <h2 className="text-2xl font-display font-bold text-white">Career Role Recommendations</h2>
          <p className="text-slate-400 mt-1 text-sm">
            Live compatibility scores powered by the exact same engine as the PDD Final App Android app.
          </p>
        </div>
        <div className="flex items-center gap-1 p-1 rounded-xl bg-white/5 border border-white/10 w-fit">
          <button
            onClick={() => setFilterMode('core')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${filterMode === 'core' ? 'bg-primary-600 text-white' : 'text-slate-400 hover:text-white'}`}
          >
            Core 6 Roles
          </button>
          <button
            onClick={() => setFilterMode('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${filterMode === 'all' ? 'bg-primary-600 text-white' : 'text-slate-400 hover:text-white'}`}
          >
            All {recommendations.length} Roles
          </button>
        </div>
      </div>

      {!hasResume && (
        <div className="glass-card p-4 border border-amber-500/25 bg-amber-500/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <p className="text-xs text-amber-200">
            Upload your resume to unlock personalized role compatibility percentages across all {recommendations.length} career tracks.
          </p>
          <button onClick={() => setActiveModule('resume')} className="btn-primary py-2 px-4 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap">
            <Upload size={13} /> Upload Resume
          </button>
        </div>
      )}

      {/* Live Role Compatibility Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {visibleRecs.map(rec => {
          const isCurrent = rec.role === activeTargetRole;
          const color = rec.matchPercentage >= 75 ? '#10b981' : rec.matchPercentage >= 50 ? '#f59e0b' : '#ef4444';
          return (
            <div
              key={rec.role}
              className={`glass-card p-4 space-y-3 border transition-all ${isCurrent ? 'border-primary-500/60 bg-primary-500/5' : 'border-white/10 hover:border-white/25'}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <h3 className="text-sm font-bold text-white truncate">{rec.role}</h3>
                    {rec.isCoreRole && (
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-primary-500/15 text-primary-300 border border-primary-500/25">
                        CORE
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {rec.matchedCount}/{rec.requiredTotal} required skills matched
                  </p>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="text-lg font-black leading-none" style={{ color }}>
                    {hasResume ? `${rec.matchPercentage}%` : '—'}
                  </div>
                  <div className="text-[9px] text-slate-500 uppercase font-semibold">Match</div>
                </div>
              </div>

              <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <div className="h-full rounded-full transition-all" style={{ width: `${hasResume ? rec.matchPercentage : 0}%`, backgroundColor: color }} />
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span>ATS Score: <strong className="text-white">{hasResume ? `${rec.overallScore}/100` : '—'}</strong></span>
                <button
                  onClick={() => {
                    setSelectedRole(rec.role);
                    if (hasResume) {
                      analyzeResume(resumeText, rec.role, selectedCompany);
                      setActiveModule('resume');
                    } else {
                      setActiveModule('resume');
                    }
                  }}
                  className="text-primary-400 hover:text-primary-300 font-bold flex items-center gap-1"
                >
                  {isCurrent ? <><Sparkles size={11} /> Active</> : <>Analyze <ArrowRight size={11} /></>}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Detailed Role Guide */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 glass-card p-3 space-y-1 max-h-[600px] overflow-y-auto pr-2">
          {ROLES.map(role => (
            <button key={role.id} onClick={() => setSelectedRoleId(role.id)}
              className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all text-left group ${selectedRole.id === role.id ? 'text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
              style={selectedRole.id === role.id ? { background: 'linear-gradient(135deg,rgba(var(--theme-primary-rgb),0.15),rgba(var(--theme-secondary-rgb),0.15))', border: '1px solid rgba(var(--theme-primary-rgb),0.3)' } : {}}>
              <Briefcase size={15} className={selectedRole.id === role.id ? 'text-primary-400' : 'text-slate-600 group-hover:text-slate-400'} />
              <span className="text-sm font-medium">{role.title}</span>
              <ChevronRight size={12} className={`ml-auto ${selectedRole.id === role.id ? 'text-primary-400' : 'opacity-0 group-hover:opacity-100'}`} />
            </button>
          ))}
        </div>

        <div className="lg:col-span-2 space-y-4">
          <div className="glass-card p-5" style={{ background: 'linear-gradient(135deg,rgba(var(--theme-primary-rgb),0.08),rgba(var(--theme-secondary-rgb),0.08))' }}>
            <h2 className="text-xl font-bold text-white mb-1">{selectedRole.title}</h2>
            <p className="text-slate-400 text-sm">{selectedRole.overview}</p>
            <div className="mt-3">
              <span className="badge-green">₹{(selectedRole.salaryRange.min / 100000).toFixed(0)}L – ₹{(selectedRole.salaryRange.max / 100000).toFixed(0)}L per year</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="glass-card p-4">
              <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Required Skills</h3>
              <div className="flex flex-wrap gap-1.5">
                {selectedRole.requiredSkills.map(s => <span key={s} className="skill-tag-present text-xs">{s}</span>)}
              </div>
            </div>

            <div className="glass-card p-4">
              <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Daily Responsibilities</h3>
              <div className="space-y-1">
                {selectedRole.dailyResponsibilities.map(r => (
                  <div key={r} className="flex items-start gap-2">
                    <CheckCircle size={11} className="text-primary-400 flex-shrink-0 mt-0.5" />
                    <span className="text-xs text-slate-400">{r}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-card p-4 sm:col-span-2">
              <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Learning Path</h3>
              <div className="flex flex-wrap items-center gap-2">
                {selectedRole.learningPath[0]?.split(' → ').map((step, i, arr) => (
                  <div key={step} className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg text-xs font-medium" style={{ background: `hsl(${200 + i * 15},80%,50%)18`, color: `hsl(${200 + i * 15},80%,70%)`, border: `1px solid hsl(${200 + i * 15},80%,50%)30` }}>{step}</span>
                    {i < arr.length - 1 && <span className="text-slate-600">→</span>}
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-card p-4">
              <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Certifications</h3>
              <div className="space-y-1">
                {selectedRole.certifications.map(c => <div key={c} className="flex items-center gap-2"><span className="text-yellow-400 text-xs">🏆</span><span className="text-xs text-slate-400">{c}</span></div>)}
              </div>
            </div>

            <div className="glass-card p-4">
              <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Recommended Projects</h3>
              <div className="space-y-1">
                {selectedRole.projects.map(p => <div key={p} className="flex items-center gap-2"><span className="text-primary-400 text-xs">⚡</span><span className="text-xs text-slate-400">{p}</span></div>)}
              </div>
            </div>
          </div>

          <div className="glass-card p-4" style={{ background: 'linear-gradient(135deg,rgba(0,255,136,0.05),rgba(var(--theme-primary-rgb),0.05))' }}>
            <h3 className="text-xs font-semibold text-green-400 uppercase tracking-wider mb-2">🚀 Future Scope</h3>
            <p className="text-sm text-slate-300">{selectedRole.futureScope}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
