import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { History, Trash2, ExternalLink, FileText, Briefcase, Building2, Calendar, AlertTriangle, Upload } from 'lucide-react';

export default function HistoryPage() {
  const { analysisHistory, openSavedAnalysis, deleteSavedAnalysis, clearAnalysisHistory, setActiveModule } = useApp();
  const [confirmClear, setConfirmClear] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="glass-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-white/10">
        <div>
          <div className="section-label w-fit">
            <History size={13} className="mr-1 inline text-primary-400" /> Saved Reports
          </div>
          <h2 className="text-2xl font-display font-bold text-white">Analysis History</h2>
          <p className="text-slate-400 text-sm mt-1">
            Review, re-open, or delete your locally saved resume & job description analysis reports.
          </p>
        </div>
        {analysisHistory.length > 0 && (
          <button
            onClick={() => setConfirmClear(true)}
            className="btn-secondary py-2 px-4 text-xs font-bold text-red-300 border-red-500/30 hover:bg-red-500/10 flex items-center gap-1.5 self-start sm:self-center"
          >
            <Trash2 size={14} /> Clear All
          </button>
        )}
      </div>

      {confirmClear && (
        <div className="glass-card p-4 border border-red-500/40 bg-red-500/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-red-200">
            <AlertTriangle size={16} className="text-red-400 flex-shrink-0" />
            <span>Delete all {analysisHistory.length} saved analysis reports? This cannot be undone.</span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setConfirmClear(false)} className="px-3 py-1.5 rounded-lg text-xs text-slate-300 bg-white/5 hover:bg-white/10">
              Cancel
            </button>
            <button
              onClick={() => { clearAnalysisHistory(); setConfirmClear(false); }}
              className="px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-red-600 hover:bg-red-500"
            >
              Confirm Delete All
            </button>
          </div>
        </div>
      )}

      {analysisHistory.length === 0 ? (
        <div className="glass-card p-10 text-center flex flex-col items-center gap-4 border-2 border-dashed border-primary-500/25">
          <div className="w-16 h-16 rounded-2xl bg-primary-500/10 text-primary-400 flex items-center justify-center">
            <History size={30} />
          </div>
          <div className="max-w-md space-y-1">
            <p className="text-lg font-bold text-white">No Saved Analyses Yet</p>
            <p className="text-sm text-slate-400">
              Every resume analysis you complete is automatically saved locally on this device so you can compare progress over time.
            </p>
          </div>
          <button onClick={() => setActiveModule('resume')} className="btn-primary flex items-center gap-2 text-xs font-bold py-2.5 px-5">
            <Upload size={15} /> Analyze a Resume
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {analysisHistory.map(entry => {
            const isDeleting = pendingDeleteId === entry.id;
            const dateLabel = new Date(entry.createdAt).toLocaleString();
            const scoreColor = entry.score.overall >= 80 ? '#10b981' : entry.score.overall >= 60 ? '#f59e0b' : '#ef4444';

            return (
              <div
                key={entry.id}
                className="glass-card p-5 border border-white/10 hover:border-primary-500/40 transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <div className="w-14 h-14 rounded-xl flex flex-col items-center justify-center flex-shrink-0 border border-white/10 bg-white/5">
                    <span className="text-lg font-black leading-none" style={{ color: scoreColor }}>
                      {entry.score.overall}
                    </span>
                    <span className="text-[9px] text-slate-400 uppercase font-semibold mt-0.5">ATS</span>
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <FileText size={14} className="text-primary-400 flex-shrink-0" />
                      <h3 className="text-sm font-bold text-white truncate">{entry.fileName}</h3>
                      {entry.jobDescription?.trim() && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/25">
                          + JD Analyzed
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
                      <span className="flex items-center gap-1">
                        <Briefcase size={12} className="text-slate-500" /> {entry.role}
                      </span>
                      <span className="flex items-center gap-1">
                        <Building2 size={12} className="text-slate-500" /> {entry.company || 'Role Only'}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar size={12} className="text-slate-500" /> {dateLabel}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2 pt-1 text-[11px]">
                      <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                        Skill Match: {entry.skillGap.matchPercentage}%
                      </span>
                      <span className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-300 border border-blue-500/20">
                        Matched: {entry.skillGap.matchingSkills.length}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-red-500/10 text-red-300 border border-red-500/20">
                        Missing: {entry.skillGap.missingSkills.length}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end lg:self-center flex-shrink-0">
                  <button
                    onClick={() => openSavedAnalysis(entry.id)}
                    className="btn-primary py-2 px-4 text-xs font-bold flex items-center gap-1.5"
                  >
                    <ExternalLink size={13} /> Open Report
                  </button>
                  {isDeleting ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => { deleteSavedAnalysis(entry.id); setPendingDeleteId(null); }}
                        className="px-3 py-2 rounded-xl text-xs font-bold text-white bg-red-600 hover:bg-red-500"
                      >
                        Delete
                      </button>
                      <button
                        onClick={() => setPendingDeleteId(null)}
                        className="px-2.5 py-2 rounded-xl text-xs text-slate-300 bg-white/5 hover:bg-white/10"
                      >
                        No
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setPendingDeleteId(entry.id)}
                      className="p-2 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-500/10 border border-white/10 transition-colors"
                      title="Delete report"
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
