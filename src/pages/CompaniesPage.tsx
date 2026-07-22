import { useState, useMemo } from 'react';
import { COMPANIES } from '../data/staticData';
import { Building2, ChevronDown, ChevronUp, Clock, Zap, Search, MapPin, Users, Award, Star, Lightbulb, AlertTriangle, DollarSign, Package } from 'lucide-react';

export default function CompaniesPage() {
  const [selected, setSelected] = useState<string | null>(COMPANIES[0]?.id || null);
  const [expandedRound, setExpandedRound] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('All');

  const filteredCompanies = useMemo(() => {
    return COMPANIES.filter(c => {
      const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.overview.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.technologies.some(t => t.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (c.industry && c.industry.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesDifficulty = difficultyFilter === 'All' || c.difficulty === difficultyFilter;
      return matchesSearch && matchesDifficulty;
    });
  }, [searchQuery, difficultyFilter]);

  const company = COMPANIES.find(c => c.id === selected);

  const DIFFICULTY_COLORS: Record<string, string> = {
    Easy: '#00ff88', Medium: '#fbbf24', Hard: '#ff6b35', 'Very Hard': '#ef4444',
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="section-label w-fit">🏢 CAREER INTELLIGENCE HUB</div>
          <h2 className="text-2xl font-display font-bold text-white">Target Company Intelligence Hub</h2>
          <p className="text-slate-400 mt-1">Detailed profiles, tech stacks, CTC breakdowns & interview intelligence for top tier companies</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 glass-card text-xs text-primary-400 font-medium">
          <Building2 size={16} />
          <span>{COMPANIES.length} Companies in Database</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Company List Sidebar */}
        <div className="lg:col-span-1 space-y-3">
          <div className="glass-card p-3 space-y-2">
            {/* Search & Filter */}
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                placeholder="Search company, tech, industry..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-900/80 border border-slate-700/60 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-primary-500 transition-colors"
              />
            </div>
            <div className="flex items-center justify-between gap-1 overflow-x-auto pb-1 text-[11px]">
              {['All', 'Easy', 'Medium', 'Hard', 'Very Hard'].map(diff => (
                <button
                  key={diff}
                  onClick={() => setDifficultyFilter(diff)}
                  className={`px-2 py-1 rounded-md transition-all font-medium whitespace-nowrap ${difficultyFilter === diff ? 'bg-primary-500/20 text-primary-400 border border-primary-500/40' : 'text-slate-400 hover:text-white'}`}
                >
                  {diff}
                </button>
              ))}
            </div>
          </div>

          <div className="glass-card p-2 space-y-1 max-h-[680px] overflow-y-auto custom-scrollbar">
            <div className="flex items-center justify-between px-2 py-1 text-xs text-slate-500 uppercase tracking-wider font-semibold">
              <span>Catalog ({filteredCompanies.length})</span>
              <span>CTC Range</span>
            </div>
            {filteredCompanies.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">No matching companies found</p>
            ) : (
              filteredCompanies.map(c => (
                <button
                  key={c.id}
                  onClick={() => { setSelected(c.id); setExpandedRound(null); }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-left ${selected === c.id ? 'text-white shadow-lg' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
                  style={selected === c.id ? { background: `${c.color}18`, border: `1px solid ${c.color}40` } : {}}
                >
                  <span className="text-xl flex-shrink-0">{c.logo}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold truncate text-white">{c.name}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[10px] font-medium" style={{ color: DIFFICULTY_COLORS[c.difficulty] }}>{c.difficulty}</span>
                      {c.industry && <span className="text-[10px] text-slate-500 truncate max-w-[100px]">• {c.industry}</span>}
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400 flex-shrink-0">
                    {(c.salaryRange.min / 100000).toFixed(0)}L-{(c.salaryRange.max / 100000).toFixed(0)}L
                  </span>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Company Detail Main Panel */}
        <div className="lg:col-span-2 space-y-4">
          {!company ? (
            <div className="glass-card p-12 text-center h-full flex flex-col items-center justify-center">
              <Building2 size={48} className="text-primary-400/30 mx-auto mb-3 animate-pulse" />
              <p className="text-slate-400">Select a company from the catalog to view full profile details</p>
            </div>
          ) : (
            <>
              {/* Profile Header */}
              <div className="glass-card p-6 relative overflow-hidden" style={{ background: `linear-gradient(135deg, ${company.color}15, rgba(15,23,42,0.8))`, border: `1px solid ${company.color}35` }}>
                <div className="flex flex-col sm:flex-row items-start gap-4">
                  <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-4xl shadow-xl flex-shrink-0" style={{ background: `${company.color}25`, border: `1px solid ${company.color}40` }}>
                    {company.logo}
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-2xl font-bold text-white">{company.name}</h2>
                      {company.industry && (
                        <span className="text-xs px-2.5 py-0.5 rounded-full font-medium" style={{ background: `${company.color}25`, color: '#e2e8f0', border: `1px solid ${company.color}40` }}>
                          {company.industry}
                        </span>
                      )}
                    </div>

                    <p className="text-slate-300 text-xs mt-2 leading-relaxed">{company.overview}</p>

                    {/* Metadata Pill bar */}
                    <div className="flex flex-wrap items-center gap-4 mt-4 text-xs text-slate-400 pt-3 border-t border-white/10">
                      {company.headquarters && (
                        <div className="flex items-center gap-1.5">
                          <MapPin size={13} className="text-primary-400" />
                          <span>{company.headquarters}</span>
                        </div>
                      )}
                      {company.employeeCount && (
                        <div className="flex items-center gap-1.5">
                          <Users size={13} className="text-primary-400" />
                          <span>{company.employeeCount} Employees</span>
                        </div>
                      )}
                      <div className="flex items-center gap-1.5">
                        <Award size={13} style={{ color: DIFFICULTY_COLORS[company.difficulty] }} />
                        <span className="font-semibold" style={{ color: DIFFICULTY_COLORS[company.difficulty] }}>
                          {company.difficulty} Difficulty
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Ratings & Compensation Overview */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Salary Package Breakdown */}
                <div className="glass-card p-4 space-y-3">
                  <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <DollarSign size={14} className="text-emerald-400" /> Compensation & CTC Tiers
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                      <p className="text-[10px] text-slate-400">Fresher CTC (Entry Level)</p>
                      <p className="text-sm font-bold text-emerald-400 mt-1">
                        {company.avgCtcFresher || `₹${(company.salaryRange.min / 100000).toFixed(1)}L PA`}
                      </p>
                    </div>
                    <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                      <p className="text-[10px] text-slate-400">Experienced CTC (3+ Yrs)</p>
                      <p className="text-sm font-bold text-primary-400 mt-1">
                        {company.avgCtcExperienced || `₹${(company.salaryRange.max / 100000).toFixed(1)}L+ PA`}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Company Culture Ratings */}
                <div className="glass-card p-4 space-y-3">
                  <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Star size={14} className="text-amber-400" /> Culture & Working Ratings
                  </h3>
                  {company.ratings ? (
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="flex items-center justify-between bg-slate-900/60 px-3 py-1.5 rounded-lg border border-slate-800">
                        <span className="text-slate-400 text-[11px]">Overall Score</span>
                        <span className="font-bold text-amber-400 flex items-center gap-1">★ {company.ratings.overall}</span>
                      </div>
                      <div className="flex items-center justify-between bg-slate-900/60 px-3 py-1.5 rounded-lg border border-slate-800">
                        <span className="text-slate-400 text-[11px]">Work-Life Bal</span>
                        <span className="font-bold text-emerald-400">{company.ratings.workLifeBalance} / 5</span>
                      </div>
                      <div className="flex items-center justify-between bg-slate-900/60 px-3 py-1.5 rounded-lg border border-slate-800">
                        <span className="text-slate-400 text-[11px]">Career Growth</span>
                        <span className="font-bold text-primary-400">{company.ratings.careerGrowth} / 5</span>
                      </div>
                      <div className="flex items-center justify-between bg-slate-900/60 px-3 py-1.5 rounded-lg border border-slate-800">
                        <span className="text-slate-400 text-[11px]">Culture Fit</span>
                        <span className="font-bold text-purple-400">{company.ratings.culture} / 5</span>
                      </div>
                    </div>
                  ) : (
                    <div className="text-xs text-slate-400 py-2">Standard enterprise rating: 4.2 / 5.0</div>
                  )}
                </div>
              </div>

              {/* Grid Info: Tech Stack, Key Products, Culture */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Tech Stack */}
                <div className="glass-card p-4">
                  <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2.5">Tech Stack & Frameworks</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {company.technologies.map(t => <span key={t} className="skill-tag-present text-xs">{t}</span>)}
                  </div>
                </div>

                {/* Key Products / Platforms */}
                {company.keyProducts && company.keyProducts.length > 0 && (
                  <div className="glass-card p-4">
                    <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2.5 flex items-center gap-1">
                      <Package size={12} className="text-primary-400" /> Key Products & Platforms
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {company.keyProducts.map(p => <span key={p} className="badge-purple text-xs">{p}</span>)}
                    </div>
                  </div>
                )}

                {/* Culture */}
                <div className="glass-card p-4 sm:col-span-2">
                  <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2.5">Workplace Culture Pillars</h3>
                  <div className="flex flex-wrap gap-2">
                    {company.culture.map(c => <span key={c} className="badge-blue text-xs py-1 px-2.5">{c}</span>)}
                  </div>
                </div>

                {/* Eligibility Criteria */}
                <div className="glass-card p-4 sm:col-span-2">
                  <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Eligibility Criteria & Prerequisites</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {company.eligibility.map(e => (
                      <div key={e} className="flex items-start gap-2 bg-slate-900/40 p-2 rounded-lg border border-slate-800/80">
                        <span className="text-primary-400 text-xs font-bold mt-0.5">✓</span>
                        <span className="text-xs text-slate-300">{e}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Prep Tips & Rejection Pitfalls */}
              {(company.interviewPrepTips || company.rejectionMistakes) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {company.interviewPrepTips && (
                    <div className="glass-card p-4 border border-emerald-500/20 bg-emerald-950/10">
                      <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        <Lightbulb size={14} /> Pro Interview Prep Strategy
                      </h3>
                      <ul className="space-y-1.5">
                        {company.interviewPrepTips.map((tip, idx) => (
                          <li key={idx} className="text-xs text-slate-300 flex items-start gap-2">
                            <span className="text-emerald-400 font-bold">•</span>
                            <span>{tip}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {company.rejectionMistakes && (
                    <div className="glass-card p-4 border border-red-500/20 bg-red-950/10">
                      <h3 className="text-xs font-bold text-red-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        <AlertTriangle size={14} /> Top Rejection Pitfalls
                      </h3>
                      <ul className="space-y-1.5">
                        {company.rejectionMistakes.map((mistake, idx) => (
                          <li key={idx} className="text-xs text-slate-300 flex items-start gap-2">
                            <span className="text-red-400 font-bold">•</span>
                            <span>{mistake}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* Hiring Rounds */}
              <div className="glass-card p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                    <Zap size={16} className="text-primary-400" /> Complete Hiring Process ({company.hiringRounds.length} Rounds)
                  </h3>
                  <span className="text-xs text-slate-500">Click a round to expand details</span>
                </div>
                <div className="space-y-2.5">
                  {company.hiringRounds.map((round) => (
                    <div key={round.round} className="rounded-xl overflow-hidden transition-all" style={{ border: '1px solid rgba(255,255,255,0.08)' }}>
                      <button onClick={() => setExpandedRound(expandedRound === round.round ? null : round.round)}
                        className="w-full flex items-center gap-3 p-3.5 hover:bg-white/5 transition-all text-left">
                        <div className="w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold text-white flex-shrink-0" style={{ background: 'linear-gradient(135deg, var(--theme-primary), var(--theme-secondary))' }}>
                          R{round.round}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-white truncate">{round.name}</p>
                          <div className="flex items-center gap-3 mt-1">
                            <span className="flex items-center gap-1 text-[11px] text-slate-400"><Clock size={10} />{round.duration}</span>
                            <span className="text-[11px] font-medium" style={{ color: DIFFICULTY_COLORS[round.difficulty] ?? '#94a3b8' }}>{round.difficulty}</span>
                          </div>
                        </div>
                        {expandedRound === round.round ? <ChevronUp size={16} className="text-slate-400" /> : <ChevronDown size={16} className="text-slate-400" />}
                      </button>
                      {expandedRound === round.round && (
                        <div className="p-4 space-y-3 border-t border-white/5" style={{ background: 'rgba(15, 23, 42, 0.6)' }}>
                          <p className="text-xs text-slate-300 leading-relaxed">{round.description}</p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                            <div className="bg-emerald-950/20 p-3 rounded-lg border border-emerald-500/20">
                              <p className="text-[11px] font-bold text-emerald-400 mb-1 flex items-center gap-1">💡 Preparation Tips</p>
                              {round.tips.map(t => <p key={t} className="text-xs text-slate-300 mt-1">• {t}</p>)}
                            </div>
                            <div className="bg-red-950/20 p-3 rounded-lg border border-red-500/20">
                              <p className="text-[11px] font-bold text-red-400 mb-1 flex items-center gap-1">❌ Common Mistakes</p>
                              {round.commonMistakes.map(m => <p key={m} className="text-xs text-slate-300 mt-1">• {m}</p>)}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

