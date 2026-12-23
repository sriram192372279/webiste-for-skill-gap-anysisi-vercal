import { useState, useCallback, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  Upload, FileText, CheckCircle, Loader, X, Zap, Target, Eye, Star,
  Briefcase, ChevronRight, Lock, Map, Brain, Building2, TrendingUp, AlertTriangle, Sparkles,
  ShieldAlert, CheckCircle2, AlertCircle, Layers, ListChecks, ArrowRight,
  Check, ThumbsUp, ThumbsDown, Download, Wand2
} from 'lucide-react';
import { buildCompletedResume, downloadCompletedResumePdf, type CompletedResumeResult } from '../utils/oneClickResumeUpdater';
import { saveUserSyncState } from '../firebase/firestoreSync';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

// Initialize PDF.js worker using local Vite asset URL to bypass CORS
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

function ScoreBar({ label, value, color }: { label: string; value: number; color: string }) {
  const roundedValue = Math.round(value);
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between items-center">
        <span className="text-xs text-slate-400">{label}</span>
        <span className="text-xs font-bold" style={{ color }}>{roundedValue}/100</span>
      </div>
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${roundedValue}%`, background: `linear-gradient(90deg, ${color}, ${color}99)` }} />
      </div>
    </div>
  );
}

const SCORE_COLORS = ['#0ea5e9', '#d946ef', '#00ff88', '#ff6b35', '#fbbf24', '#60a5fa'];

const JOB_ROLES = [
  { id: 'Software Developer', label: 'Software Developer', icon: '💻', desc: 'Full-stack, backend & general dev' },
  { id: 'Java Full Stack Developer', label: 'Java Full Stack', icon: '☕', desc: 'Spring Boot, React & enterprise systems' },
  { id: 'Frontend Developer', label: 'Frontend Developer', icon: '🎨', desc: 'React, Vue, UI/UX engineering' },
  { id: 'Backend Developer', label: 'Backend Developer', icon: '⚙️', desc: 'APIs, databases, server-side' },
  { id: 'Full Stack Developer', label: 'Full Stack Dev', icon: '🔁', desc: 'End-to-end web applications' },
  { id: 'Data Scientist', label: 'Data Scientist', icon: '📊', desc: 'ML, analytics, Python & stats' },
  { id: 'Machine Learning Engineer', label: 'ML Engineer', icon: '🤖', desc: 'Deep learning, MLOps, AI systems' },
  { id: 'Data Analyst', label: 'Data Analyst', icon: '📈', desc: 'SQL, Tableau, business insights' },
  { id: 'DevOps Engineer', label: 'DevOps Engineer', icon: '🚀', desc: 'CI/CD, cloud, Kubernetes' },
  { id: 'Cloud Engineer', label: 'Cloud Engineer', icon: '🌥️', desc: 'AWS, Azure cloud infrastructure' },
  { id: 'Cloud Architect', label: 'Cloud Architect', icon: '☁️', desc: 'Cloud infrastructure & topology design' },
  { id: 'Android Developer', label: 'Android Developer', icon: '📱', desc: 'Kotlin, Jetpack, mobile apps' },
  { id: 'iOS Developer', label: 'iOS Developer', icon: '🍎', desc: 'Swift, SwiftUI, Apple ecosystem' },
  { id: 'QA Automation Engineer', label: 'QA Automation', icon: '🧪', desc: 'Automated testing, Selenium, Cypress' },
  { id: 'Cybersecurity Analyst', label: 'Cybersecurity', icon: '🛡️', desc: 'Security, penetration testing, SOC' },
  { id: 'Product Manager', label: 'Product Manager', icon: '📋', desc: 'Agile, strategy, user stories' },
  { id: 'UI/UX Designer', label: 'UI/UX Designer', icon: '✨', desc: 'Figma, prototyping, user research' },
  { id: 'Database Administrator', label: 'DBA', icon: '🗄️', desc: 'SQL, database tuning, recovery' },
  { id: 'Data Engineer', label: 'Data Engineer', icon: '🔀', desc: 'ETL pipelines, Apache Spark, Airflow' },
  { id: 'Site Reliability Engineer', label: 'SRE', icon: '🚨', desc: 'System reliability, monitoring, SLOs' },
  { id: 'Embedded Systems Engineer', label: 'Embedded Engineer', icon: '📟', desc: 'C/C++, firmware, microcontrollers' },
  { id: 'Game Developer', label: 'Game Developer', icon: '🎮', desc: 'C#, Unity, Unreal physics engines' },
  { id: 'Blockchain Developer', label: 'Blockchain Dev', icon: '⛓️', desc: 'Solidity, smart contracts, dApps' },
  { id: 'Solutions Architect', label: 'Solutions Architect', icon: '🏛️', desc: 'System blueprints, integrations' },
  { id: 'Big Data Engineer', label: 'Big Data Engineer', icon: '📦', desc: 'Hadoop, Spark, Cassandra, massive scale' },
  { id: 'Python Developer', label: 'Python Developer', icon: '🐍', desc: 'Django, FastAPI backend automation' },
  { id: 'Go Developer', label: 'Go Developer', icon: '🐹', desc: 'Golang, concurrent microservices' },
  { id: 'C++ Developer', label: 'C++ Developer', icon: '➕', desc: 'High-performance systems, low latency' },
  { id: 'Salesforce Developer', label: 'Salesforce Dev', icon: '☁️', desc: 'Apex, LWC custom CRM setups' },
  { id: 'Network Engineer', label: 'Network Engineer', icon: '🔌', desc: 'IP routing, switching, firewalls' },
  { id: 'Security Engineer', label: 'Security Engineer', icon: '🔑', desc: 'App security, cloud IAM, cryptography' },
  { id: 'Systems Administrator', label: 'SysAdmin', icon: '🖥️', desc: 'Linux server management, backups' },
];

const INDUSTRIES = [
  'Technology & Software',
  'Banking & Finance',
  'Management Consulting',
  'Healthcare & Biotech',
  'E-commerce & Retail',
  'Media & Entertainment',
  'Automotive & Aerospace',
  'Education & EdTech'
];

const LOCKED_CARDS = [
  { title: 'Skill Gap Analysis', desc: 'Identify critical technology gaps in your skill set.', icon: Target, color: 'var(--theme-primary)' },
  { title: 'Learning Roadmap', desc: 'Personalized study schedule with verified courses & labs.', icon: Map, color: '#f87171' },
  { title: 'Interview Preparation', desc: 'Generate customized HR and technical interview drills.', icon: Brain, color: 'var(--theme-secondary)' },
  { title: 'Company Preparation', desc: 'Review specific interview pipelines for target companies.', icon: Building2, color: '#fbbf24' },
  { title: 'Career Mentor', desc: 'Interactive AI coaching agent for career development.', icon: Sparkles, color: '#60a5fa' },
];

// Intelligent text extractor from files (PDF, TXT, DOCX fallback)
async function extractTextFromBuffer(buffer: ArrayBuffer, file: File): Promise<string> {
  const fileName = file.name.toLowerCase();

  if (fileName.endsWith('.txt')) {
    const decoder = new TextDecoder('utf-8');
    return decoder.decode(buffer);
  }

  if (fileName.endsWith('.pdf')) {
    try {
      const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buffer) });
      const pdf = await loadingTask.promise;
      let fullText = '';

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        // Preserve visual lines using Y-coordinate + hasEOL so headings, bullets & sections stay intact
        const pageLines: string[] = [];
        let currentLine = '';
        let lastY: number | null = null;
        for (const item of textContent.items as any[]) {
          const str = item.str || '';
          const y = Array.isArray(item.transform) ? Math.round(item.transform[5]) : null;
          if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
            if (currentLine.trim()) pageLines.push(currentLine.trim());
            currentLine = str;
          } else {
            currentLine +=
              (currentLine && str && !currentLine.endsWith(' ') && !str.startsWith(' ') ? ' ' : '') + str;
          }
          if (item.hasEOL) {
            if (currentLine.trim()) pageLines.push(currentLine.trim());
            currentLine = '';
            lastY = null;
          } else if (y !== null) {
            lastY = y;
          }
        }
        if (currentLine.trim()) pageLines.push(currentLine.trim());
        fullText += pageLines.join('\n') + '\n';
      }
      return fullText.trim();
    } catch (error) {
      console.error("PDF Extraction error:", error);
      return "Error extracting PDF text. Please paste the resume text manually.";
    }
  }

  // Fallback raw binary extraction for docx or other formats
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
  const cleanText = text
    // eslint-disable-next-line no-control-regex
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return cleanText;
}

function StatusTracker({ status }: { status: 'not_uploaded' | 'uploaded' | 'completed' }) {
  return (
    <div className="glass-card p-4 flex flex-col md:flex-row justify-between items-center gap-4 border border-white/10">
      <div className="flex items-center gap-2">
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Setup Progress:</span>
        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${status === 'completed' ? 'bg-green-500/15 text-green-400' :
            status === 'uploaded' ? 'bg-blue-500/15 text-blue-400 animate-pulse' :
              'bg-slate-500/15 text-slate-400'
          }`}>
          {status === 'completed' ? '✓ Analysis Completed' :
            status === 'uploaded' ? '• Resume Uploaded' :
              '• Not Uploaded'}
        </span>
      </div>
      <div className="flex items-center gap-2 sm:gap-4 flex-wrap">
        {[
          { id: 'not_uploaded', label: '1. Upload Resume', active: status === 'uploaded' || status === 'completed', current: status === 'not_uploaded' },
          { id: 'uploaded', label: '2. Career Setup', active: status === 'completed', current: status === 'uploaded' },
          { id: 'completed', label: '3. Features Unlocked', active: status === 'completed', current: status === 'completed' }
        ].map(step => (
          <div key={step.id} className="flex items-center gap-2">
            <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${step.active ? 'bg-green-500 text-white' : step.current ? 'bg-primary-500 text-white animate-pulse' : 'bg-white/5 text-slate-500'
              }`}>
              {step.active ? '✓' : ''}
            </div>
            <span className={`text-xs font-medium ${step.active ? 'text-green-400' : step.current ? 'text-white' : 'text-slate-500'}`}>
              {step.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function AnalyzingProcess({ role }: { role: string }) {
  const [step, setStep] = useState(0);
  const steps = [
    'Extracting semantic text blocks...',
    'Running NLP against ATS keywords...',
    'Evaluating project strength & readability...',
    'Generating predictive skill gaps...',
    'Creating personalized career roadmap...'
  ];

  useEffect(() => {
    const int = setInterval(() => {
      setStep(s => Math.min(s + 1, steps.length - 1));
    }, 450);
    return () => clearInterval(int);
  }, [steps.length]);

  return (
    <div className="glass-card p-8 text-center flex flex-col items-center justify-center border border-primary-500/20 shadow-glow-blue relative overflow-hidden">
      <div className="absolute -top-12 -left-12 w-32 h-32 rounded-full bg-primary-500/10 blur-2xl animate-pulse-slow" />
      <div className="w-20 h-20 relative mb-6">
        <div className="absolute inset-0 rounded-full border-4 border-primary-500/20 animate-ping" />
        <div className="absolute inset-0 rounded-full border-4 border-t-primary-500 border-r-accent-500 border-primary-500/20 animate-spin" />
        <div className="absolute inset-0 flex items-center justify-center">
          <Brain size={28} className="text-primary-400 animate-pulse" />
        </div>
      </div>
      <h3 className="text-xl font-bold text-white mb-1">Analyzing Resume</h3>
      <p className="text-xs text-slate-400 mb-6">Evaluating compatibility for <span className="text-primary-400 font-bold">{role}</span></p>

      <div className="space-y-3 w-full max-w-sm text-left mx-auto">
        {steps.map((s, i) => (
          <div key={i} className={`flex items-center gap-3 transition-all duration-300 ${i <= step ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}`}>
            {i < step ? (
              <CheckCircle size={16} className="text-green-500 flex-shrink-0" />
            ) : i === step ? (
              <Loader size={16} className="text-primary-400 animate-spin flex-shrink-0" />
            ) : (
              <div className="w-4 h-4 rounded-full border border-slate-700 flex-shrink-0" />
            )}
            <span className={`text-sm ${i < step ? 'text-slate-400' : i === step ? 'text-white font-medium' : 'text-slate-600'}`}>{s}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ResumePage() {
  const {
    user, skillGap, resumeText, resumeScore, isAnalyzing, analyzeResume, setActiveModule,
    setSelectedRole, selectedRole, setSelectedCompany, selectedCompany,
    setSelectedIndustry, selectedIndustry, jobDescription, setJobDescription
  } = useApp();
  const [dragging, setDragging] = useState(false);
  const [fileName, setFileName] = useState('');
  const [localText, setLocalText] = useState(resumeText);
  const [tab, setTab] = useState<'upload' | 'paste'>('upload');
  const [parsing, setParsing] = useState(false);

  // Step: 'input' | 'career' | 'done'
  const [step, setStep] = useState<'input' | 'career' | 'done'>(resumeScore ? 'done' : 'input');

  const [chosenRole, setChosenRole] = useState(selectedRole || 'Software Developer');
  const [chosenIndustry] = useState(selectedIndustry || 'Technology & Software');
  const [chosenCompany, setChosenCompany] = useState(selectedCompany || 'Google');
  const [localJd, setLocalJd] = useState(jobDescription || '');
  const [fileError, setFileError] = useState<string | null>(null);
  const [isCompleting, setIsCompleting] = useState(false);
  const [completedResult, setCompletedResult] = useState<CompletedResumeResult | null>(null);

  const handleOneClickCompleteResume = async () => {
    if (!resumeScore || !(localText || resumeText).trim()) return;
    setIsCompleting(true);
    try {
      const sourceText = (localText || resumeText).trim();
      const matched = skillGap?.matchingSkills || [];
      const missingReq = resumeScore.missingRequiredSkills || skillGap?.missingSkills || [];
      const missingPref = resumeScore.missingPreferredSkills || [];
      const role = chosenRole || selectedRole || 'Software Developer';
      const company = chosenCompany || selectedCompany || '';
      const industry = chosenIndustry || selectedIndustry || 'Technology & Software';

      const result = buildCompletedResume(
        sourceText,
        resumeScore,
        matched,
        missingReq,
        missingPref,
        role,
        company,
        industry,
        user
      );

      setCompletedResult(result);

      // Sync the generated completed resume as a SEPARATE field (keeps original uploaded resume untouched!)
      if (user?.id) {
        saveUserSyncState(user.id, {
          completedResume: {
            candidateName: result.parsedHeader.name,
            email: result.parsedHeader.email,
            phone: result.parsedHeader.phone,
            linkedin: result.parsedHeader.linkedin,
            github: result.parsedHeader.github,
            targetRole: role,
            summary: result.sections.summary,
            skillGroups: result.sections.skillGroups,
            addedSkills: result.addedSkills,
            experienceLines: result.sections.experienceLines,
            projectLines: result.sections.projectLines,
            educationLines: result.sections.educationLines,
            certificationLines: result.sections.certificationLines,
            extraLines: result.sections.extraLines,
            fixesApplied: result.fixesApplied,
            beforeScore: result.beforeScore,
            afterScore: result.afterScore,
            beforeAts: result.beforeAts,
            afterAts: result.afterAts,
            updatedAtMs: Date.now(),
          },
        }).catch(() => {});
      }

      // Download clean ATS-ready A4 PDF WITHOUT overwriting or syncing over the user's original uploaded resume!
      await downloadCompletedResumePdf(result, role);
    } catch (err) {
      console.error('One-Click Complete Resume error:', err);
      setFileError('Could not generate the corrected PDF. Please try again.');
    } finally {
      setIsCompleting(false);
    }
  };

  const MAX_FILE_SIZE_MB = 10;
  const processFile = useCallback((file: File) => {
    const allowedTypes = [
      'application/pdf',
      'text/plain',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    const allowedExtensions = ['.pdf', '.txt', '.docx'];
    setFileError(null);

    // 1. Extension check
    const ext = '.' + file.name.split('.').pop()?.toLowerCase();
    if (!allowedExtensions.includes(ext)) {
      setFileError(`Unsupported file type "${ext}". Please upload a PDF, TXT, or DOCX file.`);
      return;
    }

    // 2. MIME type check (best-effort — browsers may omit this for some files)
    if (file.type && !allowedTypes.includes(file.type)) {
      setFileError(`File appears to be "${file.type}". Only PDF, plain text, and DOCX resumes are accepted.`);
      return;
    }

    // 3. Size limit
    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      setFileError(`File is too large (${(file.size / 1024 / 1024).toFixed(1)} MB). Maximum allowed size is ${MAX_FILE_SIZE_MB} MB.`);
      return;
    }

    setFileName(file.name);
    setParsing(true);
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const buffer = ev.target?.result as ArrayBuffer;
      const extractedText = await extractTextFromBuffer(buffer, file);

      // Check if extraction succeeded — reject empty or error results
      if (!extractedText || extractedText.trim().length < 20) {
        if (extractedText?.startsWith('Error extracting')) {
          setFileError('Could not extract text from this PDF. It may be a scanned image. Please paste your resume text manually instead.');
        } else {
          setFileError('The file appears to be empty or contains no readable text. Please check the file and try again.');
        }
        setFileName('');
        setParsing(false);
        return;
      }

      setLocalText(extractedText);
      setParsing(false);
    };
    reader.onerror = () => {
      setFileError('Failed to read the file. Please try again.');
      setParsing(false);
    };
    reader.readAsArrayBuffer(file);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (!file) return;
    processFile(file);
  }, [processFile]);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    processFile(file);
  };

  const handleProceedToCareer = () => {
    if (!localText && !fileName) return;
    setStep('career');
  };

  const handleStartAnalysis = () => {
    // Guard: require real extracted text
    if (!localText || localText.trim().length < 20) {
      setFileError('Please upload a valid resume or paste your resume text before analyzing.');
      return;
    }
    setSelectedRole(chosenRole);
    setSelectedIndustry(chosenIndustry);
    setSelectedCompany(chosenCompany);
    setJobDescription(localJd);
    setStep('done');
    analyzeResume(
      localText,
      chosenRole,
      chosenCompany,
      chosenIndustry,
      localJd,
      fileName || 'Pasted_Resume.txt'
    );
  };

  const scoreEntries = resumeScore ? [
    { label: 'ATS Score', value: resumeScore.ats },
    { label: 'Technical Score', value: resumeScore.technical },
    { label: 'Readability', value: resumeScore.readability },
    { label: 'Project Strength', value: resumeScore.projectStrength },
    { label: 'Keyword Density', value: resumeScore.keywordDensity },
    { label: 'Employability', value: resumeScore.employability },
  ] : [];

  const resumeStatus: 'not_uploaded' | 'uploaded' | 'completed' =
    !localText ? 'not_uploaded' : !resumeScore ? 'uploaded' : 'completed';

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <div className="section-label w-fit">📄 Resume Intelligence Center</div>
        <h2 className="text-2xl font-display font-bold text-white">Multi-Factor Resume Evaluation</h2>
        <p className="text-slate-400 mt-1">Upload your resume and setup target career options to get a full AI intelligence report</p>
      </div>

      {/* Progress Status Tracker */}
      <StatusTracker status={resumeStatus} />

      {/* ── Step 1: Upload / Paste ── */}
      {step === 'input' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-slide-up">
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
                style={{ background: dragging ? 'rgba(var(--theme-primary-rgb),0.08)' : 'rgba(255,255,255,0.02)' }}>
                <input type="file" accept=".txt,.pdf,.docx" onChange={handleFileInput} onClick={(e) => { (e.target as HTMLInputElement).value = ''; }} className="absolute inset-0 opacity-0 cursor-pointer" />
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: 'rgba(var(--theme-primary-rgb),0.1)' }}>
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

            {fileError && (
              <div className="p-3 rounded-xl border border-red-500/30 bg-red-500/10 text-xs text-red-300 flex items-start gap-2">
                <AlertCircle size={15} className="text-red-400 flex-shrink-0 mt-0.5" />
                <span className="flex-1">{fileError}</span>
                <button type="button" onClick={() => setFileError(null)} aria-label="Dismiss error" className="text-red-400 hover:text-red-200">
                  <X size={13} />
                </button>
              </div>
            )}

            <button
              onClick={handleProceedToCareer}
              disabled={parsing || (!localText && !fileName)}
              className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight size={16} />
              <span>Next: Career Setup</span>
            </button>

            <button
              onClick={() => setActiveModule('resume-maker')}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold transition-all border border-accent-500/30 hover:bg-accent-500/10 text-accent-400 mt-2"
            >
              <Sparkles size={16} />
              Don't have a resume? Build one with AI
            </button>

            <div className="flex items-center gap-2 text-xs text-slate-500 p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)' }}>
              <CheckCircle size={14} className="text-green-500 flex-shrink-0" />
              <span>🔒 Privacy-first: All analysis runs locally. Your resume never leaves your browser.</span>
            </div>
          </div>

          {/* Info Panel */}
          <div className="glass-card p-8 flex flex-col items-center justify-center text-center gap-4">
            <div className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto" style={{ background: 'rgba(var(--theme-primary-rgb),0.08)' }}>
              <FileText size={36} className="text-primary-400/50" />
            </div>
            <div>
              <p className="text-white font-semibold mb-1">How it works</p>
              <ol className="text-sm text-slate-400 space-y-2 text-left list-none">
                {[
                  '📤 Upload or paste your resume (PDF, DOCX, TXT)',
                  '🎯 Select your target job role',
                  '🤖 AI analyzes your skill gaps & resume metrics',
                  '📋 Get a full report of what\'s missing',
                  '🗺️ Follow a personalized study roadmap',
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

      {/* ── Step 2: Career Targets Setup ── */}
      {step === 'career' && (
        <div className="space-y-6 animate-slide-up">
          {/* Header */}
          <div className="glass-card p-5 flex items-center gap-4" style={{ background: 'linear-gradient(135deg,rgba(var(--theme-primary-rgb),0.08),rgba(var(--theme-secondary-rgb),0.08))' }}>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(var(--theme-primary-rgb),0.15)' }}>
              <Briefcase size={20} className="text-primary-400" />
            </div>
            <div className="flex-1">
              <p className="text-white font-semibold">Configure Your Career Targets</p>
              <p className="text-slate-400 text-sm mt-0.5">
                Resume loaded. Provide your target parameters to customize study maps, matches and question banks.
              </p>
            </div>
            <button onClick={() => setStep('input')} className="text-slate-500 hover:text-white transition-colors">
              <X size={18} />
            </button>
          </div>

          {/* Dream Role selection grid */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs text-slate-400 font-semibold block uppercase tracking-wider">
                Or Browse All 30+ Tech Roles Manually:
              </label>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {JOB_ROLES.map(role => (
                <button
                  type="button"
                  key={role.id}
                  onClick={() => setChosenRole(role.id)}
                  className={`glass-card p-4 text-left transition-all duration-200 hover:scale-[1.03] ${chosenRole === role.id ? 'ring-2 ring-primary-500' : ''}`}
                  style={chosenRole === role.id ? { background: 'rgba(var(--theme-primary-rgb),0.1)', borderColor: 'rgba(var(--theme-primary-rgb),0.4)' } : {}}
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
          </div>

          {/* Target Company Benchmark (synced with Android) */}
          <div className="glass-card p-4 space-y-3">
            <label className="text-xs text-slate-400 font-semibold block uppercase tracking-wider">
              Target Company Benchmark:
            </label>
            <div className="flex flex-wrap gap-2">
              {['None (Role Only)', 'Google', 'Amazon', 'Microsoft', 'Meta', 'Apple', 'Netflix', 'TCS', 'Infosys', 'Wipro', 'Accenture', 'Cognizant', 'Adobe', 'Salesforce', 'Oracle', 'Zoho', 'Deloitte'].map(comp => {
                const value = comp === 'None (Role Only)' ? '' : comp;
                const active = chosenCompany === value || (comp === 'None (Role Only)' && !chosenCompany);
                return (
                  <button
                    type="button"
                    key={comp}
                    onClick={() => setChosenCompany(value)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                      active
                        ? 'bg-primary-600/30 border-primary-500 text-white'
                        : 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:border-white/25'
                    }`}
                  >
                    {comp}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional Custom Job Description Analyzer (synced with Android) */}
          <div className="glass-card p-4 space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <label className="text-xs text-slate-400 font-semibold uppercase tracking-wider">
                Optional: Paste Job Description (JD)
              </label>
              <span className="text-[10px] text-primary-400 font-semibold">
                Extracts technical & soft skills + partial matches
              </span>
            </div>
            <textarea
              value={localJd}
              onChange={e => setLocalJd(e.target.value)}
              rows={4}
              placeholder="Paste a job description to compare required vs preferred skills against your resume..."
              className="w-full input-field resize-y text-xs leading-relaxed"
            />
          </div>

          {/* Analyze Button */}
          <button
            onClick={handleStartAnalysis}
            disabled={!chosenRole}
            className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed py-4 text-base font-semibold"
          >
            <Zap size={18} />
            <span>Analyze Resume & Lock Settings</span>
          </button>
        </div>
      )}

      {/* ── Step 3: Results (Only visible once analysis complete or for return visits) ── */}
      {step === 'done' && (
        <div className="space-y-6 animate-slide-up">
          {/* Header Controls Bar */}
          <div className="glass-card p-4 flex flex-col md:flex-row items-center justify-between gap-4" style={{ background: 'rgba(var(--theme-primary-rgb),0.05)' }}>
            <div className="flex items-center gap-3 w-full md:w-auto">
              <FileText size={20} className="text-primary-400 flex-shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-white truncate">{fileName || 'Uploaded / Pasted Resume'}</p>
                <p className="text-xs text-slate-400 mt-0.5">Targeting Role: <span className="text-primary-400 font-bold">{selectedRole}</span> {selectedCompany ? `• ${selectedCompany}` : ''}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 w-full md:w-auto justify-end">
              <button
                onClick={() => setStep('career')}
                className="text-xs px-3 py-2 rounded-xl font-medium text-slate-300 hover:text-white transition-all border border-white/10 hover:border-primary-500/40 flex items-center gap-1.5"
                style={{ background: 'rgba(255,255,255,0.04)' }}
              >
                <Briefcase size={14} />
                <span>Change Target Role</span>
              </button>
              <button
                onClick={() => { setStep('input'); setFileName(''); setLocalText(''); }}
                className="text-xs px-3 py-2 rounded-xl font-medium text-slate-300 hover:text-white transition-all border border-white/10 hover:border-primary-500/40 flex items-center gap-1.5"
                style={{ background: 'rgba(255,255,255,0.06)' }}
              >
                <Upload size={14} />
                <span>Re-upload</span>
              </button>
            </div>
          </div>

          {/* AI ATS Compatibility Estimate Disclaimer Banner */}
          <div className="glass-card p-4 flex items-start gap-3 border border-amber-500/30 bg-amber-500/10 text-amber-200 rounded-2xl">
            <ShieldAlert size={20} className="text-amber-400 flex-shrink-0 mt-0.5" />
            <div className="text-xs space-y-0.5">
              <p className="font-bold text-amber-300 uppercase tracking-wider">AI-Based ATS Compatibility Estimate</p>
              <p className="text-amber-200/90 leading-relaxed">
                This score is an analytical compatibility estimate generated by PDD Final App using standard Applicant Tracking System (ATS) screening heuristics, section parsing, and role keyword matching. It is not an official company score.
              </p>
            </div>
          </div>

          {isAnalyzing ? (
            <AnalyzingProcess role={selectedRole} />
          ) : resumeScore ? (
            <div className="space-y-6">
              {/* Top Overview: Overall Score + 6 Weighted Sub-factor Bars */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Composite Score Card */}
                <div className="glass-card p-6 text-center flex flex-col items-center justify-center relative overflow-hidden" style={{ background: 'linear-gradient(135deg,rgba(var(--theme-primary-rgb),0.12),rgba(var(--theme-secondary-rgb),0.12))' }}>
                  <div className="text-6xl font-display font-black gradient-text mb-2">{resumeScore.overall}</div>
                  <p className="text-white font-bold text-base">Composite ATS Score</p>
                  <p className="text-xs text-slate-400 mt-1">Weighted composite score for <span className="text-primary-400 font-semibold">{selectedRole}</span></p>
                  <div className="mt-4 flex flex-wrap justify-center gap-2">
                    {resumeScore.overall >= 80 ? (
                      <span className="badge-green text-xs py-1 px-3"><Star size={12} className="inline mr-1" /> ATS Match: Excellent</span>
                    ) : resumeScore.overall >= 60 ? (
                      <span className="badge-blue text-xs py-1 px-3"><Star size={12} className="inline mr-1" /> ATS Match: Competitive</span>
                    ) : (
                      <span className="badge-orange text-xs py-1 px-3"><AlertTriangle size={12} className="inline mr-1" /> Needs Optimization</span>
                    )}
                  </div>
                </div>

                {/* Score Breakdown (Weighted factors) */}
                <div className="glass-card p-6 lg:col-span-2 space-y-4">
                  <h3 className="text-sm font-bold text-white flex items-center justify-between border-b border-white/10 pb-3">
                    <span className="flex items-center gap-2"><Target size={16} className="text-primary-400" /> Weighted ATS Scoring Breakdown</span>
                    <span className="text-xs text-slate-400 font-normal">Data-Driven Heuristics</span>
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <ScoreBar label="Skill Coverage (30% Weight)" value={resumeScore.technical} color="#00ff88" />
                    <ScoreBar label="Keyword Density (15% Weight)" value={resumeScore.keywordDensity} color="#fbbf24" />
                    <ScoreBar label="Job Title Alignment (15% Weight)" value={resumeScore.employability} color="#0ea5e9" />
                    <ScoreBar label="Experience & Impact (15% Weight)" value={resumeScore.readability} color="#d946ef" />
                    <ScoreBar label="Projects & Certs (15% Weight)" value={resumeScore.projectStrength} color="#60a5fa" />
                    <ScoreBar label="ATS Formatting (10% Weight)" value={resumeScore.ats} color="#ff6b35" />
                  </div>
                </div>
              </div>

              {/* Evaluation Pipeline Visualizer */}
              {resumeScore.pipelineSteps && (
                <div className="glass-card p-6 space-y-4">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-white/10 pb-3">
                    <Layers size={16} className="text-primary-400" /> ATS Parsing Pipeline Stages
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {resumeScore.pipelineSteps.map((step, idx) => (
                      <div key={idx} className="p-3 rounded-xl border border-white/5 bg-white/5 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-white">{step.step}</span>
                          {step.status === 'pass' ? (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-green-500/20 text-green-400">✓ PASS</span>
                          ) : step.status === 'warning' ? (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400">! WARN</span>
                          ) : (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-red-500/20 text-red-400">× FAIL</span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-400 leading-tight">{step.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Positive Factors vs Negative Factors */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Positive Factors */}
                <div className="glass-card p-6 space-y-4 border-l-4 border-l-green-500">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <ThumbsUp size={16} className="text-green-400" /> Positive Scoring Factors (+ Strengths)
                  </h3>
                  {resumeScore.positiveFactors && resumeScore.positiveFactors.length > 0 ? (
                    <ul className="space-y-2 text-xs text-slate-300">
                      {resumeScore.positiveFactors.map((fact, idx) => (
                        <li key={idx} className="flex items-start gap-2 bg-green-500/5 p-2.5 rounded-xl border border-green-500/10">
                          <CheckCircle2 size={14} className="text-green-400 flex-shrink-0 mt-0.5" />
                          <span>{fact}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-slate-500">No positive factors recorded.</p>
                  )}
                </div>

                {/* Negative Factors / ATS Risks */}
                <div className="glass-card p-6 space-y-4 border-l-4 border-l-amber-500">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <ThumbsDown size={16} className="text-amber-400" /> Negative Scoring Factors (- ATS Risks)
                  </h3>
                  {resumeScore.negativeFactors && resumeScore.negativeFactors.length > 0 ? (
                    <ul className="space-y-2 text-xs text-slate-300">
                      {resumeScore.negativeFactors.map((fact, idx) => (
                        <li key={idx} className="flex items-start gap-2 bg-amber-500/5 p-2.5 rounded-xl border border-amber-500/10">
                          <AlertTriangle size={14} className="text-amber-400 flex-shrink-0 mt-0.5" />
                          <span>{fact}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-slate-500">No negative factors detected!</p>
                  )}
                </div>
              </div>

              {/* Missing Requirements & Keywords Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Missing Required Skills */}
                <div className="glass-card p-6 space-y-4">
                  <h3 className="text-sm font-bold text-white flex items-center justify-between border-b border-white/10 pb-3">
                    <span className="flex items-center gap-2"><Target size={16} className="text-red-400" /> Missing Required Skills</span>
                    {resumeScore.skillCoverage && (
                      <span className="text-xs text-slate-400">{resumeScore.skillCoverage.requiredMatched}/{resumeScore.skillCoverage.requiredTotal} Matched</span>
                    )}
                  </h3>
                  {resumeScore.missingRequiredSkills && resumeScore.missingRequiredSkills.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {resumeScore.missingRequiredSkills.map((sk, idx) => (
                        <span key={idx} className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-red-500/10 text-red-300 border border-red-500/20 flex items-center gap-1.5">
                          <AlertCircle size={12} className="text-red-400" /> {sk}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-green-400 font-semibold flex items-center gap-1">
                      <Check size={14} /> You match all core required skills for {selectedRole}!
                    </p>
                  )}
                </div>

                {/* Missing Preferred Keywords */}
                <div className="glass-card p-6 space-y-4">
                  <h3 className="text-sm font-bold text-white flex items-center justify-between border-b border-white/10 pb-3">
                    <span className="flex items-center gap-2"><Sparkles size={16} className="text-blue-400" /> Missing Preferred Keywords</span>
                    {resumeScore.skillCoverage && (
                      <span className="text-xs text-slate-400">{resumeScore.skillCoverage.preferredMatched}/{resumeScore.skillCoverage.preferredTotal} Matched</span>
                    )}
                  </h3>
                  {resumeScore.missingPreferredSkills && resumeScore.missingPreferredSkills.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {resumeScore.missingPreferredSkills.map((sk, idx) => (
                        <span key={idx} className="px-3 py-1.5 rounded-xl text-xs font-medium bg-blue-500/10 text-blue-300 border border-blue-500/20 flex items-center gap-1.5">
                          • {sk}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-blue-400 font-semibold">You have covered all preferred keywords!</p>
                  )}
                </div>
              </div>

              {/* One-Click Complete Resume & Download PDF */}
              <div className="glass-card p-6 border border-emerald-500/30 space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <Wand2 size={18} className="text-emerald-400" /> One-Click Complete Resume
                    </h3>
                    <p className="text-xs text-slate-400 max-w-xl">
                      Automatically adds all missing required &amp; preferred skills, fixes detected ATS section/title/action-verb issues, updates your live score, and downloads a clean A4 PDF.
                    </p>
                  </div>
                  <button
                    onClick={handleOneClickCompleteResume}
                    disabled={isCompleting}
                    className="btn-primary px-5 py-3 text-sm font-bold flex items-center justify-center gap-2 whitespace-nowrap flex-shrink-0"
                  >
                    {isCompleting ? (
                      <>
                        <Loader size={16} className="animate-spin" /> Building Corrected PDF...
                      </>
                    ) : (
                      <>
                        <Download size={16} /> Complete &amp; Download PDF
                      </>
                    )}
                  </button>
                </div>

                {completedResult && (
                  <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-emerald-400 text-sm font-bold">
                        <CheckCircle2 size={16} /> Corrected Resume PDF Downloaded!
                      </div>
                      <div className="flex items-center gap-3 text-xs font-bold">
                        <span className="px-2.5 py-1 rounded-lg bg-white/10 text-slate-300">
                          Overall: {completedResult.beforeScore} → <span className="text-emerald-400">{completedResult.afterScore}</span>
                        </span>
                        <span className="px-2.5 py-1 rounded-lg bg-white/10 text-slate-300">
                          ATS Format: {completedResult.beforeAts} → <span className="text-emerald-400">{completedResult.afterAts}</span>
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                      <div className="space-y-1">
                        <p className="font-semibold text-white">Fixes Applied ({completedResult.fixesApplied.length})</p>
                        <ul className="space-y-1 text-slate-300">
                          {completedResult.fixesApplied.map((fix, i) => (
                            <li key={i} className="flex items-start gap-1.5">
                              <Check size={12} className="text-emerald-400 mt-0.5 flex-shrink-0" />
                              <span>{fix}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="space-y-1">
                        <p className="font-semibold text-white">Missing Skills Added ({completedResult.addedSkills.length})</p>
                        {completedResult.addedSkills.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {completedResult.addedSkills.map((sk, i) => (
                              <span key={i} className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
                                + {sk}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p className="text-slate-400">No missing skills needed — formatting &amp; summary optimized.</p>
                        )}
                      </div>
                    </div>

                    <p className="text-[11px] text-slate-400">
                      Tip: Review the downloaded PDF and keep only skills/projects you can confidently explain in interviews.
                    </p>
                  </div>
                )}
              </div>

              {/* Prioritized Recommendations */}
              {resumeScore.recommendations && resumeScore.recommendations.length > 0 && (
                <div className="glass-card p-6 space-y-4">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-white/10 pb-3">
                    <Zap size={16} className="text-amber-400" /> Highest-Priority ATS Improvements
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {resumeScore.recommendations.map((rec, idx) => (
                      <div key={idx} className="p-4 rounded-xl border border-white/10 bg-white/5 space-y-2 flex flex-col justify-between">
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${rec.priority === 'High' ? 'bg-red-500/20 text-red-400' :
                                rec.priority === 'Medium' ? 'bg-amber-500/20 text-amber-400' :
                                  'bg-blue-500/20 text-blue-400'
                              }`}>
                              {rec.priority} Priority
                            </span>
                            <span className="text-[10px] text-slate-400 font-medium">{rec.category}</span>
                          </div>
                          <p className="text-xs font-bold text-white">{rec.text}</p>
                        </div>
                        <div className="pt-2 border-t border-white/5 text-[11px] text-slate-300 flex items-start gap-1.5">
                          <ArrowRight size={12} className="text-primary-400 flex-shrink-0 mt-0.5" />
                          <span>{rec.action}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Section Analysis Checklist */}
              {resumeScore.sectionAnalysis && (
                <div className="glass-card p-6 space-y-4">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-white/10 pb-3">
                    <ListChecks size={16} className="text-primary-400" /> Resume Section Extraction Checklist
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {resumeScore.sectionAnalysis.map((sec, idx) => (
                      <div key={idx} className="p-3 rounded-xl border border-white/5 bg-white/5 flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${sec.status === 'present' ? 'bg-green-500/20 text-green-400' :
                            sec.status === 'weak' ? 'bg-amber-500/20 text-amber-400' :
                              'bg-slate-500/20 text-slate-500'
                          }`}>
                          {sec.status === 'present' ? '✓' : sec.status === 'weak' ? '!' : '×'}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-white truncate">{sec.name}</p>
                          <p className="text-[10px] text-slate-400 capitalize">{sec.status}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}



              {/* "Improve my resume" Hero CTA Banner */}
              <div className="glass-card p-5 bg-gradient-to-r from-primary-900/60 via-slate-900 to-emerald-900/40 border border-primary-500/40 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-glow-blue animate-fade-in">
                <div className="space-y-1 text-center sm:text-left">
                  <div className="flex items-center gap-2 justify-center sm:justify-start">
                    <span className="text-[10px] font-bold text-amber-400 bg-amber-500/15 px-2 py-0.5 rounded-full border border-amber-500/30 flex items-center gap-1">
                      <Sparkles size={11} /> 1-Click Skill Bridge
                    </span>
                    <span className="text-xs text-slate-400">Targeted ATS Upgrade</span>
                  </div>
                  <h3 className="text-base font-bold text-white">Bridge Your Skill Gaps in Resume Builder</h3>
                  <p className="text-xs text-slate-300">
                    Add missing skills to your resume with one click, polish bullet points with AI, and download an ATS-compliant PDF.
                  </p>
                </div>
                <button
                  onClick={() => setActiveModule('resume-maker')}
                  className="btn-primary py-2.5 px-5 text-xs font-bold flex items-center gap-2 whitespace-nowrap shadow-glow-blue hover:scale-105 transition-transform flex-shrink-0"
                >
                  <Sparkles size={14} className="text-amber-300" /> Improve my resume <ArrowRight size={14} />
                </button>
              </div>

              {/* Navigation Action Buttons */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: 'Improve Resume', mod: 'resume-maker', icon: Sparkles },
                  { label: 'View Skill Gap', mod: 'skillgap', icon: Target },
                  { label: 'Learning Roadmap', mod: 'roadmap', icon: Eye },
                  { label: 'Company Matcher', mod: 'companies', icon: Building2 },
                ].map(({ label, mod, icon: Icon }) => (
                  <button key={mod} onClick={() => setActiveModule(mod)}
                    className="glass-card p-4 flex flex-col items-center gap-2 hover:scale-[1.02] transition-all text-slate-300 hover:text-white border border-primary-500/20 hover:border-primary-500/50">
                    <Icon size={20} className="text-primary-400" />
                    <span className="text-xs font-semibold">{label}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="glass-card p-8 text-center h-full flex flex-col items-center justify-center">
              <div className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: 'rgba(var(--theme-primary-rgb),0.08)' }}>
                <FileText size={36} className="text-primary-400/50" />
              </div>
              <p className="text-slate-400">Upload or paste your resume to see your AI-powered score analysis</p>
            </div>
          )}
        </div>
      )}

      {/* Locked Preview Cards */}
      {!resumeScore && (
        <div className="space-y-4 pt-6 border-t border-white/5 animate-fade-in">
          <div className="flex items-center gap-2">
            <Lock size={16} className="text-slate-500" />
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Locked Features Preview</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {LOCKED_CARDS.map(({ title, desc, icon: Icon, color }) => (
              <div key={title} className="glass-card p-5 border border-white/5 opacity-60 hover:opacity-80 transition-opacity relative group overflow-hidden">
                <div className="absolute top-3 right-3 text-slate-500 group-hover:text-white transition-colors">
                  <Lock size={16} />
                </div>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${color}15` }}>
                    <Icon size={20} style={{ color }} />
                  </div>
                  <h4 className="text-sm font-bold text-white">{title}</h4>
                </div>
                <p className="text-xs text-slate-400">{desc}</p>
                <p className="text-[10px] text-primary-400 mt-3 font-medium flex items-center gap-1">
                  🔒 Upload and analyze your resume to unlock this feature.
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
