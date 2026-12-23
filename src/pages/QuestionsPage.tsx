import { useState, useMemo, useEffect } from 'react';
import { INTERVIEW_QUESTIONS } from '../data/staticData';
import { useApp } from '../context/AppContext';
import { saveInterviewRecordToFirestore, fetchInterviewHistoryFromFirestore } from '../firebase/firestoreSync';
import {
  HelpCircle, ChevronDown, ChevronUp, Search, BookOpen, Code2, Brain,
  Users, Database, Shield, Zap, MessageSquare, Filter, Star, Target,
  CheckCircle, Clock, Award, TrendingUp, Sparkles, X, BarChart2, Check
} from 'lucide-react';

type Category = 'all' | 'aptitude' | 'coding' | 'technical' | 'hr' | 'oops' | 'sql' | 'dsa';
type Difficulty = 'all' | 'Easy' | 'Medium' | 'Hard';

const CATEGORY_META: Record<string, { label: string; icon: any; color: string; desc: string }> = {
  all:       { label: 'All Topics',  icon: Sparkles,      color: '#6366f1', desc: 'All question categories combined' },
  aptitude:  { label: 'Aptitude',    icon: Brain,          color: '#8b5cf6', desc: 'Logical & quantitative reasoning' },
  coding:    { label: 'Coding',      icon: Code2,          color: '#0ea5e9', desc: 'Live coding & problem solving' },
  technical: { label: 'Technical',   icon: Zap,            color: '#f59e0b', desc: 'Domain-specific knowledge' },
  hr:        { label: 'HR & Soft',   icon: MessageSquare,  color: '#10b981', desc: 'Behavioral & soft skill questions' },
  oops:      { label: 'OOP',         icon: Target,         color: '#ec4899', desc: 'Object-oriented programming concepts' },
  sql:       { label: 'SQL',         icon: Database,       color: '#06b6d4', desc: 'Database queries & optimization' },
  dsa:       { label: 'DSA',         icon: BarChart2,      color: '#f97316', desc: 'Data structures & algorithms' },
};

const DIFF_CONFIG: Record<string, { color: string; bg: string; border: string }> = {
  Easy:   { color: '#10b981', bg: 'rgba(16,185,129,0.1)',  border: 'rgba(16,185,129,0.3)'  },
  Medium: { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)',  border: 'rgba(245,158,11,0.3)'  },
  Hard:   { color: '#ef4444', bg: 'rgba(239,68,68,0.1)',   border: 'rgba(239,68,68,0.3)'   },
};

const CATEGORIES: Category[] = ['all', 'aptitude', 'coding', 'technical', 'hr', 'oops', 'sql', 'dsa'];

