import { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import {
  Wand2, Download, Upload, CheckCircle2, Check, Loader,
  FileText, ArrowRight, AlertCircle
} from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  buildCompletedResume,
  downloadCompletedResumePdf,
  type CompletedResumeResult,
} from '../utils/oneClickResumeUpdater';
import { saveUserSyncState } from '../firebase/firestoreSync';
import { performFullAnalysis } from '../engine/analyzer';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

const ROLE_OPTIONS = [
  'Software Developer',
  'Java Full Stack Developer',
  'Frontend Developer',
  'Backend Developer',
  'Full Stack Developer',
  'Data Scientist',
  'Data Analyst',
  'Machine Learning Engineer',
  'Cloud Engineer',
  'DevOps Engineer',
  'Android Developer',
  'Cybersecurity Analyst',
  'QA Automation Engineer',
  'Python Developer',
  'UI/UX Designer',
  'Product Manager',
];

async function extractText(file: File): Promise<string> {
  const buf = await file.arrayBuffer();
  if (file.name.toLowerCase().endsWith('.txt')) {
    return new TextDecoder('utf-8').decode(buf);
  }
  if (file.name.toLowerCase().endsWith('.pdf')) {
    const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(buf) }).promise;
    let out = '';
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const tc = await page.getTextContent();
      const pageLines: string[] = [];
      let currentLine = '';
      let lastY: number | null = null;
      for (const item of tc.items as any[]) {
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
      out += pageLines.join('\n') + '\n';
    }
    return out.trim();
  }
  return new TextDecoder('utf-8', { fatal: false }).decode(buf).replace(/[^\x20-\x7E\n]/g, ' ');
}

