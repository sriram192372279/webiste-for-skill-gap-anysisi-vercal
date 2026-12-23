import { useState, useMemo, useEffect, useRef } from 'react';
import { 
  Download, Save, FileText, Sparkles, Plus, Trash2, Zap, Check, X,
  AlertCircle, ArrowRight, CheckCircle2, Target, BookOpen, Briefcase,
  GraduationCap, Award, Code, User as UserIcon, Layout, Palette, Type,
  Sliders, RefreshCw, Flame, Eye, ThumbsUp, Edit3, ArrowUpRight, Cloud, CloudCheck, Loader
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { parseResumeTextToFormData, extractSkills, type ResumeBuilderFormData } from '../engine/analyzer';
import { saveBuilderDraftToFirestore, fetchBuilderDraftFromFirestore } from '../firebase/firestoreSync';
// @ts-ignore
import html2pdf from 'html2pdf.js';

export type TemplateId = 
  | 'ats-clean'
  | 'modern'
  | 'executive'
  | 'minimalist'
  | 'tech-sidebar'
  | 'compact'
  | 'creative-accent'
  | 'startup-developer'
  | 'corporate-sleek'
  | 'academic'
  | 'timeline'
  | 'nordic'
  | 'metro-grid';

export type FormatTypeId =
  | 'standard'
  | 'compact-1page'
  | 'spacious-exec'
  | 'sidebar-split'
  | 'chronological'
  | 'skills-first'
  | 'academic-detailed'
  | 'hybrid-impact'
  | 'minimalist-clean'
  | 'timeline-flow'
  | 'dense-matrix'
  | 'executive-grid';

export type FontFamily = 
  | 'inter'
  | 'roboto'
  | 'plus-jakarta'
  | 'poppins'
  | 'lato'
  | 'outfit'
  | 'georgia'
  | 'merriweather'
  | 'garamond'
  | 'times'
  | 'playfair'
  | 'jetbrains-mono'
  | 'fira-code';

export type Density = 'compact' | 'standard' | 'spacious';

export type AccentColor = 
  | '#1e293b'
  | '#1e3a8a'
  | '#0ea5e9'
  | '#059669'
  | '#4f46e5'
  | '#7c3aed'
  | '#dc2626'
  | '#d97706'
  | '#0d9488'
  | '#e11d48'
  | '#475569';

export const TEMPLATES_LIST: { id: TemplateId; name: string; badge: string; desc: string }[] = [
  { id: 'ats-clean', name: 'ATS Clean Classic', badge: '100% ATS', desc: 'Single-column with clean dark hairlines' },
  { id: 'modern', name: 'Modern Tech Pro', badge: 'Popular', desc: 'Left accent bar, high-impact headings' },
  { id: 'executive', name: 'Executive Leadership', badge: 'Senior', desc: 'Centered header, prestige double borders' },
  { id: 'minimalist', name: 'Swiss Minimalist', badge: 'Clean', desc: 'Generous whitespace, understated elegance' },
  { id: 'tech-sidebar', name: 'Tech Specialist Sidebar', badge: '2-Column', desc: 'Skills & metadata sidebar on left' },
  { id: 'compact', name: 'Compact 1-Page Pro', badge: 'Dense', desc: 'Tighter spacing, 2-column skills matrix' },
  { id: 'creative-accent', name: 'Vibrant Accent', badge: 'Creative', desc: 'Brand-color headers with modern pill tags' },
  { id: 'startup-developer', name: 'Startup & Indie Dev', badge: 'Dev Focus', desc: 'Monospace code tags and demo links' },
  { id: 'corporate-sleek', name: 'Corporate & Finance', badge: 'Formal', desc: 'Refined deep navy borders & tabular layout' },
  { id: 'academic', name: 'Academic & Research', badge: 'Education', desc: 'Degrees & research certifications at top' },
  { id: 'timeline', name: 'Chronological Timeline', badge: 'Timeline', desc: 'Connected milestone tracker on experience' },
  { id: 'nordic', name: 'Nordic Functional', badge: 'Modern', desc: 'Soft badges, muted contrast hierarchy' },
  { id: 'metro-grid', name: 'Structured Tabular Grid', badge: 'Structured', desc: 'Sharp grid borders and balanced columns' },
];

export const FORMAT_TYPES_LIST: { id: FormatTypeId; name: string; desc: string }[] = [
  { id: 'standard', name: 'Standard ATS (Balanced Margins)', desc: 'Universal 20mm margins, 1-2 pages balanced' },
  { id: 'compact-1page', name: 'Compact 1-Page Fit', desc: 'Condensed margins (12mm), maximum content on single page' },
  { id: 'spacious-exec', name: 'Spacious Executive Margins', desc: 'Generous 25mm margins for executive authority' },
  { id: 'sidebar-split', name: 'Modern Double-Column Split', desc: 'Asymmetric 35/65 split layout for tech specialists' },
  { id: 'chronological', name: 'Chronological Classic', desc: 'Standard career trajectory order (Experience first)' },
  { id: 'skills-first', name: 'Functional / Skills-Centric', desc: 'Places comprehensive skill clusters right below summary' },
  { id: 'academic-detailed', name: 'Academic & Scholarly Detailed', desc: 'Prioritizes education, theses, certs, and projects' },
  { id: 'hybrid-impact', name: 'Hybrid Impact & Projects Focus', desc: 'High emphasis on measurable metrics and projects' },
  { id: 'minimalist-clean', name: 'Minimalist Clean (Zero Dividers)', desc: 'No divider borders, purely whitespace driven' },
  { id: 'timeline-flow', name: 'Connected Timeline Flow', desc: 'Vertical track with milestone dots for career roles' },
  { id: 'dense-matrix', name: 'Dense Keyword Matrix', desc: 'Maximum technical keyword density per square inch' },
  { id: 'executive-grid', name: 'Executive Tabular Grid', desc: 'Structured grid alignments for dates and companies' },
];

export const FONTS_LIST: { id: FontFamily; name: string; category: string }[] = [
  { id: 'inter', name: 'Inter', category: 'Sans-Serif' },
  { id: 'roboto', name: 'Roboto', category: 'Sans-Serif' },
  { id: 'plus-jakarta', name: 'Plus Jakarta', category: 'Sans-Serif' },
  { id: 'poppins', name: 'Poppins', category: 'Sans-Serif' },
  { id: 'lato', name: 'Lato', category: 'Sans-Serif' },
  { id: 'outfit', name: 'Outfit', category: 'Sans-Serif' },
  { id: 'georgia', name: 'Georgia', category: 'Serif' },
  { id: 'merriweather', name: 'Merriweather', category: 'Serif' },
  { id: 'garamond', name: 'Garamond', category: 'Serif' },
  { id: 'times', name: 'Times New Roman', category: 'Serif' },
  { id: 'playfair', name: 'Playfair Display', category: 'Serif' },
  { id: 'jetbrains-mono', name: 'JetBrains Mono', category: 'Monospace' },
  { id: 'fira-code', name: 'Fira Code', category: 'Monospace' },
];

export const ACCENT_COLORS_LIST: { color: AccentColor; name: string }[] = [
  { color: '#1e293b', name: 'Charcoal Black' },
  { color: '#1e3a8a', name: 'Deep Navy' },
  { color: '#0ea5e9', name: 'Tech Cyan' },
  { color: '#059669', name: 'Emerald Green' },
  { color: '#4f46e5', name: 'Royal Indigo' },
  { color: '#7c3aed', name: 'Purple Violet' },
  { color: '#dc2626', name: 'Crimson Ruby' },
  { color: '#d97706', name: 'Warm Amber' },
  { color: '#0d9488', name: 'Modern Teal' },
  { color: '#e11d48', name: 'Rose Fuchsia' },
  { color: '#475569', name: 'Slate Graphite' },
];

export const FONT_MAP: Record<FontFamily, string> = {
  'inter': "'Inter', system-ui, -apple-system, sans-serif",
  'roboto': "'Roboto', sans-serif",
  'plus-jakarta': "'Plus Jakarta Sans', sans-serif",
  'poppins': "'Poppins', sans-serif",
  'lato': "'Lato', sans-serif",
  'outfit': "'Outfit', sans-serif",
  'georgia': "Georgia, 'Times New Roman', serif",
  'merriweather': "'Merriweather', Georgia, serif",
  'garamond': "'Garamond', 'EB Garamond', Georgia, serif",
  'times': "'Times New Roman', Times, serif",
  'playfair': "'Playfair Display', Georgia, serif",
  'jetbrains-mono': "'JetBrains Mono', monospace",
  'fira-code': "'Fira Code', monospace",
};

const SAMPLE_MISSING_SKILLS = ['Docker', 'SQL', 'AWS', 'Kubernetes', 'CI/CD', 'GraphQL'];

// Power action verbs for bullet improvements
const ACTION_VERBS = [
  'Architected', 'Spearheaded', 'Engineered', 'Orchestrated', 'Optimized',
  'Automated', 'Revamped', 'Streamlined', 'Deployed', 'Constructed', 'Implemented'
];

interface SkillConfirmModalProps {
  skill: string;
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

function SkillConfirmModal({ skill, isOpen, onConfirm, onCancel }: SkillConfirmModalProps) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
      <div className="glass-card max-w-md w-full p-6 space-y-4 border border-primary-500/30 shadow-2xl relative">
        <button 
          onClick={onCancel}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg"
        >
          <X size={18} />
        </button>

        <div className="w-12 h-12 rounded-xl bg-primary-500/15 border border-primary-500/30 flex items-center justify-center text-primary-400 mb-2">
          <HelpCircleIcon />
        </div>

        <div>
          <h3 className="text-lg font-bold text-white">Do you actually know this skill?</h3>
          <p className="text-sm text-primary-400 font-semibold mt-1">Skill: {skill}</p>
          <p className="text-xs text-slate-400 mt-2 leading-relaxed">
            Only add skills you have working knowledge or practical experience with. Recruiters and ATS interview screeners test for competencies listed on your resume.
          </p>
        </div>

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10">
          <button 
            onClick={onCancel}
            className="btn-secondary py-2 px-4 text-xs font-semibold"
          >
            Cancel
          </button>
          <button 
            onClick={onConfirm}
            className="btn-primary py-2 px-5 text-xs font-bold shadow-glow-blue flex items-center gap-1.5"
          >
            <Check size={14} /> Yes, add to resume
          </button>
        </div>
      </div>
    </div>
  );
}

function HelpCircleIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
      <path d="M12 17h.01" />
    </svg>
  );
}

export default function ResumeMakerPage() {
  const { resumeText, skillGap, selectedRole, user, setActiveModule } = useApp();

  // Mobile navigation tabs: 'form' | 'preview'
  const [mobileTab, setMobileTab] = useState<'form' | 'preview'>('form');

  // Preview zoom control: 'fit' | '100' | '125'
  const [zoom, setZoom] = useState<'fit' | '100' | '125'>('fit');

  // Form section tabs
  const [activeSection, setActiveSection] = useState<'contact' | 'summary' | 'experience' | 'education' | 'skills' | 'projects' | 'certs'>('contact');

  // Appearance controls (10+ Templates, 10+ Formats, 10+ Fonts, 10+ Colors)
  const [template, setTemplate] = useState<TemplateId>('ats-clean');
  const [formatType, setFormatType] = useState<FormatTypeId>('standard');
  const [accentColor, setAccentColor] = useState<AccentColor>('#1e293b');
  const [fontFamily, setFontFamily] = useState<FontFamily>('inter');
  const [density, setDensity] = useState<Density>('standard');

  // Missing Skills State (initialize from skillGap or fallback)
  const [missingSkills, setMissingSkills] = useState<string[]>(() => {
    if (skillGap?.missingSkills && skillGap.missingSkills.length > 0) {
      return [...skillGap.missingSkills];
    }
    return [...SAMPLE_MISSING_SKILLS];
  });

  // Track skills kept in learning roadmap
  const [stillLearningSkills, setStillLearningSkills] = useState<string[]>([]);

  // Confirmation modal state
  const [skillToConfirm, setSkillToConfirm] = useState<string | null>(null);

  // Recently added skills (for AI bullet enhancement recommendations)
  const [recentlyAddedSkills, setRecentlyAddedSkills] = useState<string[]>([]);

  // Score boost toast animation state
  const [scoreBoostNotice, setScoreBoostNotice] = useState<string | null>(null);

  // Form Data State
  const [formData, setFormData] = useState<ResumeBuilderFormData>(() => {
    // 1. Try local storage draft
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('skillgap_resume_builder_draft');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.warn('Failed parsing saved resume draft', e);
        }
      }
    }
    // 2. Pre-fill from analyzed resume text or defaults
    return parseResumeTextToFormData(resumeText, user, selectedRole);
  });

  // Auto-save notification
  const [lastSavedTime, setLastSavedTime] = useState<string>('Just now');
  const [isSaved, setIsSaved] = useState(true);
  const [isCloudSaving, setIsCloudSaving] = useState(false);
  const [cloudNotice, setCloudNotice] = useState<string | null>(null);

  // Load saved builder data from Firebase Firestore when user is signed in
  useEffect(() => {
    if (!user?.id) return;
    fetchBuilderDraftFromFirestore(user.id).then(saved => {
      if (saved?.formData && Object.keys(saved.formData).length > 0) {
        setFormData(saved.formData as any);
        if (saved.templateId) setTemplate(saved.templateId as TemplateId);
        if (saved.formatTypeId) setFormatType(saved.formatTypeId as FormatTypeId);
        if (saved.fontFamily) setFontFamily(saved.fontFamily as FontFamily);
        if (saved.accentColor) setAccentColor(saved.accentColor as AccentColor);
        setLastSavedTime('Synced from Cloud');
      }
    }).catch(err => console.warn('[FirestoreSync] Load builder data warning:', err));
  }, [user?.id]);

  // Auto-save to localStorage & Firestore on change
  useEffect(() => {
    setIsSaved(false);
    const timeout = setTimeout(() => {
      try {
        localStorage.setItem('skillgap_resume_builder_draft', JSON.stringify(formData));
        const now = new Date();
        setLastSavedTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        setIsSaved(true);

        if (user?.id) {
          saveBuilderDraftToFirestore(user.id, {
            title: formData.name ? `${formData.name}'s Resume` : 'My Resume',
            templateId: template,
            formatTypeId: formatType,
            fontFamily: fontFamily,
            accentColor: accentColor,
            formData: formData as unknown as Record<string, unknown>,
          }).catch(err => console.warn('[FirestoreSync] Auto-save error:', err));
        }
      } catch (e) {
        console.warn('Failed saving draft to localStorage', e);
      }
    }, 1200);
    return () => clearTimeout(timeout);
  }, [formData, user?.id, template, formatType, fontFamily, accentColor]);

  const handleManualSaveToCloud = async () => {
    if (!user?.id) {
      alert('Please log in to save your resume to Cloud Sync.');
      return;
    }
    setIsCloudSaving(true);
    try {
      const ok = await saveBuilderDraftToFirestore(user.id, {
        title: formData.name ? `${formData.name}'s Resume` : 'My Resume',
        templateId: template,
        formatTypeId: formatType,
        fontFamily: fontFamily,
        accentColor: accentColor,
        formData: formData as unknown as Record<string, unknown>,
      });
      if (ok) {
        setCloudNotice('Resume synced live to Cloud & Android!');
      } else {
        setCloudNotice('Saved locally. Enable Firestore rules in Firebase Console for live sync.');
      }
      setTimeout(() => setCloudNotice(null), 4000);
    } catch (e) {
      console.error('Error saving resume to Firestore:', e);
    } finally {
      setIsCloudSaving(false);
    }
  };

  // AI Bullet Improvement State
  // Map of experienceId -> { originalText: string, suggestedText: string, isEditing: boolean, editText: string }
  const [aiSuggestions, setAiSuggestions] = useState<Record<string, {
    suggestedText: string;
    isEditing: boolean;
    editText: string;
    targetSkill?: string;
  }>>({});

  // ─── Score Calculations ───────────────────────────────────────────────────
  // Total target skills pool = matched + remaining missing
  const totalSkillPool = useMemo(() => {
    const baseMatched = skillGap?.matchingSkills?.length || 8;
    return Math.max(12, baseMatched + missingSkills.length);
  }, [skillGap, missingSkills.length]);

  const currentMatchedCount = useMemo(() => {
    return Math.max(0, totalSkillPool - missingSkills.length);
  }, [totalSkillPool, missingSkills.length]);

  // Match score (e.g. 55% -> goes up when skill added)
  const matchScore = useMemo(() => {
    return Math.min(100, Math.round((currentMatchedCount / (totalSkillPool || 1)) * 100));
  }, [currentMatchedCount, totalSkillPool]);

  // ATS Score
  const atsMetrics = useMemo(() => {
    const text = JSON.stringify(formData).toLowerCase();
    const words = text.split(/\s+/).filter(Boolean).length;

    let score = 42;
    if (formData.name && formData.email && formData.phone) score += 12;
    if (formData.summary && formData.summary.length > 50) score += 10;
    if (formData.internships && formData.internships.length > 0) score += 10;
    if (formData.education && formData.education.length > 0) score += 8;
    if (formData.skills && formData.skills.length >= 3) score += 10;
    if (formData.projects && formData.projects.length >= 2) score += 6;

    const actionVerbsFound = ACTION_VERBS.filter(v => text.includes(v.toLowerCase())).length;
    score += Math.min(10, actionVerbsFound * 2);

    const metricsCount = (text.match(/\d+(?:%|k|m|ms|sec|users|requests|\$)/gi) || []).length;
    score += Math.min(10, metricsCount * 2.5);

    return {
      score: Math.min(99, Math.round(score)),
      wordCount: words,
      actionVerbsCount: actionVerbsFound,
      metricsCount
    };
  }, [formData]);

  // ─── Actions: Missing Skills ──────────────────────────────────────────────
  const handleRequestAddSkill = (skill: string) => {
    setSkillToConfirm(skill);
  };

  const handleConfirmAddSkill = () => {
    if (!skillToConfirm) return;
    const skill = skillToConfirm;

    // 1. Remove from missing skills
    setMissingSkills(prev => prev.filter(s => s !== skill));

    // 2. Remove from still learning if present
    setStillLearningSkills(prev => prev.filter(s => s !== skill));

    // 3. Add to resume skills section
    setFormData(prev => {
      const skillsCopy = [...prev.skills];
      // Try to find a suitable category, or Technical Skills
      let targetCat = skillsCopy.find(c => 
        /technical|tools|cloud|devops|languages|frameworks|skills/i.test(c.label)
      );

      if (!targetCat && skillsCopy.length > 0) {
        targetCat = skillsCopy[0];
      }

      if (targetCat) {
        const existingValues = targetCat.value.split(',').map(s => s.trim()).filter(Boolean);
        if (!existingValues.some(v => v.toLowerCase() === skill.toLowerCase())) {
          existingValues.push(skill);
          targetCat.value = existingValues.join(', ');
        }
      } else {
        skillsCopy.push({
          id: String(Date.now()),
          label: 'Core Skills',
          value: skill
        });
      }

      return { ...prev, skills: skillsCopy };
    });

    // 4. Record recently added skill for AI bullet enhancer
    setRecentlyAddedSkills(prev => [skill, ...prev.filter(s => s !== skill)]);

    // 5. Trigger animated celebration notice
    setScoreBoostNotice(`+5% Match Boost! ${skill} added to resume.`);
    setTimeout(() => {
      setScoreBoostNotice(null);
    }, 3500);

    setSkillToConfirm(null);
  };

  const handleStillLearning = (skill: string) => {
    if (!stillLearningSkills.includes(skill)) {
      setStillLearningSkills(prev => [...prev, skill]);
      setScoreBoostNotice(`${skill} marked in 90-day learning roadmap.`);
      setTimeout(() => {
        setScoreBoostNotice(null);
      }, 3000);
    }
  };

  // ─── Actions: Form Inputs ─────────────────────────────────────────────────
  const handleInputChange = (field: keyof ResumeBuilderFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const updateArrayItem = (
    arrayName: 'education' | 'internships' | 'projects' | 'skills',
    id: string,
    field: string,
    value: string
  ) => {
    setFormData(prev => ({
      ...prev,
      [arrayName]: (prev[arrayName] as any[]).map(item => 
        item.id === id ? { ...item, [field]: value } : item
      )
    }));
  };

  const addArrayItem = (arrayName: 'education' | 'internships' | 'projects' | 'skills' | 'certifications') => {
    setFormData(prev => {
      const copy = { ...prev };
      if (arrayName === 'education') {
        copy.education = [
          ...copy.education,
          { id: String(Date.now()), year: '2020 - 2024', degree: 'Degree Program', school: 'University Name', score: 'GPA: 3.8/4.0', location: 'City, State' }
        ];
      } else if (arrayName === 'internships') {
        copy.internships = [
          ...copy.internships,
          { id: String(Date.now()), company: 'Company Name', role: 'Role Title', year: '2023 - Present', desc: 'Engineered key application features and reduced latency by [X%].' }
        ];
      } else if (arrayName === 'projects') {
        copy.projects = [
          ...copy.projects,
          { id: String(Date.now()), title: 'Project Name', tech: 'React, Node.js', desc: 'Built scalable web application supporting [N users] with sub-100ms response times.', link: 'github.com/project' }
        ];
      } else if (arrayName === 'skills') {
        copy.skills = [
          ...copy.skills,
          { id: String(Date.now()), label: 'Specialized Skills', value: 'Skill 1, Skill 2, Skill 3' }
        ];
      } else if (arrayName === 'certifications') {
        copy.certifications = [...copy.certifications, 'New Certification or License'];
      }
      return copy;
    });
  };

  const removeArrayItem = (arrayName: 'education' | 'internships' | 'projects' | 'skills' | 'certifications', idOrIndex: string | number) => {
    setFormData(prev => {
      const copy = { ...prev };
      if (typeof idOrIndex === 'number' && arrayName === 'certifications') {
        copy.certifications = copy.certifications.filter((_, idx) => idx !== idOrIndex);
      } else {
        copy[arrayName as 'education' | 'internships' | 'projects' | 'skills'] = (copy[arrayName as 'education' | 'internships' | 'projects' | 'skills'] as any[]).filter(
          item => item.id !== idOrIndex
        );
      }
      return copy;
    });
  };

  // ─── AI Bullet Improvement ────────────────────────────────────────────────
  const handleImproveWithAi = (expId: string, currentDesc: string) => {
    // Select skill to incorporate (prioritize recently added missing skills)
    const skillToUse = recentlyAddedSkills.length > 0 
      ? recentlyAddedSkills[0] 
      : (missingSkills[0] || 'Docker');

    const randomVerb = ACTION_VERBS[Math.floor(Math.random() * ACTION_VERBS.length)];

    // Clean existing description of trailing period
    const trimmed = currentDesc.trim().replace(/\.$/, '');

    // Formulate strong bullet point WITHOUT inventing false numbers: use [X%] or [N users]
    const suggestions = [
      `${randomVerb} microservices architecture and integrated ${skillToUse}, streamlining deployment cycle times by [X%] and boosting system availability across [N users].`,
      `${randomVerb} critical data pipelines utilizing ${skillToUse}, optimizing response throughput by [X%] while maintaining [X ms] average query latency.`,
      `${randomVerb} core service modules utilizing ${skillToUse} to eliminate operational bottlenecks, resulting in a [X%] reduction in server errors.`,
      `${randomVerb} high-performance infrastructure leveraging ${skillToUse}, cutting average API turnaround latency by [X%] across [N active requests].`
    ];

    const chosenSuggestion = suggestions[Math.floor(Math.random() * suggestions.length)];

    setAiSuggestions(prev => ({
      ...prev,
      [expId]: {
        suggestedText: chosenSuggestion,
        isEditing: false,
        editText: chosenSuggestion,
        targetSkill: skillToUse
      }
    }));
  };

  const handleAcceptAiSuggestion = (expId: string) => {
    const sug = aiSuggestions[expId];
    if (!sug) return;
    const finalContent = sug.isEditing ? sug.editText : sug.suggestedText;

    updateArrayItem('internships', expId, 'desc', finalContent);

    // Clear suggestion
    setAiSuggestions(prev => {
      const copy = { ...prev };
      delete copy[expId];
      return copy;
    });

    setScoreBoostNotice(`AI bullet applied! Customize the [X%] placeholders with your real numbers.`);
    setTimeout(() => setScoreBoostNotice(null), 4000);
  };

  const handleIgnoreAiSuggestion = (expId: string) => {
    setAiSuggestions(prev => {
      const copy = { ...prev };
      delete copy[expId];
      return copy;
    });
  };

  // ─── PDF Export ───────────────────────────────────────────────────────────
  const handleDownloadPdf = () => {
    const element = document.getElementById('resume-document-canvas');
    if (!element) {
      alert('Unable to locate resume preview container for export.');
      return;
    }

    const opt = {
      margin: [12, 12, 14, 12] as [number, number, number, number],
      filename: `${formData.name.replace(/\s+/g, '_')}_Resume_ATS.pdf`,
      image: { type: 'jpeg' as const, quality: 0.98 },
      pagebreak: { mode: ['avoid-all', 'css', 'legacy'] },
      html2canvas: { scale: 2, useCORS: true, logging: false, backgroundColor: '#ffffff', letterRendering: true },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' as const }
    };

    html2pdf().set(opt).from(element).save();
  };

  const handleResetToUploaded = () => {
    if (confirm('Reset form fields to the original uploaded resume data? Any unsaved edits will be lost.')) {
      setFormData(parseResumeTextToFormData(resumeText, user, selectedRole));
      if (skillGap?.missingSkills) {
        setMissingSkills([...skillGap.missingSkills]);
      }
      setStillLearningSkills([]);
      setRecentlyAddedSkills([]);
    }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* ─── Top Bar: Scores, Status, Export ────────────────────────────── */}
      <div className="glass-card p-5 border border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-5 relative overflow-hidden">
        {/* Glow ambient */}
        <div className="absolute top-0 right-1/4 w-72 h-72 bg-primary-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="space-y-1 z-10">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="section-label w-fit mb-0">
              <Sparkles size={12} className="mr-1 inline text-primary-400" /> AI Resume Studio
            </span>
            <span className="text-[11px] font-semibold text-slate-400 bg-white/5 px-2 py-0.5 rounded-full border border-white/5 flex items-center gap-1">
              <Save size={11} className={isSaved ? 'text-green-400' : 'text-amber-400'} />
              {isSaved ? `Draft Saved (${lastSavedTime})` : 'Saving changes...'}
            </span>
          </div>
          <h1 className="text-2xl font-display font-bold text-white flex items-center gap-2">
            Targeted Resume Builder <span className="text-sm font-normal text-slate-400">({selectedRole})</span>
          </h1>
          <p className="text-xs text-slate-400 max-w-xl">
            Bridge missing skills with one click, craft impact bullets with AI, and generate ATS-compliant resumes with real-time score analytics.
          </p>
        </div>

        {/* Scores & Export Actions */}
        <div className="flex flex-wrap items-center gap-4 z-10">
          {/* Animated Match Score Meter */}
          <div className="bg-slate-900/80 border border-white/10 rounded-xl p-3 flex items-center gap-3">
            <div className="relative">
              <div 
                className="w-12 h-12 rounded-xl flex items-center justify-center font-black text-lg transition-colors duration-500"
                style={{
                  backgroundColor: matchScore >= 75 ? 'rgba(16, 185, 129, 0.15)' : matchScore >= 50 ? 'rgba(245, 158, 11, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                  color: matchScore >= 75 ? '#10b981' : matchScore >= 50 ? '#f59e0b' : '#ef4444'
                }}
              >
                {matchScore}%
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Match Score</span>
                {scoreBoostNotice && (
                  <span className="text-[9px] font-black text-green-400 bg-green-500/20 px-1.5 py-0.2 rounded animate-pulse">
                    BOOST!
                  </span>
                )}
              </div>
              <p className="text-xs font-semibold text-white">
                {matchScore >= 75 ? 'Strong Match' : matchScore >= 50 ? 'Developing' : 'Foundational'}
              </p>
            </div>
          </div>

          {/* Real-time ATS Compatibility Meter */}
          <div className="bg-slate-900/80 border border-white/10 rounded-xl p-3 flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-primary-500/15 text-primary-400 flex items-center justify-center font-black text-lg">
              {atsMetrics.score}
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">ATS Rating</span>
              <p className="text-xs font-semibold text-white">
                {atsMetrics.actionVerbsCount} Action Verbs • {atsMetrics.metricsCount} Metrics
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <button 
              onClick={handleResetToUploaded}
              className="btn-secondary py-2 px-3 text-xs flex items-center gap-1.5 text-slate-400 hover:text-white"
              title="Reset fields to uploaded resume text"
            >
              <RefreshCw size={13} /> Reset
            </button>
            <button 
              onClick={handleManualSaveToCloud}
              disabled={isCloudSaving}
              className="btn-secondary py-2.5 px-3.5 text-xs font-semibold flex items-center gap-1.5 border border-primary-500/30 hover:border-primary-500/60 text-primary-300"
              title="Sync resume live to Cloud & Android"
            >
              {isCloudSaving ? <Loader size={13} className="animate-spin" /> : <Cloud size={13} />}
              {isCloudSaving ? 'Syncing...' : 'Sync to Cloud'}
            </button>
            <button 
              onClick={handleDownloadPdf}
              className="btn-primary py-2.5 px-4 text-xs font-bold shadow-glow-blue flex items-center gap-2"
            >
              <Download size={14} /> Download PDF
            </button>
          </div>
        </div>
      </div>

      {/* Cloud Save Notice */}
      {cloudNotice && (
        <div className="bg-primary-500/15 border border-primary-500/30 text-primary-300 p-3 rounded-xl flex items-center justify-between animate-fade-in text-xs font-semibold">
          <div className="flex items-center gap-2">
            <Cloud size={16} className="text-primary-400" />
            <span>{cloudNotice}</span>
          </div>
          <button onClick={() => setCloudNotice(null)} className="text-slate-400 hover:text-white">
            <X size={14} />
          </button>
        </div>
      )}

      {/* Floating Animated Toast Notice on Score Boost */}
      {scoreBoostNotice && (
        <div className="bg-gradient-to-r from-emerald-500/20 via-teal-500/20 to-primary-500/20 border border-emerald-500/40 text-emerald-300 p-3 rounded-xl flex items-center justify-between shadow-glow-green animate-fade-in">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <Sparkles size={16} className="text-emerald-400 animate-spin" />
            <span>{scoreBoostNotice}</span>
          </div>
          <button onClick={() => setScoreBoostNotice(null)} className="text-slate-400 hover:text-white">
            <X size={14} />
          </button>
        </div>
      )}

      {/* ─── Horizontal Missing Skills Strip (Full-Width) ───────────────── */}
      <div className="glass-card p-3.5 sm:p-4 border border-white/10 space-y-2.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-red-500/15 text-red-400 flex items-center justify-center flex-shrink-0">
              <Target size={15} />
            </div>
            <div>
              <span className="text-xs font-bold text-white flex items-center gap-2">
                Missing Skills
                {missingSkills.length > 0 ? (
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-red-500/15 text-red-400 border border-red-500/25">
                    {missingSkills.length} left
                  </span>
                ) : (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                    <CheckCircle2 size={11} /> Great, no gaps left!
                  </span>
                )}
              </span>
              <p className="text-[10px] text-slate-400">
                {missingSkills.length > 0 
                  ? 'Bridge role gaps directly by adding skills you know to your resume, or keep them in your roadmap.'
                  : `All target skills for ${selectedRole} are present in your resume. ATS match is maximized!`}
              </p>
            </div>
          </div>

          {missingSkills.length === 0 && (
            <button
              onClick={() => setMissingSkills([...SAMPLE_MISSING_SKILLS])}
              className="text-[11px] text-slate-400 hover:text-white underline font-medium whitespace-nowrap"
            >
              Restore sample gaps
            </button>
          )}
        </div>

        {/* Horizontal Scrollable Strip of Skill Chips */}
        {missingSkills.length > 0 ? (
          <div className="flex items-center gap-2 overflow-x-auto pb-1.5 pt-0.5 custom-scrollbar">
            {missingSkills.map((skill) => {
              const isLearning = stillLearningSkills.includes(skill);
              return (
                <div
                  key={skill}
                  className="flex-shrink-0 flex items-center gap-2 p-1.5 pl-3 pr-1.5 rounded-xl bg-white/5 border border-white/10 hover:border-primary-500/30 transition-all duration-300 group"
                >
                  <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-red-400" />
                    <span className="text-xs font-bold text-white whitespace-nowrap group-hover:text-primary-300 transition-colors">
                      {skill}
                    </span>
                  </div>

                  {isLearning && (
                    <span className="text-[9px] font-bold uppercase tracking-wider text-amber-400 bg-amber-500/15 px-1.5 py-0.5 rounded border border-amber-500/20 whitespace-nowrap">
                      Roadmap
                    </span>
                  )}

                  <div className="flex items-center gap-1 ml-1">
                    <button
                      onClick={() => handleRequestAddSkill(skill)}
                      className="py-1 px-2.5 rounded-lg text-[11px] font-bold bg-primary-500/20 hover:bg-primary-500 text-primary-300 hover:text-white border border-primary-500/30 transition-all flex items-center gap-1 whitespace-nowrap shadow-sm"
                      title="Add this skill to your resume"
                    >
                      <Plus size={11} /> Add to resume
                    </button>
                    <button
                      onClick={() => handleStillLearning(skill)}
                      className={`py-1 px-2 rounded-lg text-[11px] font-medium transition-all flex items-center gap-1 whitespace-nowrap ${
                        isLearning
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : 'bg-white/5 hover:bg-white/10 text-slate-400 hover:text-slate-200 border border-white/5'
                      }`}
                      title="Keep skill in learning roadmap"
                    >
                      <BookOpen size={10} /> {isLearning ? 'Tracked' : 'Still learning'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-2 text-xs text-emerald-300 animate-fade-in">
            <CheckCircle2 size={16} className="text-emerald-400 flex-shrink-0" />
            <span><strong>Great, no gaps left!</strong> All target competencies for {selectedRole} are covered in your resume.</span>
          </div>
        )}
      </div>

      {/* ─── Mobile Tabs Controller (<1024px) ──────────────────────────── */}
      <div className="lg:hidden flex items-center gap-1.5 bg-slate-900/80 p-1 rounded-xl border border-white/10">
        <button
          onClick={() => setMobileTab('form')}
          className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
            mobileTab === 'form' ? 'bg-primary-500 text-white shadow-glow-blue' : 'text-slate-400 hover:text-white'
          }`}
        >
          <FileText size={13} /> Resume Form
        </button>
        <button
          onClick={() => setMobileTab('preview')}
          className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
            mobileTab === 'preview' ? 'bg-primary-500 text-white shadow-glow-blue' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Eye size={13} /> Live Preview
        </button>
      </div>

      {/* ─── Main 2-Column Layout Workspace (~40% Form / ~60% Preview) ──── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* ═════════════════════════════════════════════════════════════════ */}
        {/* 1. LEFT PANEL: MULTI-ENTRY FORM EDITOR (~40% Width: 5 cols)       */}
        {/* ═════════════════════════════════════════════════════════════════ */}
        <div className={`lg:col-span-5 space-y-4 ${mobileTab === 'form' ? 'block' : 'hidden lg:block'}`}>
          <div className="glass-card p-5 space-y-5 border border-white/10 max-h-[calc(100vh-13rem)] overflow-y-auto custom-scrollbar">
            
            {/* Section Navigation Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-white/10 custom-scrollbar">
              {[
                { id: 'contact', label: 'Contact', icon: UserIcon },
                { id: 'summary', label: 'Summary', icon: BookOpen },
                { id: 'experience', label: 'Experience', icon: Briefcase },
                { id: 'education', label: 'Education', icon: GraduationCap },
                { id: 'skills', label: 'Skills', icon: Layout },
                { id: 'projects', label: 'Projects', icon: Code },
                { id: 'certs', label: 'Certs', icon: Award },
              ].map(tab => {
                const Icon = tab.icon;
                const active = activeSection === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveSection(tab.id as any)}
                    className={`py-1.5 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-all ${
                      active ? 'bg-primary-500 text-white shadow-glow-blue' : 'text-slate-400 hover:text-white bg-white/5'
                    }`}
                  >
                    <Icon size={13} /> {tab.label}
                  </button>
                );
              })}
            </div>

            {/* SECTION 1: Personal Details */}
            {activeSection === 'contact' && (
              <div className="space-y-4 animate-fade-in">
                <div className="flex justify-between items-center border-b border-white/10 pb-2">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <UserIcon size={15} className="text-primary-400" /> Personal Details & Links
                  </h3>
                  <span className="text-[10px] text-slate-400">Pre-filled from resume</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-400 block mb-1">Full Name</label>
                    <input 
                      className="input-field py-1.5 text-xs" 
                      value={formData.name} 
                      onChange={e => handleInputChange('name', e.target.value)} 
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-400 block mb-1">Job Title Headline</label>
                    <input 
                      className="input-field py-1.5 text-xs" 
                      value={formData.title} 
                      onChange={e => handleInputChange('title', e.target.value)} 
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-400 block mb-1">Email Address</label>
                    <input 
                      className="input-field py-1.5 text-xs" 
                      value={formData.email} 
                      onChange={e => handleInputChange('email', e.target.value)} 
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-400 block mb-1">Phone Number</label>
                    <input 
                      className="input-field py-1.5 text-xs" 
                      value={formData.phone} 
                      onChange={e => handleInputChange('phone', e.target.value)} 
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-400 block mb-1">Location (City, Country)</label>
                    <input 
                      className="input-field py-1.5 text-xs" 
                      value={formData.location} 
                      onChange={e => handleInputChange('location', e.target.value)} 
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-400 block mb-1">LinkedIn Profile</label>
                    <input 
                      className="input-field py-1.5 text-xs" 
                      value={formData.linkedin} 
                      onChange={e => handleInputChange('linkedin', e.target.value)} 
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-400 block mb-1">GitHub Profile</label>
                    <input 
                      className="input-field py-1.5 text-xs" 
                      value={formData.github} 
                      onChange={e => handleInputChange('github', e.target.value)} 
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-400 block mb-1">Portfolio / Website</label>
                    <input 
                      className="input-field py-1.5 text-xs" 
                      value={formData.portfolio} 
                      onChange={e => handleInputChange('portfolio', e.target.value)} 
                    />
                  </div>
                </div>
              </div>
            )}

            {/* SECTION 2: Professional Summary */}
            {activeSection === 'summary' && (
              <div className="space-y-4 animate-fade-in">
                <div className="flex justify-between items-center border-b border-white/10 pb-2">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <BookOpen size={15} className="text-primary-400" /> Professional Summary
                  </h3>
                  <button 
                    onClick={() => handleInputChange('summary', `Results-driven ${formData.title || selectedRole} with hands-on experience designing and scaling high-performance web applications. Skilled in modern engineering workflows, microservices, and automated testing with strong problem-solving capabilities.`)}
                    className="text-[10px] text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1 bg-amber-500/10 px-2 py-0.5 rounded"
                  >
                    <Sparkles size={11} /> Generate ATS Summary
                  </button>
                </div>

                <div>
                  <textarea 
                    className="input-field min-h-[140px] py-2 text-xs leading-relaxed resize-none" 
                    value={formData.summary} 
                    onChange={e => handleInputChange('summary', e.target.value)} 
                  />
                  <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                    <span>Target: 300 - 500 characters</span>
                    <span>{formData.summary.length} characters</span>
                  </div>
                </div>
              </div>
            )}

            {/* SECTION 3: Work Experience with "Improve with AI" */}
            {activeSection === 'experience' && (
              <div className="space-y-4 animate-fade-in">
                <div className="flex justify-between items-center border-b border-white/10 pb-2">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Briefcase size={15} className="text-primary-400" /> Work Experience
                  </h3>
                  <button 
                    onClick={() => addArrayItem('internships')}
                    className="text-xs text-primary-400 hover:text-primary-300 font-bold bg-primary-500/10 px-2.5 py-1 rounded-lg flex items-center gap-1"
                  >
                    <Plus size={13} /> Add Experience
                  </button>
                </div>

                <div className="space-y-4">
                  {formData.internships.map((exp, index) => {
                    const aiSug = aiSuggestions[exp.id];

                    return (
                      <div key={exp.id} className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-3 relative group">
                        <div className="flex items-center justify-between pb-1">
                          <span className="text-[11px] font-bold text-primary-400 uppercase tracking-wider">
                            Role #{index + 1}
                          </span>
                          <button 
                            onClick={() => removeArrayItem('internships', exp.id)}
                            className="text-red-400 hover:text-red-300 text-xs p-1"
                            title="Remove role"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="text-[11px] font-semibold text-slate-400 block mb-1">Company</label>
                            <input 
                              className="input-field py-1 text-xs" 
                              value={exp.company} 
                              onChange={e => updateArrayItem('internships', exp.id, 'company', e.target.value)} 
                            />
                          </div>
                          <div>
                            <label className="text-[11px] font-semibold text-slate-400 block mb-1">Role Title</label>
                            <input 
                              className="input-field py-1 text-xs" 
                              value={exp.role} 
                              onChange={e => updateArrayItem('internships', exp.id, 'role', e.target.value)} 
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="text-[11px] font-semibold text-slate-400 block mb-1">Duration (e.g., 2022 - Present)</label>
                            <input 
                              className="input-field py-1 text-xs" 
                              value={exp.year} 
                              onChange={e => updateArrayItem('internships', exp.id, 'year', e.target.value)} 
                            />
                          </div>
                          <div className="sm:col-span-2 space-y-1.5">
                            <div className="flex justify-between items-center">
                              <label className="text-[11px] font-semibold text-slate-400">Accomplishments & Bullet Point</label>
                              {/* Dedicated "Improve with AI" Button */}
                              <button
                                onClick={() => handleImproveWithAi(exp.id, exp.desc)}
                                className="text-[11px] font-bold text-amber-300 hover:text-amber-200 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 px-2.5 py-1 rounded-md flex items-center gap-1.5 transition-all shadow-glow-blue"
                              >
                                <Sparkles size={12} className="text-amber-400" /> Improve with AI
                              </button>
                            </div>
                            <textarea 
                              className="input-field py-1.5 text-xs min-h-[75px] resize-none leading-relaxed" 
                              value={exp.desc} 
                              onChange={e => updateArrayItem('internships', exp.id, 'desc', e.target.value)} 
                            />
                          </div>
                        </div>

                        {/* AI Bullet Improvement Review Box (Accept, Edit, Ignore) */}
                        {aiSug && (
                          <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-3 animate-fade-in">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-bold text-amber-300 flex items-center gap-1.5">
                                <Sparkles size={13} className="text-amber-400" /> AI Bullet Enhancement
                                {aiSug.targetSkill && (
                                  <span className="text-[10px] bg-amber-500/20 px-1.5 py-0.2 rounded text-white">
                                    Includes {aiSug.targetSkill}
                                  </span>
                                )}
                              </span>
                              <span className="text-[10px] text-amber-200/70">Placeholders like [X%] preserved</span>
                            </div>

                            {/* Editing vs Suggested view */}
                            {aiSug.isEditing ? (
                              <textarea
                                className="w-full input-field py-1.5 text-xs min-h-[60px] bg-slate-900 text-white"
                                value={aiSug.editText}
                                onChange={e => {
                                  const val = e.target.value;
                                  setAiSuggestions(p => ({
                                    ...p,
                                    [exp.id]: { ...p[exp.id], editText: val }
                                  }));
                                }}
                              />
                            ) : (
                              <p className="text-xs text-slate-200 bg-black/30 p-2.5 rounded-lg border border-white/5 leading-relaxed font-mono">
                                "{aiSug.suggestedText}"
                              </p>
                            )}

                            {/* Actions: Accept, Edit, Ignore */}
                            <div className="flex items-center justify-end gap-2 pt-1 border-t border-amber-500/20">
                              <button
                                onClick={() => handleIgnoreAiSuggestion(exp.id)}
                                className="py-1 px-2.5 rounded text-[11px] font-medium text-slate-400 hover:text-white bg-white/5"
                              >
                                Ignore
                              </button>
                              <button
                                onClick={() => {
                                  setAiSuggestions(p => ({
                                    ...p,
                                    [exp.id]: { ...p[exp.id], isEditing: !p[exp.id].isEditing }
                                  }));
                                }}
                                className="py-1 px-2.5 rounded text-[11px] font-medium text-amber-300 hover:text-white bg-amber-500/20 border border-amber-500/30 flex items-center gap-1"
                              >
                                <Edit3 size={11} /> {aiSug.isEditing ? 'Revert to Suggestion' : 'Edit Suggestion'}
                              </button>
                              <button
                                onClick={() => handleAcceptAiSuggestion(exp.id)}
                                className="py-1 px-3 rounded text-[11px] font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 flex items-center gap-1 shadow-glow-blue"
                              >
                                <Check size={12} /> Accept
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* SECTION 4: Education */}
            {activeSection === 'education' && (
              <div className="space-y-4 animate-fade-in">
                <div className="flex justify-between items-center border-b border-white/10 pb-2">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <GraduationCap size={15} className="text-primary-400" /> Education History
                  </h3>
                  <button 
                    onClick={() => addArrayItem('education')}
                    className="text-xs text-primary-400 hover:text-primary-300 font-bold bg-primary-500/10 px-2.5 py-1 rounded-lg flex items-center gap-1"
                  >
                    <Plus size={13} /> Add Education
                  </button>
                </div>

                <div className="space-y-3">
                  {formData.education.map((edu, idx) => (
                    <div key={edu.id} className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-3 relative">
                      <div className="flex justify-between items-center">
                        <span className="text-[11px] font-bold text-primary-400 uppercase tracking-wider">Education #{idx + 1}</span>
                        <button 
                          onClick={() => removeArrayItem('education', edu.id)}
                          className="text-red-400 hover:text-red-300 text-xs p-1"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="text-[11px] font-semibold text-slate-400 block mb-1">Degree / Major</label>
                          <input 
                            className="input-field py-1 text-xs" 
                            value={edu.degree} 
                            onChange={e => updateArrayItem('education', edu.id, 'degree', e.target.value)} 
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-semibold text-slate-400 block mb-1">School / University</label>
                          <input 
                            className="input-field py-1 text-xs" 
                            value={edu.school} 
                            onChange={e => updateArrayItem('education', edu.id, 'school', e.target.value)} 
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-semibold text-slate-400 block mb-1">Year (e.g., 2020 - 2024)</label>
                          <input 
                            className="input-field py-1 text-xs" 
                            value={edu.year} 
                            onChange={e => updateArrayItem('education', edu.id, 'year', e.target.value)} 
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-semibold text-slate-400 block mb-1">Score / GPA</label>
                          <input 
                            className="input-field py-1 text-xs" 
                            value={edu.score} 
                            onChange={e => updateArrayItem('education', edu.id, 'score', e.target.value)} 
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SECTION 5: Technical Skills */}
            {activeSection === 'skills' && (
              <div className="space-y-4 animate-fade-in">
                <div className="flex justify-between items-center border-b border-white/10 pb-2">
                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <Layout size={15} className="text-primary-400" /> Technical Skills
                    </h3>
                    <p className="text-[10px] text-slate-400">Skills added from the Left Panel appear here automatically</p>
                  </div>
                  <button 
                    onClick={() => addArrayItem('skills')}
                    className="text-xs text-primary-400 hover:text-primary-300 font-bold bg-primary-500/10 px-2.5 py-1 rounded-lg flex items-center gap-1"
                  >
                    <Plus size={13} /> Add Category
                  </button>
                </div>

                <div className="space-y-3">
                  {formData.skills.map((s, idx) => (
                    <div key={s.id} className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-2">
                      <div className="flex justify-between items-center">
                        <input 
                          className="input-field py-1 text-xs font-bold text-primary-300 max-w-[200px]" 
                          value={s.label}
                          onChange={e => {
                            const newSkills = [...formData.skills];
                            newSkills[idx] = { ...newSkills[idx], label: e.target.value };
                            setFormData(p => ({ ...p, skills: newSkills }));
                          }}
                        />
                        <button 
                          onClick={() => removeArrayItem('skills', s.id)}
                          className="text-red-400 hover:text-red-300 text-xs p-1"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                      <textarea 
                        className="input-field py-1.5 text-xs min-h-[50px] resize-none" 
                        value={s.value}
                        onChange={e => {
                          const newSkills = [...formData.skills];
                          newSkills[idx] = { ...newSkills[idx], value: e.target.value };
                          setFormData(p => ({ ...p, skills: newSkills }));
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SECTION 6: Projects */}
            {activeSection === 'projects' && (
              <div className="space-y-4 animate-fade-in">
                <div className="flex justify-between items-center border-b border-white/10 pb-2">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Code size={15} className="text-primary-400" /> Featured Projects
                  </h3>
                  <button 
                    onClick={() => addArrayItem('projects')}
                    className="text-xs text-primary-400 hover:text-primary-300 font-bold bg-primary-500/10 px-2.5 py-1 rounded-lg flex items-center gap-1"
                  >
                    <Plus size={13} /> Add Project
                  </button>
                </div>

                <div className="space-y-4">
                  {formData.projects.map((proj, idx) => (
                    <div key={proj.id} className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-3 relative">
                      <div className="flex justify-between items-center">
                        <span className="text-[11px] font-bold text-primary-400 uppercase tracking-wider">Project #{idx + 1}</span>
                        <button 
                          onClick={() => removeArrayItem('projects', proj.id)}
                          className="text-red-400 hover:text-red-300 text-xs p-1"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="text-[11px] font-semibold text-slate-400 block mb-1">Project Name</label>
                          <input 
                            className="input-field py-1 text-xs" 
                            value={proj.title} 
                            onChange={e => updateArrayItem('projects', proj.id, 'title', e.target.value)} 
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-semibold text-slate-400 block mb-1">Technologies Used</label>
                          <input 
                            className="input-field py-1 text-xs" 
                            value={proj.tech} 
                            onChange={e => updateArrayItem('projects', proj.id, 'tech', e.target.value)} 
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="text-[11px] font-semibold text-slate-400 block mb-1">GitHub / Live URL</label>
                          <input 
                            className="input-field py-1 text-xs" 
                            value={proj.link || ''} 
                            onChange={e => updateArrayItem('projects', proj.id, 'link', e.target.value)} 
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="text-[11px] font-semibold text-slate-400 block mb-1">Impact Overview & Metrics</label>
                          <textarea 
                            className="input-field py-1.5 text-xs min-h-[60px] resize-none" 
                            value={proj.desc} 
                            onChange={e => updateArrayItem('projects', proj.id, 'desc', e.target.value)} 
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SECTION 7: Certifications */}
            {activeSection === 'certs' && (
              <div className="space-y-4 animate-fade-in">
                <div className="flex justify-between items-center border-b border-white/10 pb-2">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Award size={15} className="text-primary-400" /> Certifications & Licenses
                  </h3>
                  <button 
                    onClick={() => addArrayItem('certifications')}
                    className="text-xs text-primary-400 hover:text-primary-300 font-bold bg-primary-500/10 px-2.5 py-1 rounded-lg flex items-center gap-1"
                  >
                    <Plus size={13} /> Add Item
                  </button>
                </div>

                <div className="space-y-2">
                  {formData.certifications.map((cert, idx) => (
                    <div key={idx} className="flex gap-2 items-center bg-white/5 p-2 rounded-xl border border-white/10">
                      <input 
                        className="input-field py-1 text-xs flex-1" 
                        value={cert} 
                        onChange={e => {
                          const copy = [...formData.certifications];
                          copy[idx] = e.target.value;
                          setFormData(p => ({ ...p, certifications: copy }));
                        }} 
                      />
                      <button 
                        onClick={() => removeArrayItem('certifications', idx)}
                        className="text-red-400 hover:text-red-300 text-xs p-1"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ═════════════════════════════════════════════════════════════════ */}
        {/* 2. RIGHT PANEL: LIVE ATS DOCUMENT PREVIEW (~60% Width: 7 cols)    */}
        {/* ═════════════════════════════════════════════════════════════════ */}
        <div className={`lg:col-span-7 space-y-3 sticky top-4 self-start h-[calc(100vh-2rem)] max-h-[calc(100vh-2rem)] flex flex-col ${mobileTab === 'preview' ? 'block' : 'hidden lg:block'}`}>
          
          {/* Customization Multi-Tier Toolbar (10+ Templates, 10+ Formats, 10+ Fonts, 10+ Colors) */}
          <div className="glass-card p-3.5 border border-white/10 space-y-2.5 text-xs flex-shrink-0">
            {/* Row 1: Template, Format Type, Font Selectors */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {/* 1. Template Selector (13 Templates) */}
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Template ({TEMPLATES_LIST.length})
                </label>
                <select 
                  value={template} 
                  onChange={e => setTemplate(e.target.value as TemplateId)}
                  className="w-full bg-slate-900 border border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-primary-500 transition-colors font-medium cursor-pointer"
                >
                  {TEMPLATES_LIST.map(t => (
                    <option key={t.id} value={t.id} className="bg-slate-900 text-white py-1">
                      {t.name} • {t.badge}
                    </option>
                  ))}
                </select>
              </div>

              {/* 2. Format / Layout Type Selector (12 Formats) */}
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Format Type ({FORMAT_TYPES_LIST.length})
                </label>
                <select 
                  value={formatType} 
                  onChange={e => setFormatType(e.target.value as FormatTypeId)}
                  className="w-full bg-slate-900 border border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-primary-500 transition-colors font-medium cursor-pointer"
                >
                  {FORMAT_TYPES_LIST.map(f => (
                    <option key={f.id} value={f.id} className="bg-slate-900 text-white py-1">
                      {f.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* 3. Font Family Selector (13 Fonts) */}
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Font Type ({FONTS_LIST.length})
                </label>
                <select 
                  value={fontFamily} 
                  onChange={e => setFontFamily(e.target.value as FontFamily)}
                  className="w-full bg-slate-900 border border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-primary-500 transition-colors font-medium cursor-pointer"
                >
                  <optgroup label="Sans-Serif (Modern Tech)">
                    {FONTS_LIST.filter(f => f.category === 'Sans-Serif').map(f => (
                      <option key={f.id} value={f.id} className="bg-slate-900 text-white">
                        {f.name}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Serif (Executive & Academic)">
                    {FONTS_LIST.filter(f => f.category === 'Serif').map(f => (
                      <option key={f.id} value={f.id} className="bg-slate-900 text-white">
                        {f.name}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Monospace (Developer & Code)">
                    {FONTS_LIST.filter(f => f.category === 'Monospace').map(f => (
                      <option key={f.id} value={f.id} className="bg-slate-900 text-white">
                        {f.name}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>
            </div>

            {/* Row 2: Accent Color Palette Swatches (11 Colors) + Zoom Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-white/5">
              {/* 11 Curated Color Swatches */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[10px] font-bold text-slate-400 uppercase mr-1">Accent:</span>
                {ACCENT_COLORS_LIST.map(c => {
                  const isActive = accentColor === c.color;
                  return (
                    <button
                      key={c.color}
                      onClick={() => setAccentColor(c.color)}
                      className={`w-5 h-5 rounded-full transition-all duration-150 relative ${
                        isActive ? 'scale-125 ring-2 ring-white ring-offset-1 ring-offset-slate-900 shadow-sm' : 'hover:scale-110 opacity-75 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: c.color }}
                      title={c.name}
                    />
                  );
                })}
              </div>

              {/* Spacing & Zoom Controllers */}
              <div className="flex items-center gap-3">
                {/* Spacing Density Toggle */}
                <div className="flex items-center gap-1 bg-white/5 p-0.5 rounded-lg border border-white/5">
                  {(['compact', 'standard', 'spacious'] as const).map(d => (
                    <button
                      key={d}
                      onClick={() => setDensity(d)}
                      className={`px-2 py-0.5 rounded text-[10px] font-bold capitalize transition-all ${
                        density === d ? 'bg-primary-500 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>

                {/* Zoom Toggles */}
                <div className="flex items-center gap-1 bg-white/5 p-0.5 rounded-lg border border-white/5">
                  <span className="text-[10px] text-slate-400 px-1 font-semibold">Zoom:</span>
                  {(['fit', '100', '125'] as const).map(z => (
                    <button
                      key={z}
                      onClick={() => setZoom(z)}
                      className={`px-2.5 py-1 rounded text-[10px] font-bold transition-all ${
                        zoom === z ? 'bg-primary-500 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {z === 'fit' ? 'Fit' : z === '100' ? '100% (A4)' : `${z}%`}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Document Canvas Container with A4 paper styling & soft shadow */}
          <div className="glass-card border border-white/10 overflow-y-auto overflow-x-auto flex-1 min-h-0 custom-scrollbar bg-slate-950/80 rounded-2xl p-3 sm:p-5">
            <div className="w-full min-w-fit flex justify-center items-start py-2 pb-28">
              {(() => {
                // Dynamic Layout & Style Computation
                const effectiveDensity = (formatType === 'compact-1page' || formatType === 'dense-matrix' || template === 'compact')
                  ? 'compact' 
                  : (formatType === 'spacious-exec' || formatType === 'academic-detailed' || template === 'executive')
                  ? 'spacious' 
                  : density;

                const effectivePadding = effectiveDensity === 'compact' ? '12mm 14mm' : effectiveDensity === 'spacious' ? '20mm 18mm' : '15mm 16mm';
                const effectiveFontSize = effectiveDensity === 'compact' ? '9pt' : effectiveDensity === 'spacious' ? '10.5pt' : '9.5pt';
                const effectiveLineHeight = effectiveDensity === 'compact' ? 1.35 : effectiveDensity === 'spacious' ? 1.55 : 1.42;

                const isSidebarLayout = template === 'tech-sidebar' || formatType === 'sidebar-split';
                const isTimeline = template === 'timeline' || formatType === 'timeline-flow';
                const isMinimalist = template === 'minimalist' || formatType === 'minimalist-clean';
                const isExecutive = template === 'executive';
                const isStartup = template === 'startup-developer';
                const isCreative = template === 'creative-accent';
                const isAcademic = template === 'academic' || formatType === 'academic-detailed';
                const isSkillsFirst = formatType === 'skills-first';
                const isCorporate = template === 'corporate-sleek';
                const isNordic = template === 'nordic';

                // Determine precise A4 dimension styling based on zoom
                const canvasWidth = zoom === 'fit' ? '100%' : zoom === '125' ? '260mm' : '210mm';
                const canvasMaxWidth = zoom === 'fit' ? '210mm' : zoom === '125' ? '260mm' : '210mm';
                const canvasMinWidth = zoom === '100' ? '210mm' : zoom === '125' ? '260mm' : undefined;

                return (
                  <div 
                    id="resume-document-canvas"
                    className="bg-white text-slate-900 transition-all duration-200 rounded-sm print:shadow-none print:p-0 relative shrink-0 shadow-2xl"
                    style={{
                      width: canvasWidth,
                      maxWidth: canvasMaxWidth,
                      minWidth: canvasMinWidth,
                      minHeight: '297mm',
                      height: 'auto',
                      boxSizing: 'border-box',
                      padding: effectivePadding,
                      fontFamily: FONT_MAP[fontFamily],
                      lineHeight: effectiveLineHeight,
                      fontSize: effectiveFontSize,
                      boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.7), 0 0 0 1px rgba(0, 0, 0, 0.1)'
                    }}
                  >
                  {/* Accent Top Strip for Modern Tech / Corporate */}
                  {(isCorporate || template === 'modern' || isCreative) && (
                    <div 
                      className="absolute top-0 left-0 right-0 h-1.5"
                      style={{ backgroundColor: accentColor }}
                    />
                  )}

                  {/* ─── VARIANT A: 2-COLUMN SIDEBAR LAYOUT (tech-sidebar / sidebar-split) ─── */}
                  {isSidebarLayout ? (
                    <div className="grid grid-cols-12 gap-6">
                      {/* Left Sidebar Column (4 of 12 cols) */}
                      <div className="col-span-4 border-r pr-5 space-y-4" style={{ borderColor: `${accentColor}30` }}>
                        <div>
                          <h1 className="text-xl font-black uppercase tracking-tight text-slate-950 leading-tight">{formData.name}</h1>
                          <p className="text-xs font-bold mt-1" style={{ color: accentColor }}>{formData.title}</p>
                        </div>

                        {/* Contact items */}
                        <div className="space-y-1.5 text-[8.5pt] text-slate-600 pt-2 border-t border-slate-200">
                          {formData.email && <div className="truncate">✉ {formData.email}</div>}
                          {formData.phone && <div>📞 {formData.phone}</div>}
                          {formData.location && <div>📍 {formData.location}</div>}
                          {formData.linkedin && <div className="truncate">🔗 {formData.linkedin}</div>}
                          {formData.github && <div className="truncate">🐙 {formData.github}</div>}
                        </div>

                        {/* Skills */}
                        {formData.skills.length > 0 && (
                          <div className="space-y-2 pt-2 border-t border-slate-200">
                            <h3 className="text-[9.5pt] font-black uppercase tracking-wider" style={{ color: accentColor }}>
                              Core Competencies
                            </h3>
                            <div className="space-y-2 text-[8.5pt]">
                              {formData.skills.map(s => (
                                <div key={s.id}>
                                  <div className="font-bold text-slate-900">{s.label}</div>
                                  <div className="text-slate-600 leading-snug">{s.value}</div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Education */}
                        {formData.education.length > 0 && (
                          <div className="space-y-2 pt-2 border-t border-slate-200">
                            <h3 className="text-[9.5pt] font-black uppercase tracking-wider" style={{ color: accentColor }}>
                              Education
                            </h3>
                            {formData.education.map(edu => (
                              <div key={edu.id} className="text-[8.5pt]">
                                <div className="font-bold text-slate-900">{edu.degree}</div>
                                <div className="text-slate-600">{edu.school}</div>
                                <div className="text-[8pt] text-slate-500">{edu.year} {edu.score && `• ${edu.score}`}</div>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Certifications */}
                        {formData.certifications.length > 0 && (
                          <div className="space-y-1.5 pt-2 border-t border-slate-200">
                            <h3 className="text-[9.5pt] font-black uppercase tracking-wider" style={{ color: accentColor }}>
                              Certifications
                            </h3>
                            <ul className="text-[8pt] text-slate-600 space-y-1 list-disc pl-3">
                              {formData.certifications.map((c, i) => <li key={i}>{c}</li>)}
                            </ul>
                          </div>
                        )}
                      </div>

                      {/* Right Main Content Column (8 of 12 cols) */}
                      <div className="col-span-8 space-y-5">
                        {/* Profile Summary */}
                        {formData.summary && (
                          <div>
                            <h3 className="text-[10pt] font-black uppercase tracking-wider border-b pb-0.5 mb-2" style={{ color: accentColor, borderColor: `${accentColor}40` }}>
                              Professional Summary
                            </h3>
                            <p className="text-[9.5pt] text-slate-700 leading-relaxed text-justify">{formData.summary}</p>
                          </div>
                        )}

                        {/* Experience */}
                        {formData.internships.length > 0 && (
                          <div>
                            <h3 className="text-[10pt] font-black uppercase tracking-wider border-b pb-0.5 mb-2.5" style={{ color: accentColor, borderColor: `${accentColor}40` }}>
                              Professional Experience
                            </h3>
                            <div className="space-y-3.5">
                              {formData.internships.map(exp => (
                                <div key={exp.id} className="space-y-1">
                                  <div className="flex justify-between items-baseline text-[9.5pt]">
                                    <span className="font-bold text-slate-950">{exp.company}</span>
                                    <span className="text-[8.5pt] font-medium text-slate-500">{exp.year}</span>
                                  </div>
                                  <p className="text-[8.5pt] font-semibold italic text-slate-700">{exp.role}</p>
                                  <p className="text-[9pt] text-slate-700 leading-relaxed text-justify">{exp.desc}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Technical Projects */}
                        {formData.projects.length > 0 && (
                          <div>
                            <h3 className="text-[10pt] font-black uppercase tracking-wider border-b pb-0.5 mb-2.5" style={{ color: accentColor, borderColor: `${accentColor}40` }}>
                              Technical Projects
                            </h3>
                            <div className="space-y-3">
                              {formData.projects.map(proj => (
                                <div key={proj.id} className="space-y-0.5">
                                  <div className="flex justify-between items-baseline text-[9pt]">
                                    <span className="font-bold text-slate-950">{proj.title}</span>
                                    {proj.tech && <span className="text-[8pt] text-slate-500 italic">[{proj.tech}]</span>}
                                  </div>
                                  <p className="text-[8.5pt] text-slate-700 leading-relaxed">{proj.desc}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    /* ─── VARIANT B: FULL-WIDTH SINGLE COLUMN LAYOUTS ─── */
                    <div className="space-y-5">
                      {/* HEADER */}
                      <div className={`pb-4 mb-4 ${
                        isExecutive 
                          ? 'text-center border-b-4 border-double pb-4' 
                          : isCreative 
                          ? 'text-left border-l-4 pl-4 py-1' 
                          : isMinimalist 
                          ? 'text-left pb-2' 
                          : 'text-center border-b-2'
                      }`} style={{ borderColor: isMinimalist ? 'transparent' : accentColor }}>
                        <h1 className={`text-2xl font-black uppercase tracking-tight text-slate-950 ${isExecutive ? 'tracking-wider' : ''}`}>
                          {formData.name}
                        </h1>
                        <p className="text-sm font-bold mt-1 tracking-wide" style={{ color: accentColor }}>
                          {formData.title}
                        </p>
                        <div className={`flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[9pt] font-medium text-slate-600 mt-2.5 ${
                          isCreative || isMinimalist ? 'justify-start' : 'justify-center'
                        }`}>
                          {formData.email && <span>{formData.email}</span>}
                          {formData.phone && <span>• {formData.phone}</span>}
                          {formData.location && <span>• {formData.location}</span>}
                          {formData.linkedin && <span>• {formData.linkedin}</span>}
                          {formData.github && <span>• {formData.github}</span>}
                        </div>
                      </div>

                      {/* PROFESSIONAL SUMMARY */}
                      {formData.summary && (
                        <div>
                          <h2 className={`text-[10.5pt] font-black uppercase tracking-wider mb-2 ${
                            isMinimalist ? 'text-slate-900' : 'border-b pb-0.5'
                          }`} style={{ color: isMinimalist ? '#0f172a' : accentColor, borderColor: `${accentColor}35` }}>
                            Professional Summary
                          </h2>
                          <p className="text-[9.5pt] text-slate-700 text-justify leading-relaxed">{formData.summary}</p>
                        </div>
                      )}

                      {/* TECHNICAL SKILLS (Top priority if skills-first) */}
                      {formData.skills.length > 0 && (
                        <div>
                          <h2 className={`text-[10.5pt] font-black uppercase tracking-wider mb-2 ${
                            isMinimalist ? 'text-slate-900' : 'border-b pb-0.5'
                          }`} style={{ color: isMinimalist ? '#0f172a' : accentColor, borderColor: `${accentColor}35` }}>
                            Technical Skills
                          </h2>
                          <div className={template === 'compact' ? 'grid grid-cols-2 gap-2 text-[9pt]' : 'space-y-1.5 text-[9.5pt]'}>
                            {formData.skills.map(s => (
                              <div key={s.id} className="flex items-start">
                                <span className="font-bold text-slate-900 w-36 flex-shrink-0">{s.label}:</span>
                                {isStartup ? (
                                  <div className="flex flex-wrap gap-1 flex-1">
                                    {s.value.split(',').map((skillName, i) => (
                                      <span key={i} className="px-1.5 py-0.2 rounded font-mono text-[8pt] bg-slate-100 text-slate-800 border border-slate-200">
                                        {skillName.trim()}
                                      </span>
                                    ))}
                                  </div>
                                ) : (
                                  <span className="text-slate-700 flex-1">{s.value}</span>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* WORK EXPERIENCE */}
                      {formData.internships.length > 0 && (
                        <div>
                          <h2 className={`text-[10.5pt] font-black uppercase tracking-wider mb-2.5 ${
                            isMinimalist ? 'text-slate-900' : 'border-b pb-0.5'
                          }`} style={{ color: isMinimalist ? '#0f172a' : accentColor, borderColor: `${accentColor}35` }}>
                            Professional Experience
                          </h2>
                          <div className={`space-y-3.5 ${isTimeline ? 'border-l-2 pl-4 ml-1 space-y-4' : ''}`} style={{ borderColor: `${accentColor}40` }}>
                            {formData.internships.map(exp => (
                              <div key={exp.id} className={`space-y-1 relative ${isTimeline ? 'pt-0.5' : ''}`}>
                                {isTimeline && (
                                  <div 
                                    className="w-2.5 h-2.5 rounded-full absolute -left-[21px] top-1.5 border-2 border-white shadow-sm"
                                    style={{ backgroundColor: accentColor }}
                                  />
                                )}
                                <div className="flex justify-between items-baseline text-[10pt]">
                                  <span className="font-bold text-slate-950">{exp.company}</span>
                                  <span className="text-[9pt] font-medium text-slate-600">{exp.year}</span>
                                </div>
                                <p className="text-[9pt] font-semibold text-slate-700 italic">{exp.role}</p>
                                <p className="text-[9.5pt] text-slate-700 leading-relaxed text-justify">{exp.desc}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* TECHNICAL PROJECTS */}
                      {formData.projects.length > 0 && (
                        <div>
                          <h2 className={`text-[10.5pt] font-black uppercase tracking-wider mb-2.5 ${
                            isMinimalist ? 'text-slate-900' : 'border-b pb-0.5'
                          }`} style={{ color: isMinimalist ? '#0f172a' : accentColor, borderColor: `${accentColor}35` }}>
                            Technical Projects
                          </h2>
                          <div className="space-y-3">
                            {formData.projects.map(proj => (
                              <div key={proj.id} className="space-y-1">
                                <div className="flex justify-between items-baseline text-[9.5pt]">
                                  <div className="flex items-baseline gap-2">
                                    <span className="font-bold text-slate-950">{proj.title}</span>
                                    {proj.tech && <span className="text-[8.5pt] text-slate-600 italic">[{proj.tech}]</span>}
                                  </div>
                                  {proj.link && <span className="text-[8.5pt] text-slate-500 font-mono">{proj.link}</span>}
                                </div>
                                <p className="text-[9pt] text-slate-700 leading-relaxed">{proj.desc}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* EDUCATION */}
                      {formData.education.length > 0 && (
                        <div>
                          <h2 className={`text-[10.5pt] font-black uppercase tracking-wider mb-2 ${
                            isMinimalist ? 'text-slate-900' : 'border-b pb-0.5'
                          }`} style={{ color: isMinimalist ? '#0f172a' : accentColor, borderColor: `${accentColor}35` }}>
                            Education
                          </h2>
                          <div className="space-y-2">
                            {formData.education.map(edu => (
                              <div key={edu.id} className="flex justify-between items-baseline text-[9.5pt]">
                                <div>
                                  <span className="font-bold text-slate-950">{edu.degree}</span>
                                  <span className="text-slate-600"> — {edu.school}</span>
                                </div>
                                <div className="text-[9pt] text-slate-600 font-medium">
                                  {edu.year} {edu.score && `• ${edu.score}`}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* CERTIFICATIONS */}
                      {formData.certifications.length > 0 && (
                        <div>
                          <h2 className={`text-[10.5pt] font-black uppercase tracking-wider mb-1.5 ${
                            isMinimalist ? 'text-slate-900' : 'border-b pb-0.5'
                          }`} style={{ color: isMinimalist ? '#0f172a' : accentColor, borderColor: `${accentColor}35` }}>
                            Certifications & Accreditations
                          </h2>
                          <ul className="list-disc pl-4 text-[9pt] text-slate-700 space-y-0.5">
                            {formData.certifications.map((cert, idx) => (
                              <li key={idx}>{cert}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })()}
            </div>
          </div>
        </div>

      </div>

      {/* Confirmation Modal */}
      <SkillConfirmModal
        skill={skillToConfirm || ''}
        isOpen={!!skillToConfirm}
        onConfirm={handleConfirmAddSkill}
        onCancel={() => setSkillToConfirm(null)}
      />
    </div>
  );
}