export default function QuestionsPage() {
  const { user } = useApp();
  const [category, setCategory] = useState<Category>('all');
  const [difficulty, setDifficulty] = useState<Difficulty>('all');
  const [expanded, setExpanded] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [bookmarked, setBookmarked] = useState<Set<string>>(new Set());
  const [practicedIds, setPracticedIds] = useState<Set<string>>(new Set());

  // Load practiced question history from Firebase Firestore (synced with Android)
  useEffect(() => {
    if (!user?.id) return;
    fetchInterviewHistoryFromFirestore(user.id).then(history => {
      if (history && history.length > 0) {
        setPracticedIds(new Set(history.map(h => h.questionId)));
      }
    }).catch(err => console.warn('[FirestoreSync] Load interview history warning:', err));
  }, [user?.id]);

  const togglePracticed = async (q: any) => {
    const isNowPracticed = !practicedIds.has(q.id);
    setPracticedIds(prev => {
      const next = new Set(prev);
      isNowPracticed ? next.add(q.id) : next.delete(q.id);
      return next;
    });

    if (user?.id && isNowPracticed) {
      await saveInterviewRecordToFirestore(user.id, {
        questionId: q.id,
        questionText: q.question,
        category: q.category,
        difficulty: q.difficulty,
        userAnswer: '',
        aiFeedback: '',
        score: 100,
      });
    }
  };

  const filtered = useMemo(() => 
    INTERVIEW_QUESTIONS.filter(q =>
      (category === 'all' || q.category === category) &&
      (difficulty === 'all' || q.difficulty === difficulty) &&
      (q.question.toLowerCase().includes(search.toLowerCase()))
    ),
    [category, difficulty, search]
  );

  const stats = useMemo(() => ({
    easy:   INTERVIEW_QUESTIONS.filter(q => q.difficulty === 'Easy').length,
    medium: INTERVIEW_QUESTIONS.filter(q => q.difficulty === 'Medium').length,
    hard:   INTERVIEW_QUESTIONS.filter(q => q.difficulty === 'Hard').length,
  }), []);

  const toggleBookmark = (id: string) => {
    setBookmarked(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Hero Header */}
      <div className="glass-card p-6 sm:p-8 relative overflow-hidden border border-white/10">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/8 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10">
          <div className="section-label w-fit"><HelpCircle size={14} className="mr-1 inline text-primary-400" /> Interview Intelligence</div>
          <h2 className="text-2xl sm:text-3xl font-display font-bold text-white">
            Company <span className="gradient-text">Question Bank</span>
          </h2>
          <p className="text-slate-400 mt-1 text-sm">
            {INTERVIEW_QUESTIONS.length} curated questions across 8 categories — with model answers, difficulty ratings & company tags
          </p>

          {/* Stats Bar */}
          <div className="flex flex-wrap items-center gap-3 mt-5">
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 border border-white/10">
              <span className="text-[11px] font-bold text-slate-400 uppercase">Total</span>
              <span className="text-sm font-black text-white">{INTERVIEW_QUESTIONS.length}</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl border" style={{ background: DIFF_CONFIG.Easy.bg, borderColor: DIFF_CONFIG.Easy.border }}>
              <CheckCircle size={13} color={DIFF_CONFIG.Easy.color} />
              <span className="text-[11px] font-bold" style={{ color: DIFF_CONFIG.Easy.color }}>Easy · {stats.easy}</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl border" style={{ background: DIFF_CONFIG.Medium.bg, borderColor: DIFF_CONFIG.Medium.border }}>
              <Clock size={13} color={DIFF_CONFIG.Medium.color} />
              <span className="text-[11px] font-bold" style={{ color: DIFF_CONFIG.Medium.color }}>Medium · {stats.medium}</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl border" style={{ background: DIFF_CONFIG.Hard.bg, borderColor: DIFF_CONFIG.Hard.border }}>
              <Award size={13} color={DIFF_CONFIG.Hard.color} />
              <span className="text-[11px] font-bold" style={{ color: DIFF_CONFIG.Hard.color }}>Hard · {stats.hard}</span>
            </div>
            {bookmarked.size > 0 && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30">
                <Star size={13} className="text-amber-400 fill-amber-400" />
                <span className="text-[11px] font-bold text-amber-400">{bookmarked.size} Saved</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Search + Difficulty Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex items-center gap-3 flex-1 px-4 py-3 rounded-xl border border-white/10 bg-white/5 focus-within:border-primary-500/50 transition-colors">
          <Search size={16} className="text-slate-500 flex-shrink-0" />
          <input
            className="bg-transparent flex-1 text-sm text-slate-200 outline-none placeholder-slate-600"
            placeholder="Search questions, topics, or companies..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {search && (
            <button onClick={() => setSearch('')} className="text-slate-500 hover:text-white transition-colors">
              <X size={14} />
            </button>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Filter size={14} className="text-slate-500" />
          {(['all', 'Easy', 'Medium', 'Hard'] as Difficulty[]).map(d => (
            <button key={d} onClick={() => setDifficulty(d)}
              className="px-3 py-2.5 rounded-xl text-xs font-semibold transition-all"
              style={difficulty === d
                ? d === 'all'
                  ? { background: 'linear-gradient(135deg,var(--theme-primary),var(--theme-secondary))', color: '#fff' }
                  : { background: DIFF_CONFIG[d]?.bg, color: DIFF_CONFIG[d]?.color, border: `1px solid ${DIFF_CONFIG[d]?.border}` }
                : { background: 'rgba(255,255,255,0.05)', color: '#94a3b8', border: '1px solid rgba(255,255,255,0.08)' }}>
              {d === 'all' ? 'All Levels' : d}
            </button>
          ))}
        </div>
      </div>

      {/* Category Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
        {CATEGORIES.map(cat => {
          const meta = CATEGORY_META[cat];
          const Icon = meta.icon;
          const count = cat === 'all' ? INTERVIEW_QUESTIONS.length : INTERVIEW_QUESTIONS.filter(q => q.category === cat).length;
          const isActive = category === cat;
          return (
            <button key={cat} onClick={() => setCategory(cat)}
              className="flex flex-col items-center gap-1.5 p-3 rounded-xl border transition-all group hover:scale-105"
              style={isActive
                ? { background: `${meta.color}18`, border: `1px solid ${meta.color}50`, boxShadow: `0 0 16px ${meta.color}20` }
                : { background: 'rgba(255,255,255,0.03)', borderColor: 'rgba(255,255,255,0.08)' }
              }>
              <div className="w-8 h-8 rounded-lg flex items-center justify-center transition-all"
                style={{ background: isActive ? `${meta.color}25` : 'rgba(255,255,255,0.05)' }}>
                <Icon size={16} style={{ color: isActive ? meta.color : '#64748b' }} />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wide" style={{ color: isActive ? meta.color : '#94a3b8' }}>
                {meta.label}
              </span>
              <span className="text-[10px] font-black" style={{ color: isActive ? '#fff' : '#64748b' }}>{count}</span>
            </button>
          );
        })}
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between">
        <p className="text-xs text-slate-500">
          Showing <span className="text-white font-bold">{filtered.length}</span> questions
          {category !== 'all' && <span className="text-primary-400"> · {CATEGORY_META[category].label}</span>}
          {difficulty !== 'all' && <span style={{ color: DIFF_CONFIG[difficulty]?.color }}> · {difficulty}</span>}
        </p>
        {(search || category !== 'all' || difficulty !== 'all') && (
          <button onClick={() => { setSearch(''); setCategory('all'); setDifficulty('all'); }}
            className="text-xs text-slate-500 hover:text-white flex items-center gap-1 transition-colors">
            <X size={12} /> Clear filters
          </button>
        )}
      </div>

      {/* Question Cards */}
      <div className="space-y-2.5">
        {filtered.length === 0 ? (
          <div className="glass-card p-12 text-center flex flex-col items-center gap-3">
            <HelpCircle size={40} className="text-slate-600" />
            <p className="text-slate-400 font-medium">No questions found</p>
            <p className="text-slate-500 text-xs">Try adjusting your filters or search term</p>
          </div>
        ) : filtered.map((q, idx) => {
          const diff = DIFF_CONFIG[q.difficulty] ?? DIFF_CONFIG.Medium;
          const catMeta = CATEGORY_META[q.category] ?? CATEGORY_META.technical;
          const CatIcon = catMeta.icon;
          const isOpen = expanded === q.id;
          const isBookmarked = bookmarked.has(q.id);

          return (
            <div key={q.id}
              className="rounded-2xl border overflow-hidden transition-all duration-300 group"
              style={{
                borderColor: isOpen ? `${catMeta.color}40` : 'rgba(255,255,255,0.08)',
                background: isOpen ? `${catMeta.color}06` : 'rgba(255,255,255,0.02)',
                boxShadow: isOpen ? `0 0 24px ${catMeta.color}12` : 'none'
              }}>
              {/* Question Header */}
              <div className="flex items-start gap-3 p-4">
                {/* Index + Category Icon */}
                <div className="flex-shrink-0 flex flex-col items-center gap-1.5">
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center"
                    style={{ background: `${catMeta.color}15`, border: `1px solid ${catMeta.color}30` }}>
                    <CatIcon size={15} style={{ color: catMeta.color }} />
                  </div>
                  <span className="text-[9px] text-slate-600 font-mono">{String(idx + 1).padStart(2, '0')}</span>
                </div>

                {/* Question Body */}
                <button className="flex-1 text-left" onClick={() => setExpanded(isOpen ? null : q.id)}>
                  <p className="text-sm font-semibold text-white leading-relaxed group-hover:text-primary-300 transition-colors">
                    {q.question}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 mt-2.5">
                    {/* Difficulty badge */}
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                      style={{ background: diff.bg, color: diff.color, border: `1px solid ${diff.border}` }}>
                      {q.difficulty}
                    </span>
                    {/* Category badge */}
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                      style={{ background: `${catMeta.color}12`, color: catMeta.color, border: `1px solid ${catMeta.color}25` }}>
                      {catMeta.label}
                    </span>
                    {/* Company tag */}
                    {q.company && (
                      <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-white/8 text-slate-400 border border-white/12">
                        🏢 {q.company}
                      </span>
                    )}
                  </div>
                </button>

                {/* Actions */}
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  {/* Mark as Practiced button */}
                  <button 
                    onClick={() => togglePracticed(q)}
                    title={practicedIds.has(q.id) ? "Practiced (Saved to Supabase)" : "Mark as Practiced"}
                    className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all ${
                      practicedIds.has(q.id)
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow-glow-green'
                        : 'bg-white/5 border border-white/10 text-slate-500 hover:text-white'
                    }`}
                  >
                    <Check size={13} strokeWidth={practicedIds.has(q.id) ? 3 : 2} />
                  </button>

                  <button onClick={() => toggleBookmark(q.id)}
                    className="w-7 h-7 rounded-lg flex items-center justify-center transition-all hover:scale-110"
                    style={isBookmarked
                      ? { background: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.4)' }
                      : { background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <Star size={13} style={{ color: isBookmarked ? '#f59e0b' : '#475569', fill: isBookmarked ? '#f59e0b' : 'none' }} />
                  </button>
                  <button onClick={() => setExpanded(isOpen ? null : q.id)}
                    className="w-7 h-7 rounded-lg flex items-center justify-center bg-white/5 border border-white/10 transition-all hover:bg-white/10">
                    {isOpen ? <ChevronUp size={14} className="text-slate-400" /> : <ChevronDown size={14} className="text-slate-400" />}
                  </button>
                </div>
              </div>

              {/* Expanded Answer */}
              {isOpen && q.answer && (
                <div className="mx-4 mb-4 rounded-xl overflow-hidden border" style={{ borderColor: `${catMeta.color}25`, background: 'rgba(0,0,0,0.25)' }}>
                  <div className="flex items-center gap-2 px-4 py-2 border-b" style={{ borderColor: `${catMeta.color}20`, background: `${catMeta.color}08` }}>
                    <BookOpen size={13} style={{ color: catMeta.color }} />
                    <span className="text-[11px] font-black uppercase tracking-wider" style={{ color: catMeta.color }}>
                      Model Answer
                    </span>
                  </div>
                  <div className="p-4">
                    <p className="text-xs text-slate-300 leading-relaxed">{q.answer}</p>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
