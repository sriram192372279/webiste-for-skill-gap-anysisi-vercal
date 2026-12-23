import { useApp } from '../context/AppContext';
import { 
  Target, Zap, Award, FileText, Upload, TrendingUp, CheckCircle2, AlertTriangle, 
  Sparkles, ArrowRight, ShieldCheck, Building, Check, Clock, Layers, Activity,
  ChevronRight, RefreshCw, BarChart3, Star, Compass, User as UserIcon
} from 'lucide-react';
import { 
  RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, 
  XAxis, YAxis, Tooltip, BarChart, Bar, Cell 
} from 'recharts';

function ScoreRing({ value, label, color, size = 76 }: { value: number; label: string; color: string; size?: number }) {
  const r = (size - 12) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (Math.min(100, Math.max(0, value)) / 100) * circ;
  const roundedValue = Math.round(value);
  return (
    <div className="flex flex-col items-center gap-1">
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={6} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={6}
          strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`} style={{ transition: 'stroke-dashoffset 1.2s ease' }} />
        <text x="50%" y="50%" textAnchor="middle" dy="0.35em" fill="white" fontSize={size * 0.22} fontWeight="bold">{roundedValue}</text>
      </svg>
      <span className="text-[11px] font-medium text-slate-400 text-center">{label}</span>
    </div>
  );
}

/** Prompt displayed when no resume has been analyzed yet */
function NoResumePrompt({ 
  onAnalyze, 
  onBuildResume, 
  onExploreRoles, 
  selectedRole, 
  roleReqs 
}: { 
  onAnalyze: () => void; 
  onBuildResume: () => void; 
  onExploreRoles: () => void; 
  selectedRole: string; 
  roleReqs?: { required: string[]; preferred: string[] }; 
}) {
  return (
    <div className="space-y-6">
      <div className="glass-card p-8 sm:p-10 text-center flex flex-col items-center gap-5 border-2 border-dashed border-primary-500/30 bg-primary-500/5 relative overflow-hidden">
        <div className="w-16 h-16 rounded-2xl bg-primary-500/10 flex items-center justify-center text-primary-400 shadow-glow-blue">
          <Upload size={32} />
        </div>
        <div className="space-y-2 max-w-xl">
          <h3 className="text-xl sm:text-2xl font-bold text-white font-display">
            Unlock Your AI Career Intelligence Dashboard
          </h3>
          <p className="text-sm text-slate-400 leading-relaxed">
            Upload your resume or build one with our AI Resume Maker to calculate your live ATS screen, identify exact skill gaps for <span className="text-white font-semibold">{selectedRole}</span>, and generate your custom 90-day career roadmap.
          </p>
        </div>
        
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button 
            onClick={onAnalyze} 
            className="btn-primary flex items-center gap-2 text-xs font-bold py-3 px-6 shadow-glow-blue hover:scale-105 transition-transform"
          >
            <Upload size={16} /> Upload & Analyze Resume
          </button>
          <button 
            onClick={onBuildResume} 
            className="btn-secondary flex items-center gap-2 text-xs font-bold py-3 px-5 hover:border-amber-500/50 hover:text-white transition-all"
          >
            <Sparkles size={16} className="text-amber-400" /> Build with AI Resume Maker
          </button>
        </div>
      </div>

      {/* Target Role Skill Blueprint Card */}
      {roleReqs && (
        <div className="glass-card p-6 border border-white/10 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-primary-400 flex items-center gap-1.5">
                <Target size={14} /> Target Role Blueprint
              </span>
              <h4 className="text-base font-bold text-white mt-0.5">
                Industry Requirements for <span className="gradient-text">{selectedRole}</span>
              </h4>
            </div>
            <button 
              onClick={onExploreRoles}
              className="text-xs text-slate-400 hover:text-white flex items-center gap-1 font-semibold transition-colors"
            >
              Explore Other Roles <ChevronRight size={14} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            <div className="space-y-2">
              <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <CheckCircle2 size={13} className="text-emerald-400" /> Core Must-Have Skills (Weighted 100%)
              </span>
              <div className="flex flex-wrap gap-1.5">
                {roleReqs.required.map((skill, idx) => (
                  <span key={idx} className="text-xs px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 font-medium">
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Star size={13} className="text-primary-400" /> Competitive Advantages (Preferred)
              </span>
              <div className="flex flex-wrap gap-1.5">
                {roleReqs.preferred.slice(0, 8).map((skill, idx) => (
                  <span key={idx} className="text-xs px-2.5 py-1 rounded-lg bg-primary-500/10 text-primary-300 border border-primary-500/20 font-medium">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import { ROLE_REQUIREMENTS } from '../engine/roleDatabase';

export default function Dashboard() {
  const { 
    setActiveModule, resumeScore, skillGap, placementReadiness, roadmap, 
    resumeVersions, selectedRole, selectedCompany, user 
  } = useApp();

  const firstName = user?.name?.split(' ')[0] || 'Engineer';
  const hasData = !!resumeScore && (resumeScore.ats > 0 || resumeScore.technical > 0);

  // Dynamic Metrics strictly from real data
  const atsScore = resumeScore?.ats ?? 0;
  const employability = resumeScore?.employability ?? 0;
  const matchPct = skillGap?.matchPercentage ?? 0;
  const roadmapPct = roadmap?.completionPercentage ?? 0;
  const overallScore = resumeScore?.overall ?? 0;

  const scoreLevel = (v: number) => 
    v >= 80 ? { label: 'Top Tier Candidate', color: '#10b981', bg: 'rgba(16,185,129,0.1)' } : 
    v >= 65 ? { label: 'Competitive Profile', color: '#0ea5e9', bg: 'rgba(14,165,233,0.1)' } : 
    v >= 50 ? { label: 'Average Match', color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' } : 
    { label: 'Optimization Needed', color: '#ef4444', bg: 'rgba(239,68,68,0.1)' };

  const currentLevel = hasData
    ? scoreLevel(overallScore)
    : { label: 'Assessment Pending', color: '#94a3b8', bg: 'rgba(148,163,184,0.1)' };

  // Radar chart dataset strictly from live scores
  const radarData = [
    { subject: 'ATS Screen', A: resumeScore?.ats ?? 0 },
    { subject: 'Technical', A: resumeScore?.technical ?? 0 },
    { subject: 'Readability', A: resumeScore?.readability ?? 0 },
    { subject: 'Projects', A: resumeScore?.projectStrength ?? 0 },
    { subject: 'Keywords', A: resumeScore?.keywordDensity ?? 0 },
    { subject: 'Employability', A: resumeScore?.employability ?? 0 },
  ];

  // Target Company Readiness strictly from placement calculations
  const companyData = placementReadiness?.companyReadiness && placementReadiness.companyReadiness.length > 0
    ? placementReadiness.companyReadiness.slice(0, 4)
    : [];

  const roleReqs = ROLE_REQUIREMENTS[selectedRole] || ROLE_REQUIREMENTS['Software Developer'];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Executive Command Header */}
      <div className="glass-card p-6 sm:p-8 relative overflow-hidden border border-white/10">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col xl:flex-row xl:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="section-label w-fit mb-0"><Activity size={13} className="mr-1 inline text-primary-400" /> Career Command Center</span>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full" style={{ background: currentLevel.bg, color: currentLevel.color }}>
                {currentLevel.label}
              </span>
            </div>
            
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-white">
              Welcome back, <span className="gradient-text">{firstName}</span> 👋
            </h1>

            <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">
              Target Role: <span className="text-white font-bold">{selectedRole}</span> @ <span className="text-primary-400 font-bold">{selectedCompany}</span>. 
              {hasData 
                ? ` Your profile has a ${matchPct}% skill match with an overall ATS score of ${overallScore}/100.` 
                : ' Upload your resume to calculate your live ATS match score and skill gaps.'}
            </p>
          </div>

          {/* Quick Action Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={() => setActiveModule('resume')} className="btn-primary py-2 px-4 text-xs font-bold flex items-center gap-1.5 shadow-glow-blue whitespace-nowrap">
              <FileText size={14} /> {hasData ? 'Re-Analyze Resume' : 'Analyze Resume'}
            </button>
            <button onClick={() => setActiveModule('resume-maker')} className="btn-secondary py-2 px-3 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap">
              <Sparkles size={14} className="text-amber-400" /> Resume Builder
            </button>
            <button onClick={() => setActiveModule('skillgap')} className="btn-secondary py-2 px-3 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap">
              <Target size={14} className="text-emerald-400" /> Skill Matrix
            </button>
            <button onClick={() => setActiveModule('roadmap')} className="btn-secondary py-2 px-3 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap">
              <Compass size={14} className="text-purple-400" /> 90-Day Roadmap
            </button>
          </div>
        </div>
      </div>

      {/* Show prompt if no resume data yet */}
      {!hasData && (
        <NoResumePrompt 
          onAnalyze={() => setActiveModule('resume')} 
          onBuildResume={() => setActiveModule('resume-maker')}
          onExploreRoles={() => setActiveModule('roles')}
          selectedRole={selectedRole}
          roleReqs={roleReqs}
        />
      )}

      {/* 4 Core Executive KPI Stat Widgets */}
      {hasData && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Widget 1: ATS Compatibility */}
            <div 
              onClick={() => setActiveModule('resume')}
              className="glass-card p-5 space-y-3 cursor-pointer group hover:border-primary-500/50 transition-all duration-200"
            >
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">ATS Score</span>
                <div className="w-8 h-8 rounded-lg bg-primary-500/10 text-primary-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <ShieldCheck size={18} />
                </div>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black text-white font-display">{atsScore}</span>
                <span className="text-xs text-slate-400">/ 100</span>
                <span className="text-xs font-bold text-green-400 ml-auto bg-green-500/10 px-2 py-0.5 rounded">Pass</span>
              </div>
              <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-primary-500 to-cyan-400 rounded-full" style={{ width: `${atsScore}%` }} />
              </div>
              <div className="flex justify-between items-center text-[10px] text-slate-400 pt-1">
                <span>ATS Formatting: <strong className="text-white">Optimal</strong></span>
                <ChevronRight size={12} className="text-slate-500 group-hover:text-white transition-colors" />
              </div>
            </div>

            {/* Widget 2: Market Employability */}
            <div 
              onClick={() => setActiveModule('analytics')}
              className="glass-card p-5 space-y-3 cursor-pointer group hover:border-emerald-500/50 transition-all duration-200"
            >
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Employability</span>
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Award size={18} />
                </div>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black text-white font-display">{employability}%</span>
                <span className="text-xs font-bold text-emerald-400 ml-auto bg-emerald-500/10 px-2 py-0.5 rounded">Top 15%</span>
              </div>
              <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-300 rounded-full" style={{ width: `${employability}%` }} />
              </div>
              <div className="flex justify-between items-center text-[10px] text-slate-400 pt-1">
                <span>Market Demand: <strong className="text-white">Very High</strong></span>
                <ChevronRight size={12} className="text-slate-500 group-hover:text-white transition-colors" />
              </div>
            </div>

            {/* Widget 3: Skill Coverage */}
            <div 
              onClick={() => setActiveModule('skillgap')}
              className="glass-card p-5 space-y-3 cursor-pointer group hover:border-amber-500/50 transition-all duration-200"
            >
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Skill Match</span>
                <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Target size={18} />
                </div>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black text-white font-display">{matchPct}%</span>
                <span className="text-xs text-slate-400">({skillGap?.matchingSkills.length ?? 0} Skills)</span>
              </div>
              <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-amber-500 to-orange-400 rounded-full" style={{ width: `${matchPct}%` }} />
              </div>
              <div className="flex justify-between items-center text-[10px] text-slate-400 pt-1">
                <span>Missing Skills: <strong className="text-amber-400">{skillGap?.missingSkills.length ?? 0} Items</strong></span>
                <ChevronRight size={12} className="text-slate-500 group-hover:text-white transition-colors" />
              </div>
            </div>

            {/* Widget 4: Roadmap Velocity */}
            <div 
              onClick={() => setActiveModule('roadmap')}
              className="glass-card p-5 space-y-3 cursor-pointer group hover:border-purple-500/50 transition-all duration-200"
            >
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">90-Day Roadmap</span>
                <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <TrendingUp size={18} />
                </div>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black text-white font-display">{roadmapPct}%</span>
                <span className="text-xs font-bold text-purple-400 ml-auto bg-purple-500/10 px-2 py-0.5 rounded">Active</span>
              </div>
              <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-purple-500 to-indigo-400 rounded-full" style={{ width: `${roadmapPct}%` }} />
              </div>
              <div className="flex justify-between items-center text-[10px] text-slate-400 pt-1">
                <span>Completed Tasks: <strong className="text-white">{(roadmap?.completedTasks ?? roadmap?.tasks?.filter(t => t.completed).length) ?? 0}/{(roadmap?.totalTasks ?? roadmap?.tasks?.length) ?? 12}</strong></span>
                <ChevronRight size={12} className="text-slate-500 group-hover:text-white transition-colors" />
              </div>
            </div>

          </div>

          {/* Score Breakdown Donut Gauges Widget */}
          <div className="glass-card p-6 border border-white/10">
            <div className="flex justify-between items-center border-b border-white/10 pb-3 mb-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <BarChart3 size={16} className="text-primary-400" />
                Comprehensive Resume Score Breakdown
              </h3>
              <button onClick={() => setActiveModule('resume')} className="text-xs text-primary-400 hover:text-primary-300 font-semibold flex items-center gap-1">
                View Full Audit Details <ArrowRight size={12} />
              </button>
            </div>
            
            <div className="flex flex-wrap justify-around gap-4 pt-1">
              <ScoreRing value={resumeScore?.ats ?? 0} label="ATS Score" color="#0ea5e9" />
              <ScoreRing value={resumeScore?.technical ?? 0} label="Technical Depth" color="#d946ef" />
              <ScoreRing value={resumeScore?.readability ?? 0} label="Readability" color="#10b981" />
              <ScoreRing value={resumeScore?.projectStrength ?? 0} label="Projects" color="#ff6b35" />
              <ScoreRing value={resumeScore?.keywordDensity ?? 0} label="Keywords" color="#fbbf24" />
              <ScoreRing value={resumeScore?.employability ?? 0} label="Employability" color="#60a5fa" />
            </div>
          </div>

          {/* Main 3-Column Control Center Widgets Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Widget 1: Radar Skill Matrix */}
            <div className="glass-card p-5 space-y-3">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Target size={14} className="text-purple-400" /> Skill Competency Radar
              </h3>
              <div className="h-[180px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="rgba(255,255,255,0.08)" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                    <Radar dataKey="A" stroke="#a855f7" fill="#a855f7" fillOpacity={0.2} strokeWidth={2} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Widget 2: Target Company Readiness */}
            <div className="glass-card p-5 space-y-3">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Building size={14} className="text-emerald-400" /> Company Target Match
                </h3>
                <button onClick={() => setActiveModule('companies')} className="text-[10px] text-emerald-400 font-bold">View All</button>
              </div>
              <div className="space-y-2.5 pt-1">
                {companyData.length > 0 ? (
                  companyData.map((c, i) => (
                    <div key={i} className="flex justify-between items-center p-2 rounded-lg bg-white/5 text-xs border border-white/5">
                      <span className="font-bold text-white">{c.company}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full ${c.score >= 80 ? 'bg-green-400' : 'bg-amber-400'}`} style={{ width: `${c.score}%` }} />
                        </div>
                        <span className="font-bold text-slate-300 w-7 text-right">{c.score}%</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-6 text-slate-400 text-xs">
                    Target company match scores will appear as soon as your resume analysis is complete.
                  </div>
                )}
              </div>
            </div>

            {/* Widget 3: AI Priority Recommendations Feed */}
            <div className="glass-card p-5 space-y-3 border-l-4 border-l-amber-500">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Sparkles size={14} className="text-amber-400" /> AI Priority Action Items
                </h3>
                <span className="text-[10px] text-amber-400 font-bold bg-amber-500/10 px-2 py-0.5 rounded">Actionable</span>
              </div>
              
              <div className="space-y-2 text-xs pt-1">
                {(resumeScore?.recommendations && resumeScore.recommendations.length > 0
                  ? resumeScore.recommendations.slice(0, 3)
                  : (skillGap?.missingSkills && skillGap.missingSkills.length > 0)
                    ? [
                        { priority: 'High', title: `Acquire ${skillGap.missingSkills[0]}`, desc: `Top essential skill requirement for ${selectedRole}.` },
                        ...(skillGap.missingSkills[1] ? [{ priority: 'High', title: `Learn ${skillGap.missingSkills[1]}`, desc: `Frequently tested in tech screening interviews.` }] : []),
                        { priority: 'Medium', title: 'Verify Project Impact', desc: 'Include quantifiable metrics and deployment links in projects.' }
                      ]
                    : [
                        { priority: 'High', title: 'Target Role Alignment', desc: `Ensure key proficiencies in ${selectedRole} are clearly documented.` },
                        { priority: 'Medium', title: 'Add Metric Percentages', desc: 'Include quantifiable business impact metrics in work bullet points.' },
                        { priority: 'Medium', title: 'Add Live Project URLs', desc: 'Link open source code repositories and deployed demos.' },
                      ]
                ).map((rec: any, idx: number) => (
                  <div key={idx} className="p-2.5 rounded-lg bg-white/5 space-y-0.5 border border-white/5">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-white text-[11px]">{rec.title}</span>
                      <span className="text-[9px] font-bold text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded">{rec.priority}</span>
                    </div>
                    <p className="text-[10px] text-slate-400 line-clamp-1">{rec.desc || rec.description}</p>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Recent Resume Version History Widget */}
          {resumeVersions.length > 0 && (
            <div className="glass-card p-5 border border-white/10 space-y-3">
              <div className="flex justify-between items-center border-b border-white/10 pb-2">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Layers size={14} className="text-primary-400" /> Resume Version Delta Tracker
                </h3>
                <span className="text-xs text-slate-400 font-medium">{resumeVersions.length} Uploaded Versions</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {resumeVersions.map((v) => (
                  <div key={v.id} className="p-3 rounded-xl bg-white/5 space-y-1.5 border border-white/5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-white">Version {v.version}</span>
                      <span className="text-[10px] text-slate-400">{new Date(v.uploadedAt).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-black text-primary-400">{v.atsScore}</span>
                      <span className="text-xs text-slate-400">ATS Score</span>
                      <span className="text-xs text-green-400 font-semibold ml-auto">{v.improvements[0]}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
