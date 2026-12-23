import { useState, useMemo } from 'react';
import { COMPANIES } from '../data/staticData';
import {
  Building2, ChevronDown, ChevronUp, Clock, Zap, Search, MapPin, Users,
  Award, Star, Lightbulb, AlertTriangle, DollarSign, Package, Target,
  TrendingUp, Shield, Code2, Brain, Rocket, Check, ArrowRight, Filter,
  Globe, Briefcase, X
} from 'lucide-react';

const DIFFICULTY_CONFIG: Record<string, { color: string; bg: string; border: string; glow: string }> = {
  'Easy':      { color: '#10b981', bg: 'rgba(16,185,129,0.1)',  border: 'rgba(16,185,129,0.3)',  glow: 'rgba(16,185,129,0.15)' },
  'Medium':    { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)',  border: 'rgba(245,158,11,0.3)',  glow: 'rgba(245,158,11,0.15)' },
  'Hard':      { color: '#f97316', bg: 'rgba(249,115,22,0.1)',  border: 'rgba(249,115,22,0.3)',  glow: 'rgba(249,115,22,0.15)' },
  'Very Hard': { color: '#ef4444', bg: 'rgba(239,68,68,0.1)',   border: 'rgba(239,68,68,0.3)',   glow: 'rgba(239,68,68,0.15)' },
};