export default function OneClickResumePage() {
  const {
    user,
    resumeText,
    resumeScore,
    selectedRole,
    selectedCompany,
    selectedIndustry,
    setSelectedRole,
    setSelectedCompany,
    setActiveModule,
  } = useApp();

  const [role, setRole] = useState(selectedRole || 'Software Developer');
  const [company, setCompany] = useState(selectedCompany || 'Google');
  const [workingText, setWorkingText] = useState(resumeText || '');
  const [fileName, setFileName] = useState('');
  const [isParsing, setIsParsing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<CompletedResumeResult | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const effectiveText = (workingText || resumeText || '').trim();

  const handleFilePick = async (file: File) => {
    setErrorMsg(null);
    setIsParsing(true);
    try {
      const extracted = await extractText(file);
      if (!extracted.trim()) {
        setErrorMsg('Could not read text from this file. Please try another PDF or paste your text below.');
      } else {
        setWorkingText(extracted);
        setFileName(file.name);
      }
    } catch {
      setErrorMsg('Failed to parse file. Please paste your resume text directly.');
    } finally {
      setIsParsing(false);
    }
  };

  const handleCompleteAndDownload = async (autoDownload = true) => {
    setErrorMsg(null);
    if (!effectiveText) {
      setErrorMsg('Upload a PDF or paste your resume text first.');
      return;
    }

    setIsGenerating(true);
    try {
      setSelectedRole(role);
      setSelectedCompany(company);

      const baseAnalysis = performFullAnalysis(
        effectiveText,
        role,
        company,
        selectedIndustry || 'Technology & Software'
      );

      const completed = buildCompletedResume(
        effectiveText,
        resumeScore && effectiveText === resumeText ? resumeScore : baseAnalysis.score,
        baseAnalysis.skillGap.matchingSkills,
        baseAnalysis.score.missingRequiredSkills || baseAnalysis.skillGap.missingSkills,
        baseAnalysis.score.missingPreferredSkills || [],
        role,
        company,
        selectedIndustry || 'Technology & Software',
        user
      );

      setResult(completed);

      // Sync the generated completed resume as a SEPARATE field (keeps original uploaded resume untouched!)
      if (user?.id) {
        saveUserSyncState(user.id, {
          completedResume: {
            candidateName: completed.parsedHeader.name,
            email: completed.parsedHeader.email,
            phone: completed.parsedHeader.phone,
            linkedin: completed.parsedHeader.linkedin,
            github: completed.parsedHeader.github,
            targetRole: role,
            summary: completed.sections.summary,
            skillGroups: completed.sections.skillGroups,
            addedSkills: completed.addedSkills,
            experienceLines: completed.sections.experienceLines,
            projectLines: completed.sections.projectLines,
            educationLines: completed.sections.educationLines,
            certificationLines: completed.sections.certificationLines,
            extraLines: completed.sections.extraLines,
            fixesApplied: completed.fixesApplied,
            beforeScore: completed.beforeScore,
            afterScore: completed.afterScore,
            beforeAts: completed.beforeAts,
            afterAts: completed.afterAts,
            updatedAtMs: Date.now(),
          },
        }).catch(() => {});
      }

      if (autoDownload) {
        await downloadCompletedResumePdf(completed, role);
      }
    } catch (err) {
      console.error('One-Click Complete Resume error:', err);
      setErrorMsg('Something went wrong while generating your PDF. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="glass-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-display font-bold text-white flex items-center gap-2.5">
            <Wand2 size={22} className="text-emerald-400" />
            One-Click Complete Resume
          </h1>
          <p className="text-sm text-slate-400 max-w-2xl">
            Adds missing required and preferred skills, fixes ATS formatting and section gaps, recalculates your real score, and exports a clean, spacious A4 PDF.
          </p>
        </div>
        <button
          onClick={() => setActiveModule('resume')}
          className="btn-secondary px-4 py-2.5 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
        >
          Resume Center <ArrowRight size={13} />
        </button>
      </div>

      {/* Controls Card */}
      <div className="glass-card p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">Target Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white outline-none focus:border-emerald-500"
            >
              {ROLE_OPTIONS.map((r) => (
                <option key={r} value={r} className="bg-slate-900 text-white">
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">Target Company (optional)</label>
            <input
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="e.g. Google, Microsoft, TCS"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        {/* Upload or Paste */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-semibold text-slate-300 flex items-center gap-2">
              <FileText size={14} className="text-slate-400" />
              Resume Text {fileName ? `(${fileName})` : effectiveText ? '(loaded from your last scan)' : ''}
            </label>
            <div className="flex items-center gap-2">
              <input
                ref={inputRef}
                type="file"
                accept=".pdf,.txt,.docx"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFilePick(f);
                }}
              />
              <button
                onClick={() => inputRef.current?.click()}
                disabled={isParsing}
                className="btn-secondary px-3.5 py-1.5 text-xs font-semibold flex items-center gap-1.5"
              >
                {isParsing ? <Loader size={13} className="animate-spin" /> : <Upload size={13} />}
                {isParsing ? 'Reading...' : 'Upload PDF'}
              </button>
            </div>
          </div>

          <textarea
            value={workingText || resumeText}
            onChange={(e) => setWorkingText(e.target.value)}
            rows={7}
            placeholder="Upload a PDF above or paste your resume text here..."
            className="w-full px-3.5 py-3 rounded-xl bg-white/5 border border-white/10 text-xs text-slate-200 leading-relaxed outline-none focus:border-emerald-500 resize-y"
          />
        </div>

        {errorMsg && (
          <div className="flex items-center gap-2 text-xs text-red-400 bg-red-500/10 border border-red-500/25 rounded-xl px-4 py-2.5">
            <AlertCircle size={14} /> {errorMsg}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            onClick={() => handleCompleteAndDownload(true)}
            disabled={isGenerating}
            className="btn-primary px-6 py-3 text-sm font-bold flex items-center gap-2"
          >
            {isGenerating ? (
              <>
                <Loader size={16} className="animate-spin" /> Completing &amp; Exporting PDF...
              </>
            ) : (
              <>
                <Download size={16} /> One-Click Complete &amp; Download PDF
              </>
            )}
          </button>

          {result && (
            <button
              onClick={() => downloadCompletedResumePdf(result, role)}
              className="btn-secondary px-4 py-3 text-sm font-semibold flex items-center gap-2"
            >
              <Download size={15} /> Download PDF Again
            </button>
          )}
        </div>
      </div>

      {/* Results Summary + Clean Printable A4 Preview */}
      {result && (
        <div className="space-y-6">
          <div className="glass-card p-6 space-y-4 border border-emerald-500/30">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                <CheckCircle2 size={18} /> Completed Resume PDF Ready (original upload unchanged)
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                <span className="px-3 py-1 rounded-lg bg-white/10 text-slate-300">
                  Overall: {result.beforeScore} → <span className="text-emerald-400">{result.afterScore}</span>
                </span>
                <span className="px-3 py-1 rounded-lg bg-white/10 text-slate-300">
                  ATS Format: {result.beforeAts} → <span className="text-emerald-400">{result.afterAts}</span>
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2">
                <p className="font-bold text-white">Fixes Applied ({result.fixesApplied.length})</p>
                <ul className="space-y-1.5 text-slate-300">
                  {result.fixesApplied.map((fix, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Check size={13} className="text-emerald-400 mt-0.5 flex-shrink-0" />
                      <span>{fix}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2">
                <p className="font-bold text-white">Missing Skills Added ({result.addedSkills.length})</p>
                {result.addedSkills.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {result.addedSkills.map((sk, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/25 font-medium"
                      >
                        + {sk}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-slate-400">All required skills were already present — formatting &amp; summary polished.</p>
                )}
              </div>
            </div>
          </div>

          {/* Spacious Live A4 Paper Preview */}
          <div className="glass-card p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-white">A4 Print Preview</h2>
              <span className="text-[11px] text-slate-400">Single-column ATS layout · Generous spacing</span>
            </div>
            <div className="overflow-x-auto pb-2">
              <div
                className="mx-auto bg-white text-[#111827] rounded-lg border border-slate-200 shadow-sm"
                style={{ maxWidth: '780px', padding: '40px 44px', fontFamily: 'Inter, Segoe UI, Arial, sans-serif', lineHeight: 1.55 }}
              >
                <div style={{ borderLeft: '4px solid #0c831f', paddingLeft: '14px', marginBottom: '14px' }}>
                  <div style={{ fontSize: '22px', fontWeight: 800, color: '#111827' }}>{result.parsedHeader.name}</div>
                  <div style={{ fontSize: '13px', fontWeight: 600, color: '#0c831f', marginTop: '3px' }}>{role}</div>
                  <div style={{ fontSize: '11px', color: '#4b5563', marginTop: '6px' }}>
                    {[result.parsedHeader.email, result.parsedHeader.phone, result.parsedHeader.linkedin, result.parsedHeader.github]
                      .filter(Boolean)
                      .join('  |  ')}
                  </div>
                </div>
                <div style={{ height: '1px', background: '#111827', marginBottom: '14px' }} />

                <h3 style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#0c831f', borderBottom: '1.5px solid #e5e7eb', paddingBottom: '4px', marginBottom: '8px' }}>
                  Professional Summary
                </h3>
                <p style={{ fontSize: '12px', color: '#1f2937', marginBottom: '16px' }}>{result.sections.summary}</p>

                <h3 style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#0c831f', borderBottom: '1.5px solid #e5e7eb', paddingBottom: '4px', marginBottom: '8px' }}>
                  Technical Skills
                </h3>
                <div style={{ marginBottom: '16px' }}>
                  {result.sections.skillGroups.map((g, idx) => (
                    <p key={idx} style={{ fontSize: '12px', color: '#1f2937', marginBottom: '5px', lineHeight: 1.55 }}>
                      <strong style={{ color: '#111827' }}>{g.category}:</strong> {g.skills.join(', ')}
                    </p>
                  ))}
                  {result.sections.addedSkills.length > 0 && (
                    <p style={{ fontSize: '10.5px', color: '#6b7280', marginTop: '6px' }}>
                      <em>Newly added target skills: {result.sections.addedSkills.join(', ')}. Keep only skills you can discuss in interviews.</em>
                    </p>
                  )}
                </div>

                {result.sections.experienceLines.length > 0 && (
                  <>
                    <h3 style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#0c831f', borderBottom: '1.5px solid #e5e7eb', paddingBottom: '4px', marginBottom: '8px' }}>
                      Work Experience
                    </h3>
                    <ul style={{ paddingLeft: '18px', fontSize: '12px', color: '#1f2937', marginBottom: '16px', listStyleType: 'disc' }}>
                      {result.sections.experienceLines.map((b, i) => (
                        <li key={i} style={{ marginBottom: '5px' }}>{b}</li>
                      ))}
                    </ul>
                  </>
                )}

                {result.sections.projectLines.length > 0 && (
                  <>
                    <h3 style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#0c831f', borderBottom: '1.5px solid #e5e7eb', paddingBottom: '4px', marginBottom: '8px' }}>
                      Projects
                    </h3>
                    <ul style={{ paddingLeft: '18px', fontSize: '12px', color: '#1f2937', marginBottom: '16px', listStyleType: 'disc' }}>
                      {result.sections.projectLines.map((b, i) => (
                        <li key={i} style={{ marginBottom: '5px' }}>{b}</li>
                      ))}
                    </ul>
                  </>
                )}

                {result.sections.educationLines.length > 0 && (
                  <>
                    <h3 style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#0c831f', borderBottom: '1.5px solid #e5e7eb', paddingBottom: '4px', marginBottom: '8px' }}>
                      Education
                    </h3>
                    <div style={{ fontSize: '12px', color: '#1f2937', marginBottom: '16px' }}>
                      {result.sections.educationLines.map((e, i) => (
                        <div key={i} style={{ marginBottom: '4px' }}>{e}</div>
                      ))}
                    </div>
                  </>
                )}

                {result.sections.certificationLines.length > 0 && (
                  <>
                    <h3 style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#0c831f', borderBottom: '1.5px solid #e5e7eb', paddingBottom: '4px', marginBottom: '8px' }}>
                      Certifications &amp; Achievements
                    </h3>
                    <ul style={{ paddingLeft: '18px', fontSize: '12px', color: '#1f2937', listStyleType: 'disc' }}>
                      {result.sections.certificationLines.map((c, i) => (
                        <li key={i} style={{ marginBottom: '5px' }}>{c}</li>
                      ))}
                    </ul>
                  </>
                )}

                {result.sections.extraLines.length > 0 && (
                  <>
                    <h3 style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#0c831f', borderBottom: '1.5px solid #e5e7eb', paddingBottom: '4px', margin: '16px 0 8px 0' }}>
                      Additional Information
                    </h3>
                    <div style={{ fontSize: '12px', color: '#1f2937' }}>
                      {result.sections.extraLines.map((x, i) => (
                        <div key={i} style={{ marginBottom: '4px' }}>{x}</div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
