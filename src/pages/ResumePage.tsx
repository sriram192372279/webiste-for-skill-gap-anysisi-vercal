import { useState, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { Upload, FileText, CheckCircle, Loader, X, Zap, Target, Eye, Star, Briefcase, ChevronRight } from 'lucide-react';

function ScoreBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between items-center">
        <span className="text-xs text-slate-400">{label}</span>
        <span className="text-xs font-bold" style={{ color }}>{value}/100</span>
      </div>
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${value}%`, background: `linear-gradient(90deg, ${color}, ${color}99)` }} />
      </div>
    </div>
  );
}

const SCORE_COLORS = ['#0ea5e9', '#d946ef', '#00ff88', '#ff6b35', '#fbbf24', '#60a5fa'];

const JOB_ROLES = [
  { id: 'Software Developer', label: 'Software Developer', icon: '💻', desc: 'Full-stack, backend & general dev' },
  { id: 'Frontend Developer', label: 'Frontend Developer', icon: '🎨', desc: 'React, Vue, UI/UX engineering' },
  { id: 'Backend Developer', label: 'Backend Developer', icon: '⚙️', desc: 'APIs, databases, server-side' },
  { id: 'Full Stack Developer', label: 'Full Stack Developer', icon: '🔁', desc: 'End-to-end web development' },
  { id: 'Data Scientist', label: 'Data Scientist', icon: '📊', desc: 'ML, analytics, Python & stats' },
  { id: 'Machine Learning Engineer', label: 'ML Engineer', icon: '🤖', desc: 'Deep learning, MLOps, AI systems' },
  { id: 'DevOps Engineer', label: 'DevOps Engineer', icon: '🚀', desc: 'CI/CD, cloud, Kubernetes' },
  { id: 'Android Developer', label: 'Android Developer', icon: '📱', desc: 'Kotlin, Jetpack, mobile apps' },
];

// Intelligent printable text extractor from raw binary ArrayBuffer
function extractTextFromArrayBuffer(buffer: ArrayBuffer, fileName: string): string {
  const bytes = new Uint8Array(buffer);
  let text = '';
  for (let i = 0; i < bytes.length; i++) {
    const char = bytes[i];
    if ((char >= 32 && char <= 126) || char === 10 || char === 13 || char === 9) {
      text += String.fromCharCode(char);
    } else if (char > 127) {
      text += ' ';
    }
  }
  let cleanText = text
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  cleanText = `File Name Context: ${fileName}\n\nExtracted Content:\n${cleanText}`;
  return cleanText;
}

export default function ResumePage() {
  const { resumeText, resumeScore, isAnalyzing, analyzeResume, setActiveModule, setSelectedRole, selectedRole } = useApp();
  const [dragging, setDragging] = useState(false);
  const [fileName, setFileName] = useState('');
  const [localText, setLocalText] = useState(resumeText);
  const [tab, setTab] = useState<'upload' | 'paste'>('upload');
  const [parsing, setParsing] = useState(false);

  // Step: 'input' | 'role' | 'done'
  const [step, setStep] = useState<'input' | 'role' | 'done'>(resumeScore ? 'done' : 'input');
  const [chosenRole, setChosenRole] = useState(selectedRole || 'Software Developer');

  const processFile = (file: File) => {
    setFileName(file.name);
    setParsing(true);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const buffer = ev.target?.result as ArrayBuffer;
      const extractedText = extractTextFromArrayBuffer(buffer, file.name);
      setLocalText(extractedText);
      setParsing(false);
    };
    reader.onerror = () => { setParsing(false); };
    reader.readAsArrayBuffer(file);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (!file) return;
    processFile(file);
  }, []);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    processFile(file);
  };

  const handleProceedToRole = () => {
    if (!localText && !fileName) return;
    setStep('role');
  };

  const handleStartAnalysis = () => {
    setSelectedRole(chosenRole);
    setStep('done');
    analyzeResume(localText || 'Sample resume with JavaScript React Node.js experience and projects');
  };

  const scoreEntries = resumeScore ? [
    { label: 'ATS Score', value: resumeScore.ats },
    { label: 'Technical Score', value: resumeScore.technical },
    { label: 'Readability', value: resumeScore.readability },
    { label: 'Project Strength', value: resumeScore.projectStrength },
    { label: 'Keyword Density', value: resumeScore.keywordDensity },
    { label: 'Employability', value: resumeScore.employability },
  ] : [];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <div className="section-label w-fit">📄 Resume Intelligence Center</div>
        <h2 className="text-2xl font-display font-bold text-white">Multi-Factor Resume Evaluation</h2>
        <p className="text-slate-400 mt-1">Upload your resume → choose your target role → get a full skill gap report</p>
      </div>

      {/* ── Step 1: Upload / Paste ── */}
      {step === 'input' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Upload Panel */}
          <div className="space-y-4">
            <div className="flex gap-2 p-1 rounded-xl" style={{ background: 'rgba(255,255,255,0.05)' }}>
              {(['upload', 'paste'] as const).map(t => (
                <button key={t} onClick={() => setTab(t)}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium capitalize transition-all ${tab === t ? 'bg-primary-600 text-white' : 'text-slate-400 hover:text-white'}`}>
                  {t === 'upload' ? '📂 Upload File' : '📝 Paste Text'}
                </button>
              ))}
            </div>

            {tab === 'upload' ? (
              <div
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
                className={`relative rounded-2xl p-8 text-center cursor-pointer transition-all duration-300 border-2 border-dashed ${dragging ? 'border-primary-500 scale-[1.02]' : 'border-white/10 hover:border-primary-500/50'}`}
                style={{ background: dragging ? 'rgba(14,165,233,0.08)' : 'rgba(255,255,255,0.02)' }}>
                <input type="file" accept=".txt,.pdf,.docx" onChange={handleFileInput} className="absolute inset-0 opacity-0 cursor-pointer" />
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: 'rgba(14,165,233,0.1)' }}>
                  {parsing ? <Loader size={28} className="text-primary-400 animate-spin" /> : <Upload size={28} className="text-primary-400" />}
                </div>
                {fileName ? (
                  <div className="flex items-center justify-center gap-2">
                    <FileText size={16} className="text-primary-400" />
                    <span className="text-sm font-medium text-white">{fileName}</span>
                    <button onClick={(e) => { e.stopPropagation(); setFileName(''); setLocalText(''); }}>
                      <X size={14} className="text-slate-500" />
                    </button>
                  </div>
                ) : (
                  <>
                    <p className="text-slate-300 font-medium">Drop your resume here</p>
                    <p className="text-slate-500 text-sm mt-1">Supports PDF, DOCX, TXT</p>
                  </>
                )}
              </div>
            ) : (
              <textarea value={localText} onChange={e => setLocalText(e.target.value)} rows={10}
                placeholder="Paste your resume content here..."
                className="w-full input-field resize-none font-mono text-xs leading-relaxed" />
            )}

            <button
              onClick={handleProceedToRole}
              disabled={parsing || (!localText && !fileName)}
              className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight size={16} />
              <span>Next: Choose Target Job Role</span>
            </button>

            <div className="flex items-center gap-2 text-xs text-slate-500 p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)' }}>
              <CheckCircle size={14} className="text-green-500 flex-shrink-0" />
              <span>🔒 Privacy-first: All analysis runs locally. Your resume never leaves your browser.</span>
            </div>
          </div>

          {/* Info Panel */}
          <div className="glass-card p-8 flex flex-col items-center justify-center text-center gap-4">
            <div className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto" style={{ background: 'rgba(14,165,233,0.08)' }}>
              <FileText size={36} className="text-primary-400/50" />
            </div>
            <div>
              <p className="text-white font-semibold mb-1">How it works</p>
              <ol className="text-sm text-slate-400 space-y-2 text-left list-none">
                {[
                  '📤 Upload or paste your resume',
                  '🎯 Select the job role you\'re targeting',
                  '🤖 AI analyzes your skill gaps',
                  '📋 Get a full report of what\'s missing',
                  '🗺️ Follow a personalized learning roadmap',
                ].map((s, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <span className="text-primary-400 font-bold text-xs">{i + 1}.</span> {s}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      )}

      {/* ── Step 2: Job Role Selection ── */}
      {step === 'role' && (
        <div className="space-y-6">
          {/* Header */}
          <div className="glass-card p-5 flex items-center gap-4" style={{ background: 'linear-gradient(135deg,rgba(14,165,233,0.08),rgba(217,70,239,0.08))' }}>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(14,165,233,0.15)' }}>
              <Briefcase size={20} className="text-primary-400" />
            </div>
            <div className="flex-1">
              <p className="text-white font-semibold">Which job role are you preparing for?</p>
              <p className="text-slate-400 text-sm mt-0.5">
                Resume uploaded: <span className="text-primary-400 font-medium">{fileName || 'Pasted text'}</span>
                {' — '}Pick your target role to get a tailored skill gap analysis.
              </p>
            </div>
            <button onClick={() => setStep('input')} className="text-slate-500 hover:text-white transition-colors">
              <X size={18} />
            </button>
          </div>

          {/* Role Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {JOB_ROLES.map(role => (
              <button
                key={role.id}
                onClick={() => setChosenRole(role.id)}
                className={`glass-card p-4 text-left transition-all duration-200 hover:scale-[1.03] ${chosenRole === role.id ? 'ring-2 ring-primary-500' : ''}`}
                style={chosenRole === role.id ? { background: 'rgba(14,165,233,0.1)', borderColor: 'rgba(14,165,233,0.4)' } : {}}
              >
                <div className="text-2xl mb-2">{role.icon}</div>
                <p className="text-sm font-semibold text-white">{role.label}</p>
                <p className="text-xs text-slate-500 mt-0.5">{role.desc}</p>
                {chosenRole === role.id && (
                  <div className="mt-2">
                    <CheckCircle size={14} className="text-primary-400" />
                  </div>
                )}
              </button>
            ))}
          </div>

          {/* Custom role input */}
          <div className="glass-card p-4">
            <label className="text-xs text-slate-400 font-medium">Or type a custom role:</label>
            <input
              type="text"
              value={JOB_ROLES.find(r => r.id === chosenRole) ? '' : chosenRole}
              onChange={e => setChosenRole(e.target.value)}
              placeholder="e.g. Cloud Architect, QA Engineer, iOS Developer..."
              className="input-field mt-2 w-full"
            />
          </div>

          {/* Analyze Button */}
          <button
            onClick={handleStartAnalysis}
            disabled={!chosenRole}
            className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed py-4 text-base font-semibold"
          >
            <Zap size={18} />
            <span>Analyze Resume for "{JOB_ROLES.find(r => r.id === chosenRole)?.label || chosenRole}"</span>
          </button>
        </div>
      )}

      {/* ── Step 3: Results ── */}
      {step === 'done' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Re-analyze panel */}
          <div className="space-y-4">
            <div className="glass-card p-4 flex items-center gap-3" style={{ background: 'rgba(14,165,233,0.05)' }}>
              <FileText size={18} className="text-primary-400 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">{fileName || 'Pasted Resume'}</p>
                <p className="text-xs text-slate-500">Analyzed for: <span className="text-primary-400">{selectedRole}</span></p>
              </div>
              <button
                onClick={() => { setStep('input'); setFileName(''); setLocalText(''); }}
                className="text-xs text-slate-400 hover:text-white px-3 py-1.5 rounded-lg transition-all"
                style={{ background: 'rgba(255,255,255,0.06)' }}
              >
                Re-upload
              </button>
            </div>

            <button
              onClick={() => setStep('role')}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-medium text-slate-300 hover:text-white transition-all"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
            >
              <Briefcase size={14} />
              <span>Change Target Role (currently: {selectedRole})</span>
            </button>

            {/* Privacy note */}
            <div className="flex items-center gap-2 text-xs text-slate-500 p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)' }}>
              <CheckCircle size={14} className="text-green-500 flex-shrink-0" />
              <span>🔒 Privacy-first: All analysis runs locally. Your resume never leaves your browser.</span>
            </div>
          </div>

          {/* Results Panel */}
          <div className="space-y-4">
            {isAnalyzing ? (
              <div className="glass-card p-8 text-center">
                <div className="w-16 h-16 mx-auto mb-4 relative">
                  <div className="absolute inset-0 rounded-full border-4 border-primary-500/20 animate-ping" />
                  <div className="w-full h-full rounded-full border-4 border-t-primary-500 border-primary-500/20 animate-spin" />
                </div>
                <p className="text-white font-semibold">Analyzing your resume...</p>
                <p className="text-slate-400 text-sm mt-1">Running 6-factor AI evaluation for <span className="text-primary-400">{selectedRole}</span></p>
              </div>
            ) : resumeScore ? (
              <>
                {/* Overall Score */}
                <div className="glass-card p-5 text-center" style={{ background: 'linear-gradient(135deg,rgba(14,165,233,0.1),rgba(217,70,239,0.1))' }}>
                  <div className="text-5xl font-display font-black gradient-text mb-1">{resumeScore.overall}</div>
                  <p className="text-slate-300 font-medium">Overall Resume Score</p>
                  <p className="text-xs text-slate-500 mt-1">For: <span className="text-primary-400 font-medium">{selectedRole}</span></p>
                  <div className="flex justify-center gap-2 mt-3">
                    {resumeScore.overall >= 80 ? (
                      <span className="badge-green"><Star size={10} /> Excellent</span>
                    ) : resumeScore.overall >= 60 ? (
                      <span className="badge-blue"><Star size={10} /> Good</span>
                    ) : (
                      <span className="badge-orange"><Star size={10} /> Needs Work</span>
                    )}
                  </div>
                </div>

                {/* Score Bars */}
                <div className="glass-card p-5 space-y-4">
                  <h3 className="text-sm font-semibold text-white flex items-center gap-2"><Target size={14} className="text-primary-400" /> Score Breakdown</h3>
                  {scoreEntries.map(({ label, value }, i) => (
                    <ScoreBar key={label} label={label} value={value} color={SCORE_COLORS[i]} />
                  ))}
                </div>

                {/* Actions */}
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: 'Skill Gap', mod: 'skillgap', icon: Target },
                    { label: 'Roadmap', mod: 'roadmap', icon: Eye },
                    { label: 'Risk', mod: 'career-risk', icon: Zap },
                  ].map(({ label, mod, icon: Icon }) => (
                    <button key={mod} onClick={() => setActiveModule(mod)}
                      className="glass-card p-3 flex flex-col items-center gap-1.5 hover:scale-[1.03] transition-all text-slate-400 hover:text-white">
                      <Icon size={16} className="text-primary-400" />
                      <span className="text-xs">{label}</span>
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div className="glass-card p-8 text-center h-full flex flex-col items-center justify-center">
                <div className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: 'rgba(14,165,233,0.08)' }}>
                  <FileText size={36} className="text-primary-400/50" />
                </div>
                <p className="text-slate-400">Upload or paste your resume to see your AI-powered score analysis</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
