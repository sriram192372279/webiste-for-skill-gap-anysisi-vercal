import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { getPartialSkillMatches, extractSkills } from '../engine/analyzer';
import {
  Target, CheckCircle, XCircle, AlertCircle, Upload, BookOpen, Clock, ExternalLink,
  ChevronDown, ChevronUp, Flame, Zap, Sparkles, Layers, ArrowRight, Check,
  Compass, RefreshCw
} from 'lucide-react';

// Learning resources & metadata per skill
const SKILL_LEARNING: Record<string, { time: string; priority: 'critical' | 'high' | 'medium'; effort: 'low' | 'medium' | 'high'; why: string; resources: { label: string; url: string; type: 'video' | 'docs' | 'practice' }[] }> = {
  'JavaScript': {
    time: '3–4 weeks', priority: 'critical', effort: 'medium',
    why: 'Core language for web development — required for almost every frontend & backend role.',
    resources: [
      { label: 'JavaScript.info (Best free guide)', url: 'https://javascript.info', type: 'docs' },
      { label: 'Traversy Media – JS Crash Course', url: 'https://youtube.com/watch?v=hdI2bqOjy3c', type: 'video' },
      { label: 'LeetCode – JS Problems', url: 'https://leetcode.com/problemset/?topicSlugs=javascript', type: 'practice' },
    ],
  },
  'TypeScript': {
    time: '1–2 weeks', priority: 'high', effort: 'low',
    why: 'Type-safe JS used in most modern codebases; expected in senior roles.',
    resources: [
      { label: 'TypeScript Official Docs', url: 'https://www.typescriptlang.org/docs/', type: 'docs' },
      { label: 'Net Ninja – TypeScript Tutorial', url: 'https://youtube.com/watch?v=2pZmKW9-I_k', type: 'video' },
      { label: 'TypeScript Exercises', url: 'https://typescript-exercises.github.io', type: 'practice' },
    ],
  },
  'React': {
    time: '3–5 weeks', priority: 'critical', effort: 'medium',
    why: 'Most in-demand frontend library; used by 40%+ of job listings.',
    resources: [
      { label: 'React Official Docs (react.dev)', url: 'https://react.dev', type: 'docs' },
      { label: 'Scrimba – Learn React for Free', url: 'https://scrimba.com/learn/learnreact', type: 'video' },
      { label: 'Frontend Mentor – React Challenges', url: 'https://www.frontendmentor.io', type: 'practice' },
    ],
  },
  'Node.js': {
    time: '2–3 weeks', priority: 'high', effort: 'medium',
    why: 'Essential for backend JS development; powers REST APIs and microservices.',
    resources: [
      { label: 'Node.js Official Docs', url: 'https://nodejs.org/en/docs', type: 'docs' },
      { label: 'Traversy Media – Node.js Crash Course', url: 'https://youtube.com/watch?v=fBNz5xF-Kx4', type: 'video' },
      { label: 'Exercism – JavaScript Track', url: 'https://exercism.org/tracks/javascript', type: 'practice' },
    ],
  },
  'SQL': {
    time: '2–3 weeks', priority: 'critical', effort: 'low',
    why: 'Required for any role involving data. Almost every company uses relational databases.',
    resources: [
      { label: 'SQLZoo – Interactive SQL', url: 'https://sqlzoo.net', type: 'practice' },
      { label: 'Mode Analytics SQL Tutorial', url: 'https://mode.com/sql-tutorial/', type: 'docs' },
      { label: 'CS50 – SQL Lecture', url: 'https://cs50.harvard.edu/x/', type: 'video' },
    ],
  },
  'Docker': {
    time: '1–2 weeks', priority: 'high', effort: 'low',
    why: 'Containerization is standard in modern deployments; expected in DevOps & backend roles.',
    resources: [
      { label: 'Docker Official Get Started', url: 'https://docs.docker.com/get-started/', type: 'docs' },
      { label: 'TechWorld with Nana – Docker Tutorial', url: 'https://youtube.com/watch?v=3c-iBn73dDE', type: 'video' },
      { label: 'Play with Docker', url: 'https://labs.play-with-docker.com', type: 'practice' },
    ],
  },
  'AWS': {
    time: '3–4 weeks', priority: 'high', effort: 'high',
    why: 'Top cloud platform; AWS certifications significantly boost employability.',
    resources: [
      { label: 'AWS Free Tier + Documentation', url: 'https://aws.amazon.com/free/', type: 'docs' },
      { label: 'FreeCodeCamp – AWS Full Course', url: 'https://youtube.com/watch?v=ulprqHHWlng', type: 'video' },
      { label: 'AWS Skill Builder', url: 'https://skillbuilder.aws', type: 'practice' },
    ],
  },
  'Git': {
    time: '3–5 days', priority: 'critical', effort: 'low',
    why: 'Version control is a day-one skill. No team works without Git.',
    resources: [
      { label: 'Pro Git Book (Free)', url: 'https://git-scm.com/book/en/v2', type: 'docs' },
      { label: 'Git & GitHub Crash Course', url: 'https://youtube.com/watch?v=RGOj5yH7evk', type: 'video' },
      { label: 'Learn Git Branching (Interactive)', url: 'https://learngitbranching.js.org', type: 'practice' },
    ],
  },
  'REST APIs': {
    time: '1–2 weeks', priority: 'high', effort: 'low',
    why: 'APIs are how modern apps communicate. REST is the industry standard.',
    resources: [
      { label: 'REST API Design Guide', url: 'https://restfulapi.net', type: 'docs' },
      { label: 'Traversy Media – REST API Tutorial', url: 'https://youtube.com/watch?v=Q-BpqyOT3a8', type: 'video' },
      { label: 'Postman Learning Center', url: 'https://learning.postman.com', type: 'practice' },
    ],
  },
  'System Design': {
    time: '4–6 weeks', priority: 'high', effort: 'high',
    why: 'Required for senior roles and FAANG interviews. Tests your engineering thinking.',
    resources: [
      { label: 'System Design Primer (GitHub)', url: 'https://github.com/donnemartin/system-design-primer', type: 'docs' },
      { label: 'Gaurav Sen – System Design Playlist', url: 'https://youtube.com/playlist?list=PLMCXHnjXnTnvo6alSjVkgxV-VH6EPyvoX', type: 'video' },
      { label: 'Pramp – Mock Interviews', url: 'https://www.pramp.com', type: 'practice' },
    ],
  },
  'Python': {
    time: '3–5 weeks', priority: 'critical', effort: 'medium',
    why: '#1 language for Data Science and ML; also widely used in backend automation.',
    resources: [
      { label: 'Python Official Tutorial', url: 'https://docs.python.org/3/tutorial/', type: 'docs' },
      { label: 'Corey Schafer – Python Tutorials', url: 'https://youtube.com/playlist?list=PL-osiE80TeTt2d9bfVyTiXJA-UTHn6WwU', type: 'video' },
      { label: 'HackerRank – Python Practice', url: 'https://www.hackerrank.com/domains/python', type: 'practice' },
    ],
  },
  'Machine Learning': {
    time: '6–10 weeks', priority: 'critical', effort: 'high',
    why: 'Core domain skill for Data Science / ML Engineer roles.',
    resources: [
      { label: 'Andrew Ng – ML Specialization (Coursera)', url: 'https://coursera.org/specializations/machine-learning-introduction', type: 'video' },
      { label: 'Scikit-learn Documentation', url: 'https://scikit-learn.org/stable/user_guide.html', type: 'docs' },
      { label: 'Kaggle – ML Competitions', url: 'https://www.kaggle.com/competitions', type: 'practice' },
    ],
  },
  'Kubernetes': {
    time: '2–3 weeks', priority: 'high', effort: 'medium',
    why: 'Industry standard for container orchestration in cloud-native applications.',
    resources: [
      { label: 'Kubernetes Official Docs', url: 'https://kubernetes.io/docs/home/', type: 'docs' },
      { label: 'TechWorld with Nana – K8s Tutorial', url: 'https://youtube.com/watch?v=X48VuDVv0do', type: 'video' },
      { label: 'Killer.sh – K8s Practice', url: 'https://killer.sh', type: 'practice' },
    ],
  },
  'Kotlin': {
    time: '3–4 weeks', priority: 'critical', effort: 'medium',
    why: 'Official Android development language replacing Java.',
    resources: [
      { label: 'Kotlin Official Docs', url: 'https://kotlinlang.org/docs/', type: 'docs' },
      { label: 'Philipp Lackner – Android + Kotlin', url: 'https://youtube.com/c/PhilippLackner', type: 'video' },
      { label: 'Kotlin Koans', url: 'https://play.kotlinlang.org/koans', type: 'practice' },
    ],
  },
  'GraphQL': {
    time: '1–2 weeks', priority: 'medium', effort: 'low',
    why: 'Modern API query language adopted by many tech companies as REST alternative.',
    resources: [
      { label: 'GraphQL Official Docs', url: 'https://graphql.org/learn/', type: 'docs' },
      { label: 'Traversy Media – GraphQL Crash Course', url: 'https://youtube.com/watch?v=BcLNfwF04Kw', type: 'video' },
      { label: 'Apollo Odyssey (Hands-on)', url: 'https://www.apollographql.com/tutorials/', type: 'practice' },
    ],
  },
  'CI/CD': {
    time: '1–2 weeks', priority: 'high', effort: 'low',
    why: 'Automating builds & deployments is expected in modern engineering teams.',
    resources: [
      { label: 'GitHub Actions Docs', url: 'https://docs.github.com/en/actions', type: 'docs' },
      { label: 'TechWorld Nana – CI/CD Pipeline', url: 'https://youtube.com/watch?v=R8_veQiYBjI', type: 'video' },
      { label: 'GitHub Actions – Starter Workflows', url: 'https://github.com/actions/starter-workflows', type: 'practice' },
    ],
  },
};