function RatingBar({ label, value, color }: { label: string; value: number; color: string }) {
  const pct = (value / 5) * 100;
  return (
    <div className="space-y-1">
      <div className="flex justify-between items-center">
        <span className="text-[11px] text-slate-400">{label}</span>
        <span className="text-[11px] font-bold" style={{ color }}>{value}/5</span>
      </div>
      <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}

export default function CompaniesPage() {
  const [selected, setSelected] = useState<string | null>(COMPANIES[0]?.id || null);
  const [expandedRound, setExpandedRound] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('All');
  const [activeTab, setActiveTab] = useState<'overview' | 'process' | 'insights'>('overview');

  const filteredCompanies = useMemo(() =>
    COMPANIES.filter(c => {
      const q = searchQuery.toLowerCase();
      const matchesSearch = c.name.toLowerCase().includes(q) ||
        c.overview.toLowerCase().includes(q) ||
        c.technologies.some(t => t.toLowerCase().includes(q)) ||
        (c.industry?.toLowerCase().includes(q) ?? false);
      return matchesSearch && (difficultyFilter === 'All' || c.difficulty === difficultyFilter);
    }),
    [searchQuery, difficultyFilter]
  );

  const company = COMPANIES.find(c => c.id === selected);

  const TABS = [
    { id: 'overview', label: 'Overview', icon: Building2 },
    { id: 'process',  label: 'Hiring Process', icon: Zap },
    { id: 'insights', label: 'Prep Insights', icon: Brain },
  ] as const;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Hero Header */}
      <div className="glass-card p-6 sm:p-8 relative overflow-hidden border border-white/10">
        <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10">
          <div className="section-label w-fit"><Building2 size={14} className="mr-1 inline text-primary-400" /> Career Intelligence Hub</div>
          <h2 className="text-2xl sm:text-3xl font-display font-bold text-white">
            Dream Company <span className="gradient-text">Intelligence</span>
          </h2>
          <p className="text-slate-400 mt-1 text-sm">
            Deep-dive profiles — tech stacks, compensation tiers, culture scores & complete hiring playbooks for {COMPANIES.length} top companies
          </p>
          <div className="flex flex-wrap gap-3 mt-4">
            {['All', 'Easy', 'Medium', 'Hard', 'Very Hard'].map(d => {
              const cfg = DIFFICULTY_CONFIG[d];
              return (
                <button key={d} onClick={() => setDifficultyFilter(d)}
                  className="px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all"
                  style={difficultyFilter === d
                    ? cfg
                      ? { background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}` }
                      : { background: 'linear-gradient(135deg,var(--theme-primary),var(--theme-secondary))', color: '#fff', border: 'none' }
                    : { background: 'rgba(255,255,255,0.05)', color: '#94a3b8', border: '1px solid rgba(255,255,255,0.1)' }
                  }>
                  {d}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* ── Left Sidebar: Company Catalog ── */}
        <div className="lg:col-span-1 space-y-3">
          {/* Search */}
          <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-white/5 border border-white/10 focus-within:border-primary-500/50 transition-colors">
            <Search size={15} className="text-slate-500 flex-shrink-0" />
            <input
              type="text"
              placeholder="Search company, tech, industry..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="flex-1 bg-transparent text-xs text-white placeholder-slate-600 outline-none"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="text-slate-500 hover:text-white transition-colors">
                <X size={13} />
              </button>
            )}
          </div>

          {/* Company List */}
          <div className="glass-card overflow-hidden border border-white/10">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/8 bg-white/3">
              <span className="text-[11px] font-black text-slate-400 uppercase tracking-wider">
                Companies ({filteredCompanies.length})
              </span>
              <span className="text-[10px] text-slate-600">CTC Range</span>
            </div>
            <div className="max-h-[600px] overflow-y-auto custom-scrollbar p-2 space-y-1">
              {filteredCompanies.length === 0 ? (
                <div className="text-center py-8">
                  <Building2 size={28} className="text-slate-700 mx-auto mb-2" />
                  <p className="text-xs text-slate-500">No companies found</p>
                </div>
              ) : filteredCompanies.map(c => {
                const diffCfg = DIFFICULTY_CONFIG[c.difficulty] ?? DIFFICULTY_CONFIG.Medium;
                const isActive = selected === c.id;
                return (
                  <button
                    key={c.id}
                    onClick={() => { setSelected(c.id); setExpandedRound(null); setActiveTab('overview'); }}
                    className="w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all text-left group"
                    style={isActive
                      ? { background: `${c.color}18`, border: `1px solid ${c.color}40`, boxShadow: `0 0 16px ${c.color}12` }
                      : { background: 'transparent', border: '1px solid transparent' }
                    }>
                    {/* Logo */}
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg flex-shrink-0 transition-all"
                      style={{ background: isActive ? `${c.color}25` : 'rgba(255,255,255,0.06)', border: isActive ? `1px solid ${c.color}40` : '1px solid rgba(255,255,255,0.1)' }}>
                      {c.logo}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-white truncate">{c.name}</p>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-[10px] font-semibold" style={{ color: diffCfg.color }}>{c.difficulty}</span>
                        {c.industry && <span className="text-[10px] text-slate-500">· {c.industry}</span>}
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-slate-500 flex-shrink-0">
                      {(c.salaryRange.min / 100000).toFixed(0)}–{(c.salaryRange.max / 100000).toFixed(0)}L
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* ── Main Detail Panel ── */}
        <div className="lg:col-span-2 space-y-4">
          {!company ? (
            <div className="glass-card p-16 text-center flex flex-col items-center gap-4 border border-white/10">
              <div className="w-16 h-16 rounded-2xl bg-primary-500/10 flex items-center justify-center">
                <Building2 size={32} className="text-primary-400/50" />
              </div>
              <p className="text-slate-400">Select a company from the catalog to view the full intelligence profile</p>
            </div>
          ) : (
            <>
              {/* Company Hero */}
              <div className="glass-card p-6 relative overflow-hidden"
                style={{ background: `linear-gradient(135deg, ${company.color}18, rgba(15,23,42,0.9))`, border: `1px solid ${company.color}40`, boxShadow: `0 0 40px ${company.color}12` }}>
                <div className="absolute top-0 right-0 w-60 h-60 rounded-full blur-3xl pointer-events-none" style={{ background: `${company.color}15` }} />
                <div className="relative z-10 flex items-start gap-5">
                  {/* Logo */}
                  <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-4xl shadow-2xl flex-shrink-0"
                    style={{ background: `${company.color}25`, border: `1px solid ${company.color}50` }}>
                    {company.logo}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-2xl font-black text-white">{company.name}</h2>
                      {company.industry && (
                        <span className="text-xs px-2.5 py-0.5 rounded-full font-semibold"
                          style={{ background: `${company.color}25`, color: '#e2e8f0', border: `1px solid ${company.color}40` }}>
                          {company.industry}
                        </span>
                      )}
                      {(() => {
                        const diffCfg = DIFFICULTY_CONFIG[company.difficulty];
                        return (
                          <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider"
                            style={{ background: diffCfg?.bg, color: diffCfg?.color, border: `1px solid ${diffCfg?.border}` }}>
                            {company.difficulty}
                          </span>
                        );
                      })()}
                    </div>
                    <p className="text-slate-300 text-xs mt-2 leading-relaxed max-w-lg">{company.overview}</p>
                    <div className="flex flex-wrap items-center gap-4 mt-3 pt-3 border-t border-white/10 text-[11px] text-slate-400">
                      {company.headquarters && (
                        <span className="flex items-center gap-1.5"><MapPin size={12} className="text-primary-400" />{company.headquarters}</span>
                      )}
                      {company.employeeCount && (
                        <span className="flex items-center gap-1.5"><Users size={12} className="text-primary-400" />{company.employeeCount} Employees</span>
                      )}
                      <span className="flex items-center gap-1.5"><Briefcase size={12} className="text-primary-400" />{company.hiringRounds.length} Hiring Rounds</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Tab Navigation */}
              <div className="flex gap-1 p-1 rounded-xl bg-white/5 border border-white/10">
                {TABS.map(tab => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                      className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-bold transition-all"
                      style={isActive
                        ? { background: 'linear-gradient(135deg,var(--theme-primary),var(--theme-secondary))', color: '#fff', boxShadow: '0 4px 12px rgba(var(--theme-primary-rgb),0.3)' }
                        : { color: '#64748b' }
                      }>
                      <Icon size={14} />{tab.label}
                    </button>
                  );
                })}
              </div>

              {/* ── Tab: Overview ── */}
              {activeTab === 'overview' && (
                <div className="space-y-4">
                  {/* CTC + Ratings */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Compensation */}
                    <div className="glass-card p-5 border border-white/10 space-y-3">
                      <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider flex items-center gap-2">
                        <DollarSign size={14} className="text-emerald-400" /> Compensation Tiers
                      </h3>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="p-3 rounded-xl bg-emerald-500/8 border border-emerald-500/20 space-y-1">
                          <p className="text-[10px] text-slate-400">Fresher / Entry</p>
                          <p className="text-base font-black text-emerald-400">
                            {company.avgCtcFresher || `₹${(company.salaryRange.min / 100000).toFixed(1)}L`}
                          </p>
                          <p className="text-[9px] text-slate-500">per annum</p>
                        </div>
                        <div className="p-3 rounded-xl bg-primary-500/8 border border-primary-500/20 space-y-1">
                          <p className="text-[10px] text-slate-400">Experienced (3+)</p>
                          <p className="text-base font-black text-primary-400">
                            {company.avgCtcExperienced || `₹${(company.salaryRange.max / 100000).toFixed(1)}L+`}
                          </p>
                          <p className="text-[9px] text-slate-500">per annum</p>
                        </div>
                      </div>
                    </div>

                    {/* Culture Ratings */}
                    <div className="glass-card p-5 border border-white/10 space-y-3">
                      <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider flex items-center gap-2">
                        <Star size={14} className="text-amber-400" /> Culture Ratings
                      </h3>
                      {company.ratings ? (
                        <div className="space-y-2.5">
                          <RatingBar label="Overall" value={company.ratings.overall} color="#f59e0b" />
                          <RatingBar label="Work-Life Balance" value={company.ratings.workLifeBalance} color="#10b981" />
                          <RatingBar label="Career Growth" value={company.ratings.careerGrowth} color="#0ea5e9" />
                          <RatingBar label="Culture Fit" value={company.ratings.culture} color="#8b5cf6" />
                        </div>
                      ) : (
                        <div className="space-y-2.5">
                          <RatingBar label="Overall" value={4.2} color="#f59e0b" />
                          <RatingBar label="Work-Life Balance" value={3.8} color="#10b981" />
                          <RatingBar label="Career Growth" value={4.5} color="#0ea5e9" />
                          <RatingBar label="Culture Fit" value={4.0} color="#8b5cf6" />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Tech Stack */}
                  <div className="glass-card p-5 border border-white/10 space-y-3">
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider flex items-center gap-2">
                      <Code2 size={14} className="text-primary-400" /> Technology Stack
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {company.technologies.map(t => (
                        <span key={t} className="skill-tag-present text-xs font-semibold">{t}</span>
                      ))}
                    </div>
                  </div>

                  {/* Products + Culture */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {company.keyProducts && company.keyProducts.length > 0 && (
                      <div className="glass-card p-4 border border-white/10 space-y-2.5">
                        <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider flex items-center gap-2">
                          <Package size={12} className="text-purple-400" /> Key Products
                        </h3>
                        <div className="flex flex-wrap gap-1.5">
                          {company.keyProducts.map(p => (
                            <span key={p} className="badge-purple text-xs">{p}</span>
                          ))}
                        </div>
                      </div>
                    )}
                    <div className="glass-card p-4 border border-white/10 space-y-2.5">
                      <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider flex items-center gap-2">
                        <Users size={12} className="text-blue-400" /> Culture Pillars
                      </h3>
                      <div className="flex flex-wrap gap-1.5">
                        {company.culture.map(c => (
                          <span key={c} className="badge-blue text-xs">{c}</span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Eligibility */}
                  <div className="glass-card p-5 border border-white/10 space-y-3">
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider flex items-center gap-2">
                      <Check size={14} className="text-green-400" /> Eligibility Criteria
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {company.eligibility.map(e => (
                        <div key={e} className="flex items-start gap-2.5 p-3 rounded-xl bg-green-500/5 border border-green-500/20">
                          <Check size={13} className="text-green-400 flex-shrink-0 mt-0.5" strokeWidth={3} />
                          <span className="text-xs text-slate-300">{e}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* ── Tab: Hiring Process ── */}
              {activeTab === 'process' && (
                <div className="glass-card p-5 border border-white/10 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-black text-white flex items-center gap-2">
                      <Zap size={16} className="text-primary-400" /> Complete Hiring Process
                    </h3>
                    <span className="text-xs text-slate-500">{company.hiringRounds.length} rounds · click to expand</span>
                  </div>
                  <div className="space-y-2">
                    {company.hiringRounds.map((round, idx) => {
                      const diffCfg = DIFFICULTY_CONFIG[round.difficulty] ?? DIFFICULTY_CONFIG.Medium;
                      const isOpen = expandedRound === round.round;
                      return (
                        <div key={round.round} className="rounded-xl overflow-hidden transition-all"
                          style={{ border: isOpen ? `1px solid ${company.color}40` : '1px solid rgba(255,255,255,0.08)', background: isOpen ? `${company.color}06` : 'transparent' }}>
                          <button onClick={() => setExpandedRound(isOpen ? null : round.round)}
                            className="w-full flex items-center gap-3 p-4 text-left hover:bg-white/3 transition-all">
                            {/* Round Badge */}
                            <div className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-black text-white flex-shrink-0 shadow-lg"
                              style={{ background: `linear-gradient(135deg, ${company.color}, ${company.color}cc)`, boxShadow: `0 4px 12px ${company.color}30` }}>
                              R{round.round}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <p className="text-sm font-bold text-white">{round.name}</p>
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                                  style={{ background: diffCfg.bg, color: diffCfg.color, border: `1px solid ${diffCfg.border}` }}>
                                  {round.difficulty}
                                </span>
                              </div>
                              <span className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                                <Clock size={10} />{round.duration}
                              </span>
                            </div>
                            {isOpen ? <ChevronUp size={16} className="text-slate-400" /> : <ChevronDown size={16} className="text-slate-400" />}
                          </button>

                          {isOpen && (
                            <div className="px-4 pb-4 space-y-3 border-t border-white/8">
                              <p className="text-xs text-slate-300 leading-relaxed pt-3">{round.description}</p>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-500/20">
                                  <p className="text-[11px] font-black text-emerald-400 mb-2 flex items-center gap-1.5">
                                    <Lightbulb size={12} /> Prep Tips
                                  </p>
                                  {round.tips.map(t => (
                                    <p key={t} className="text-xs text-slate-300 mt-1 flex items-start gap-1.5">
                                      <span className="text-emerald-400 font-bold mt-0.5">•</span>{t}
                                    </p>
                                  ))}
                                </div>
                                <div className="p-3 rounded-xl bg-red-950/30 border border-red-500/20">
                                  <p className="text-[11px] font-black text-red-400 mb-2 flex items-center gap-1.5">
                                    <AlertTriangle size={12} /> Common Mistakes
                                  </p>
                                  {round.commonMistakes.map(m => (
                                    <p key={m} className="text-xs text-slate-300 mt-1 flex items-start gap-1.5">
                                      <span className="text-red-400 font-bold mt-0.5">•</span>{m}
                                    </p>
                                  ))}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ── Tab: Prep Insights ── */}
              {activeTab === 'insights' && (
                <div className="space-y-4">
                  {company.interviewPrepTips && (
                    <div className="glass-card p-5 border border-emerald-500/25 bg-emerald-950/10 space-y-3">
                      <h3 className="text-xs font-black text-emerald-400 uppercase tracking-wider flex items-center gap-2">
                        <Lightbulb size={14} /> Pro Interview Prep Strategy
                      </h3>
                      <div className="space-y-2">
                        {company.interviewPrepTips.map((tip, idx) => (
                          <div key={idx} className="flex items-start gap-3 p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/15">
                            <div className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                              <span className="text-[9px] font-black text-emerald-400">{idx + 1}</span>
                            </div>
                            <p className="text-xs text-slate-300 leading-relaxed">{tip}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {company.rejectionMistakes && (
                    <div className="glass-card p-5 border border-red-500/25 bg-red-950/10 space-y-3">
                      <h3 className="text-xs font-black text-red-400 uppercase tracking-wider flex items-center gap-2">
                        <AlertTriangle size={14} /> Top Rejection Pitfalls — Avoid These
                      </h3>
                      <div className="space-y-2">
                        {company.rejectionMistakes.map((m, idx) => (
                          <div key={idx} className="flex items-start gap-3 p-3 rounded-xl bg-red-500/5 border border-red-500/15">
                            <div className="w-5 h-5 rounded-full bg-red-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                              <span className="text-[9px] font-black text-red-400">{idx + 1}</span>
                            </div>
                            <p className="text-xs text-slate-300 leading-relaxed">{m}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Quick Action Card */}
                  <div className="glass-card p-5 border border-white/10 space-y-3"
                    style={{ background: `linear-gradient(135deg, ${company.color}12, rgba(15,23,42,0.8))` }}>
                    <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
                      <Rocket size={14} style={{ color: company.color }} /> Your Action Plan
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {[
                        { label: 'Study DSA',       icon: Brain,      done: false },
                        { label: 'Build Projects',  icon: Code2,      done: false },
                        { label: 'Practice SQL',    icon: Target,     done: false },
                        { label: 'Mock Interviews', icon: Users,      done: false },
                        { label: 'Resume Polish',   icon: Award,      done: false },
                        { label: 'Apply Early',     icon: ArrowRight, done: false },
                      ].map(item => {
                        const Icon = item.icon;
                        return (
                          <div key={item.label} className="flex items-center gap-2 p-2.5 rounded-lg bg-white/5 border border-white/10">
                            <Icon size={13} style={{ color: company.color }} />
                            <span className="text-[11px] text-slate-300 font-medium">{item.label}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