const PRIORITY_CONFIG = {
  critical: { label: 'Critical Prerequisite', color: '#ef4444', bg: 'rgba(239,68,68,0.1)', icon: Flame },
  high: { label: 'High Priority', color: '#f97316', bg: 'rgba(249,115,22,0.1)', icon: Zap },
  medium: { label: 'Medium Priority', color: '#fbbf24', bg: 'rgba(251,191,36,0.1)', icon: AlertCircle },
};

const RESOURCE_TYPE_CONFIG = {
  video: { label: '▶ Video Course', color: '#ef4444' },
  docs: { label: '📄 Official Docs', color: '#60a5fa' },
  practice: { label: '🏋 Practice Lab', color: '#10b981' },
};

function SkillLearnCard({ skill, index, simulated, onToggleSimulate }: { skill: string; index: number; simulated: boolean; onToggleSimulate: () => void }) {
  const [open, setOpen] = useState(index === 0);
  const info = SKILL_LEARNING[skill];

  if (!info) {
    return (
      <div className="glass-card p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold text-white flex-shrink-0 bg-primary-600">{index + 1}</div>
          <div>
            <p className="text-sm font-semibold text-white">{skill}</p>
            <p className="text-xs text-slate-400">Search on YouTube, official docs, and practice on LeetCode / HackerRank.</p>
          </div>
        </div>
        <button 
          onClick={onToggleSimulate}
          className={`py-1 px-2.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
            simulated ? 'bg-green-500/20 text-green-400 border border-green-500/40' : 'bg-white/5 text-slate-400 hover:text-white'
          }`}
        >
          {simulated ? <Check size={12} /> : '+'} {simulated ? 'Simulated' : 'Simulate'}
        </button>
      </div>
    );
  }

  const pConf = PRIORITY_CONFIG[info.priority];
  const PIcon = pConf.icon;

  return (
    <div className={`glass-card overflow-hidden transition-all duration-200 border ${simulated ? 'border-green-500/40 bg-green-500/5' : 'border-white/10'}`}>
      <div className="p-4 flex items-center justify-between gap-3 text-left">
        <button onClick={() => setOpen(o => !o)} className="flex items-center gap-3 flex-1 text-left min-w-0">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold text-white flex-shrink-0 bg-primary-600">{index + 1}</div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <p className="text-sm font-bold text-white">{skill}</p>
              <span className="flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-semibold"
                style={{ background: pConf.bg, color: pConf.color }}>
                <PIcon size={10} />{pConf.label}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
              <Clock size={11} /> {info.time} to learn • Effort: <span className="capitalize font-semibold text-slate-300">{info.effort}</span>
            </p>
          </div>
        </button>

        <div className="flex items-center gap-2">
          {/* Simulator Toggle Checkbox */}
          <button 
            onClick={onToggleSimulate}
            className={`py-1.5 px-3 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              simulated 
                ? 'bg-green-500 text-slate-950 font-black shadow-glow-green' 
                : 'bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10'
            }`}
          >
            {simulated ? <Check size={14} /> : <PlusIcon />}
            {simulated ? 'Simulated Learned' : 'Simulate Learning'}
          </button>
          
          <button onClick={() => setOpen(o => !o)} className="p-1 text-slate-400 hover:text-white">
            {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="px-4 pb-4 space-y-3 border-t border-white/10 pt-3">
          <p className="text-xs text-slate-300">💡 <span className="text-slate-200 font-medium">{info.why}</span></p>
          <div className="space-y-2">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wide flex items-center gap-1"><BookOpen size={11} /> Verified Learning Resources</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              {info.resources.map(r => {
                const rtConf = RESOURCE_TYPE_CONFIG[r.type];
                return (
                  <a key={r.label} href={r.url} target="_blank" rel="noreferrer"
                    className="flex items-center gap-2 p-2.5 rounded-xl hover:scale-[1.02] transition-all group bg-white/5 border border-white/10">
                    <span className="text-[10px] px-2 py-0.5 rounded-full font-bold flex-shrink-0"
                      style={{ background: 'rgba(255,255,255,0.08)', color: rtConf.color }}>{rtConf.label}</span>
                    <span className="text-xs text-slate-300 group-hover:text-white transition-colors flex-1 truncate">{r.label}</span>
                    <ExternalLink size={12} className="text-slate-500 group-hover:text-white flex-shrink-0" />
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function SkillGapPage() {
  const { skillGap, setActiveModule, resumeText, jobDescription, setJobDescription, jdAnalysis } = useApp();
  const [simulatedSkills, setSimulatedSkills] = useState<string[]>([]);
  const [jdDraft, setJdDraft] = useState(jobDescription || '');

  if (!skillGap) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div>
          <div className="section-label w-fit"><Target size={14} className="mr-1 inline text-primary-400" /> Career Intelligence Hub</div>
          <h2 className="text-2xl font-display font-bold text-white">Skill Gap Analysis</h2>
          <p className="text-slate-400 mt-1">See exactly which skills you're missing for your target role</p>
        </div>
        <div className="glass-card p-12 text-center flex flex-col items-center gap-4 border-2 border-dashed border-primary-500/20">
          <Target size={48} className="text-primary-400/40" />
          <p className="text-slate-300 text-lg font-bold">No Resume Skill Analysis Available</p>
          <p className="text-slate-400 text-sm max-w-md">Upload your resume to perform a comprehensive data-driven skill gap audit against target industry requirements.</p>
          <button onClick={() => setActiveModule('resume')} className="btn-primary flex items-center gap-2 mt-2 font-bold">
            <Upload size={16} /> Analyze My Resume Now
          </button>
        </div>
      </div>
    );
  }

  const { matchingSkills, missingSkills, matchPercentage, role } = skillGap;
  const resumeFoundSkills = extractSkills(resumeText || '');
  const partialMatches = getPartialSkillMatches(missingSkills, resumeFoundSkills);
  const partialBySkill = new Map(partialMatches.map(p => [p.skill.toLowerCase(), p]));

  // Real-time Simulated Score Calculation
  const totalBase = matchingSkills.length + missingSkills.length;
  const simulatedMatchCount = matchingSkills.length + simulatedSkills.length;
  const simulatedPct = Math.min(100, Math.round((simulatedMatchCount / (totalBase || 1)) * 100));

  const toggleSimulate = (skill: string) => {
    setSimulatedSkills(prev => 
      prev.includes(skill) ? prev.filter(s => s !== skill) : [...prev, skill]
    );
  };

  // Quick Wins (Low Effort) vs Core Investments (Medium/High Effort)
  const quickWins = missingSkills.filter(s => SKILL_LEARNING[s]?.effort === 'low' || !SKILL_LEARNING[s]);
  const coreInvestments = missingSkills.filter(s => SKILL_LEARNING[s]?.effort === 'medium' || SKILL_LEARNING[s]?.effort === 'high');

  const matchColor = simulatedPct >= 75 ? '#10b981' : simulatedPct >= 50 ? '#f59e0b' : '#ef4444';

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Header */}
      <div className="glass-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="section-label w-fit"><Compass size={14} className="mr-1 inline text-primary-400" /> Career Intelligence Hub</div>
          <h2 className="text-2xl font-display font-bold text-white">Skill Gap Matrix & Simulator</h2>
          <p className="text-slate-400 mt-1 text-xs sm:text-sm">Real-time skill coverage audit and interactive learning simulator for <span className="text-primary-400 font-bold">{role}</span></p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button onClick={() => setActiveModule('resume-maker')} className="btn-primary py-2.5 px-4 text-xs font-bold flex items-center gap-2 shadow-glow-blue whitespace-nowrap">
            <Sparkles size={14} className="text-amber-300" /> Improve my resume <ArrowRight size={14} />
          </button>
          <button onClick={() => setActiveModule('roadmap')} className="btn-secondary py-2.5 px-3 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap">
            <Compass size={14} /> Learning Roadmap
          </button>
        </div>
      </div>

      {/* Interactive "What-If" Skill Simulator Banner */}
      <div className="glass-card p-6 border-l-4 space-y-4" style={{ borderColor: matchColor }}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <div className="text-center">
              <div className="text-5xl font-black font-display tracking-tight" style={{ color: matchColor }}>
                {simulatedPct}%
              </div>
              <p className="text-xs text-slate-400 font-semibold uppercase mt-0.5">
                {simulatedSkills.length > 0 ? 'Simulated Match' : 'Current Match'}
              </p>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-white">Role Skills Alignment</span>
                {simulatedSkills.length > 0 && (
                  <span className="text-xs font-black text-green-400 bg-green-500/10 px-2 py-0.5 rounded-full border border-green-500/30">
                    +{simulatedPct - matchPercentage}% Boost Simulated
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">
                {simulatedPct >= 75
                  ? '🎉 Competitive Candidate Match! You possess the key requirements expected by hiring managers.'
                  : simulatedPct >= 50
                  ? '📈 Solid Baseline Match. Acquiring 2–3 quick win skills will elevate your profile to Top-Tier.'
                  : '⚠️ Foundational Gaps Detected. Focus on the critical prerequisite skills highlighted below.'}
              </p>
            </div>
          </div>

          {/* Simulator Reset Button */}
          {simulatedSkills.length > 0 && (
            <button onClick={() => setSimulatedSkills([])} className="btn-secondary py-1.5 px-3 text-xs flex items-center gap-1 text-slate-400 hover:text-white">
              <RefreshCw size={12} /> Reset Simulator
            </button>
          )}
        </div>

        {/* Progress Bar */}
        <div className="w-full h-3 bg-slate-900 rounded-full overflow-hidden p-0.5 border border-white/10">
          <div 
            className="h-full rounded-full transition-all duration-500 bg-gradient-to-r from-primary-500 via-teal-400 to-green-400" 
            style={{ width: `${simulatedPct}%` }} 
          />
        </div>
      </div>

      {/* Dual Skill Matrix (Skills You Have vs Missing Skills) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Matched Skills Card */}
        <div className="glass-card p-6 space-y-4">
          <div className="flex justify-between items-center border-b border-white/10 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <CheckCircle size={18} className="text-green-400" />
              Verified Matching Skills ({matchingSkills.length})
            </h3>
            <span className="text-[10px] font-bold text-green-400 bg-green-500/10 px-2 py-0.5 rounded">ATS Validated</span>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            {matchingSkills.map(skill => (
              <span key={skill} className="px-3 py-1.5 rounded-lg bg-green-500/10 text-green-300 border border-green-500/30 text-xs font-semibold flex items-center gap-1.5">
                <Check size={12} className="text-green-400" /> {skill}
              </span>
            ))}
            {matchingSkills.length === 0 && <p className="text-xs text-slate-500 italic">No matching skills detected in uploaded resume.</p>}
          </div>
        </div>

        {/* Missing Skills Card */}
        <div className="glass-card p-6 space-y-4">
          <div className="flex justify-between items-center border-b border-white/10 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <XCircle size={18} className="text-red-400" />
              Missing Core Requirements ({missingSkills.length})
            </h3>
            <span className="text-[10px] font-bold text-red-400 bg-red-500/10 px-2 py-0.5 rounded">Action Required</span>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            {missingSkills.map(skill => {
              const isSim = simulatedSkills.includes(skill);
              return (
                <button 
                  key={skill} 
                  onClick={() => toggleSimulate(skill)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                    isSim 
                      ? 'bg-green-500 text-slate-950 font-bold shadow-glow-green scale-105' 
                      : 'bg-red-500/10 text-red-300 border border-red-500/30 hover:border-red-400'
                  }`}
                >
                  {isSim ? <Check size={12} /> : <XCircle size={12} className="text-red-400" />} {skill}
                </button>
              );
            })}
            {missingSkills.length === 0 && <p className="text-xs text-green-400 font-bold">🎉 Perfect Skill Coverage! You possess all required competencies.</p>}
          </div>
          {missingSkills.length > 0 && (
            <div className="pt-2 border-t border-white/10 space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Why These Skills Are Flagged & Related Matches
              </p>
              <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                {missingSkills.map(skill => {
                  const partial = partialBySkill.get(skill.toLowerCase());
                  return (
                    <div key={skill} className="p-2.5 rounded-lg bg-white/5 border border-white/10 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-white">{skill}</span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${partial ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30' : 'bg-red-500/15 text-red-300 border border-red-500/30'}`}>
                          {partial ? 'Partial Match' : 'Missing'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {partial
                          ? partial.reason
                          : `Required for ${role}, but "${skill}" (or known aliases) was not detected in your resume.`}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

      </div>

      {/* Custom Job Description Analyzer (synced with Android) */}
      <div className="glass-card p-6 space-y-4 border border-white/10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div>
            <h3 className="text-sm font-bold text-white">Job Description (JD) Skill Matcher</h3>
            <p className="text-xs text-slate-400">
              Extracts technical vs non-technical and required vs preferred skills using the exact same engine as Android.
            </p>
          </div>
          {jdAnalysis && jdAnalysis.technicalSkills.length + jdAnalysis.nonTechnicalSkills.length > 0 && (
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-primary-500/15 text-primary-300 border border-primary-500/30 w-fit">
              JD Coverage: {jdAnalysis.coveragePct}%
            </span>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <textarea
            value={jdDraft}
            onChange={e => setJdDraft(e.target.value)}
            rows={4}
            placeholder="Paste a target job description here to compare required & preferred skills against your resume..."
            className="w-full input-field text-xs leading-relaxed resize-y"
          />
          <div className="flex gap-2 justify-end">
            {jdDraft && (
              <button
                onClick={() => { setJdDraft(''); setJobDescription(''); }}
                className="btn-secondary py-2 px-3 text-xs font-bold"
              >
                Clear
              </button>
            )}
            <button
              onClick={() => setJobDescription(jdDraft)}
              className="btn-primary py-2 px-4 text-xs font-bold"
            >
              Analyze Job Description
            </button>
          </div>
        </div>
        {jdAnalysis && (jdAnalysis.technicalSkills.length > 0 || jdAnalysis.nonTechnicalSkills.length > 0) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-2">
              <p className="text-xs font-bold text-white">Technical Skills ({jdAnalysis.technicalSkills.length})</p>
              <div className="flex flex-wrap gap-1.5">
                {jdAnalysis.technicalSkills.map(s => (
                  <span key={s} className={`text-[11px] px-2 py-0.5 rounded border ${jdAnalysis.matchedSkills.includes(s) ? 'bg-green-500/10 text-green-300 border-green-500/30' : 'bg-red-500/10 text-red-300 border-red-500/30'}`}>
                    {s}
                  </span>
                ))}
              </div>
              {jdAnalysis.nonTechnicalSkills.length > 0 && (
                <>
                  <p className="text-xs font-bold text-white pt-2">Non-Technical / Soft Skills ({jdAnalysis.nonTechnicalSkills.length})</p>
                  <div className="flex flex-wrap gap-1.5">
                    {jdAnalysis.nonTechnicalSkills.map(s => (
                      <span key={s} className={`text-[11px] px-2 py-0.5 rounded border ${jdAnalysis.matchedSkills.includes(s) ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30' : 'bg-amber-500/10 text-amber-300 border-amber-500/30'}`}>
                        {s}
                      </span>
                    ))}
                  </div>
                </>
              )}
            </div>
            <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-2">
              <p className="text-xs font-bold text-white">Required ({jdAnalysis.requiredSkills.length}) vs Preferred ({jdAnalysis.preferredSkills.length})</p>
              <div className="text-[11px] text-slate-300 space-y-1">
                <p><strong className="text-red-300">Required:</strong> {jdAnalysis.requiredSkills.join(', ') || 'None detected'}</p>
                <p><strong className="text-amber-300">Preferred:</strong> {jdAnalysis.preferredSkills.join(', ') || 'None specified'}</p>
              </div>
              {jdAnalysis.partialMatches.length > 0 && (
                <div className="pt-2 border-t border-white/10 space-y-1">
                  <p className="text-[11px] font-bold text-amber-300">Partial Matches ({jdAnalysis.partialMatches.length})</p>
                  {jdAnalysis.partialMatches.slice(0, 4).map(pm => (
                    <p key={pm.skill} className="text-[11px] text-slate-400">
                      <strong className="text-white">{pm.skill}:</strong> {pm.reason}
                    </p>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Priority Matrix Cards (Quick Wins vs Core Investments) */}
      {missingSkills.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Quick Wins */}
          <div className="glass-card p-5 space-y-3 border-l-4 border-l-cyan-400">
            <h4 className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
              <Zap size={14} /> Quick Win Skills (1–2 Weeks Effort)
            </h4>
            <p className="text-xs text-slate-400">High-ROI skills that can be acquired quickly to boost your resume ATS score fast:</p>
            <div className="flex flex-wrap gap-2 pt-1">
              {quickWins.map(s => (
                <span key={s} className="px-2.5 py-1 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 text-xs font-medium">
                  {s}
                </span>
              ))}
              {quickWins.length === 0 && <p className="text-xs text-slate-500">All missing skills are core investments.</p>}
            </div>
          </div>

          {/* Core Investments */}
          <div className="glass-card p-5 space-y-3 border-l-4 border-l-purple-400">
            <h4 className="text-xs font-bold text-purple-400 uppercase tracking-wider flex items-center gap-1.5">
              <Layers size={14} /> Core Investments (3–6 Weeks Depth)
            </h4>
            <p className="text-xs text-slate-400">Foundational engineering skills that require dedicated study and hands-on projects:</p>
            <div className="flex flex-wrap gap-2 pt-1">
              {coreInvestments.map(s => (
                <span key={s} className="px-2.5 py-1 rounded bg-purple-500/10 text-purple-300 border border-purple-500/30 text-xs font-medium">
                  {s}
                </span>
              ))}
              {coreInvestments.length === 0 && <p className="text-xs text-slate-500">No high-effort core gaps detected.</p>}
            </div>
          </div>
        </div>
      )}

      {/* Curated Skill Learning Hub per Missing Skill */}
      {missingSkills.length > 0 && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <BookOpen size={18} className="text-primary-400" />
                Curated Skill Upskilling Hub
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">Click any skill to access verified documentation, video courses, and hands-on practice labs</p>
            </div>
          </div>

          <div className="space-y-3">
            {missingSkills.map((skill, i) => (
              <SkillLearnCard 
                key={skill} 
                skill={skill} 
                index={i} 
                simulated={simulatedSkills.includes(skill)}
                onToggleSimulate={() => toggleSimulate(skill)}
              />
            ))}
          </div>

          {/* Bottom Action CTA */}
          <div className="glass-card p-6 text-center space-y-3 bg-gradient-to-r from-primary-900/40 via-slate-900 to-purple-900/40 border border-primary-500/30">
            <h4 className="text-base font-bold text-white">Ready to bridge these skill gaps in 90 Days?</h4>
            <p className="text-xs text-slate-300 max-w-xl mx-auto">Generate a personalized step-by-step 90-day learning roadmap tailored specifically for {role}.</p>
            <button onClick={() => setActiveModule('roadmap')} className="btn-primary py-2.5 px-6 text-xs font-bold inline-flex items-center gap-2 shadow-glow-blue">
              🗺️ Generate 90-Day Learning Roadmap Now <ArrowRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function PlusIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19"></line>
      <line x1="5" y1="12" x2="19" y2="12"></line>
    </svg>
  );
}
