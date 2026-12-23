import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { User, ResumeScore, SkillGapResult, CareerRisk, RoadmapPlan, ResumeVersion, PlacementReadiness, JdAnalysisResult, SavedAnalysisSnapshot } from '../types';
import { auth } from '../firebase/config';
import { onAuthStateChanged } from 'firebase/auth';
import { performFullAnalysis, generateSkillGap, generateRoadmap, generatePlacementReadiness, analyzeJobDescription } from '../engine/analyzer';
import {
  saveUserSyncState,
  subscribeUserSyncState,
  saveAnalysisSnapshotToFirestore,
  deleteAnalysisSnapshotFromFirestore,
  clearAnalysisHistoryInFirestore,
  subscribeAnalysisHistory,
  saveResumeVersionToFirestore,
  subscribeResumeVersions,
} from '../firebase/firestoreSync';

export type BackgroundStyle = 'aurora' | 'cyber-grid' | 'nebula' | 'minimal';

export interface WindowNotice {
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success';
}

interface AppState {
  user: User | null;
  authLoading: boolean;
  darkMode: boolean;
  resumeText: string;
  resumeScore: ResumeScore | null;
  skillGap: SkillGapResult | null;
  careerRisk: CareerRisk | null;
  roadmap: RoadmapPlan | null;
  resumeVersions: ResumeVersion[];
  placementReadiness: PlacementReadiness | null;
  jobDescription: string;
  jdAnalysis: JdAnalysisResult | null;
  analysisHistory: SavedAnalysisSnapshot[];
  selectedRole: string;
  selectedCompany: string;
  selectedIndustry: string;
  isAnalyzing: boolean;
  activeModule: string;
  activeTheme: string;
  backgroundStyle: BackgroundStyle;
  multiWindowEnabled: boolean;
  isMinimized: boolean;
  isFullscreen: boolean;
  isPseudoFullscreen: boolean;
  windowNotice: WindowNotice | null;
}

interface AppContextType extends AppState {
  setUser: (user: User | null) => void;
  toggleDarkMode: () => void;
  setResumeText: (text: string) => void;
  setJobDescription: (jd: string) => void;
  analyzeResume: (text: string, roleOverride?: string, companyOverride?: string, industryOverride?: string, jdOverride?: string, fileNameOverride?: string) => void;
  openSavedAnalysis: (snapshotId: string) => void;
  deleteSavedAnalysis: (snapshotId: string) => void;
  clearAnalysisHistory: () => void;
  setActiveModule: (module: string) => void;
  setSelectedRole: (role: string) => void;
  setSelectedCompany: (company: string) => void;
  setSelectedIndustry: (industry: string) => void;
  updateRoadmapTask: (taskId: string, completed: boolean) => void;
  setActiveTheme: (theme: string) => void;
  setBackgroundStyle: (style: BackgroundStyle) => void;
  setMultiWindowEnabled: (enabled: boolean) => void;
  setIsMinimized: (minimized: boolean) => void;
  toggleFullscreen: () => Promise<void>;
  minimizeApp: () => void;
  restoreApp: () => void;
  closeAppView: () => void;
  openNewWindow: (targetModule?: string) => { success: boolean; blocked: boolean };
  dismissWindowNotice: () => void;
}

const AppContext = createContext<AppContextType | null>(null);

// ─── App Provider ─────────────────────────────────────────────────────────────

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('skillgap_prefs') : null;
    const savedMultiWindow = typeof window !== 'undefined' ? localStorage.getItem('skillgap_multi_window_mode') : null;
    const initialModule = typeof window !== 'undefined' ? (new URLSearchParams(window.location.search).get('module') || 'dashboard') : 'dashboard';

    const initial: AppState = {
      user: null,
      authLoading: true,
      darkMode: true,
      resumeText: '',
      resumeScore: null,
      skillGap: null,
      careerRisk: null,
      roadmap: null,
      resumeVersions: [],
      placementReadiness: null,
      jobDescription: '',
      jdAnalysis: null,
      analysisHistory: (() => {
        if (typeof window === 'undefined') return [];
        try {
          const raw = localStorage.getItem('pdd_analysis_history');
          return raw ? JSON.parse(raw) : [];
        } catch {
          return [];
        }
      })(),
      selectedRole: 'Software Developer',
      selectedCompany: 'Google',
      selectedIndustry: 'Technology & Software',
      isAnalyzing: false,
      activeModule: initialModule,
      activeTheme: 'default',
      backgroundStyle: 'aurora',
      multiWindowEnabled: savedMultiWindow === 'true',
      isMinimized: false,
      isFullscreen: false,
      isPseudoFullscreen: false,
      windowNotice: null,
    };
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Only restore safe preferences, NEVER analysis data
        return {
          ...initial,
          darkMode: true,
          selectedRole: parsed.selectedRole || 'Software Developer',
          selectedCompany: parsed.selectedCompany || 'Google',
          selectedIndustry: parsed.selectedIndustry || 'Technology & Software',
          activeTheme: parsed.activeTheme || 'default',
          backgroundStyle: parsed.backgroundStyle || 'aurora',
        };
      } catch (e) {
        return initial;
      }
    }
    return initial;
  });

  // Save only user preferences to localStorage (never analysis data)
  useEffect(() => {
    const isPlain = state.activeTheme === 'plain';
    const prefs = {
      darkMode: !isPlain,
      selectedRole: state.selectedRole,
      selectedCompany: state.selectedCompany,
      selectedIndustry: state.selectedIndustry,
      activeTheme: state.activeTheme,
      backgroundStyle: state.backgroundStyle,
    };
    localStorage.setItem('skillgap_prefs', JSON.stringify(prefs));
    document.documentElement.setAttribute('data-theme', state.activeTheme);
    document.documentElement.setAttribute('data-bg-style', isPlain ? 'minimal' : state.backgroundStyle);
    if (isPlain) {
      document.documentElement.classList.add('light', 'theme-plain');
      document.documentElement.classList.remove('dark');
    } else {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light', 'theme-plain');
    }
  }, [state.selectedRole, state.selectedCompany, state.selectedIndustry, state.activeTheme, state.backgroundStyle]);

  // Firebase Auth + Real-Time Firestore Live Sync (Flipkart-style cross-device sync)
  useEffect(() => {
    let unsubUser: (() => void) | null = null;
    let unsubHistory: (() => void) | null = null;
    let unsubVersions: (() => void) | null = null;
    let initialRemoteLoaded = false;

    const unsubscribeAuth = onAuthStateChanged(auth, (firebaseUser) => {
      // Clean up any previous user's listeners
      unsubUser?.();
      unsubHistory?.();
      unsubVersions?.();
      unsubUser = null;
      unsubHistory = null;
      unsubVersions = null;
      initialRemoteLoaded = false;

      if (firebaseUser) {
        const userId = firebaseUser.uid;
        const explicitUrlModule =
          typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('module') : null;

        // Initialize user session state immediately
        setState(s => ({
          ...s,
          authLoading: false,
          resumeText: '',
          resumeScore: null,
          skillGap: null,
          careerRisk: null,
          roadmap: null,
          resumeVersions: [],
          placementReadiness: null,
          isAnalyzing: false,
          activeModule: explicitUrlModule || s.activeModule || 'dashboard',
          user: {
            id: userId,
            name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
            email: firebaseUser.email || '',
            avatar: firebaseUser.photoURL || undefined,
            role: 'user',
            createdAt: firebaseUser.metadata.creationTime || new Date().toISOString(),
            targetRole: 'Software Developer',
            targetCompany: 'Google',
            targetIndustry: 'Technology & Software',
            level: 1,
            expPoints: 100,
            learningStreak: 1,
          }
        }));

        // 1. Real-time listener on users/{uid} (live sync from Android or another Web tab)
        unsubUser = subscribeUserSyncState(userId, (remote, fromRemote) => {
          setState(s => {
            if (s.user?.id !== userId) return s;

            const shouldAutoResumeModule =
              !initialRemoteLoaded && !explicitUrlModule && !!remote.activeModule;
            initialRemoteLoaded = true;

            const nextRole = remote.selectedRole || s.selectedRole;
            const nextCompany = remote.selectedCompany || s.selectedCompany;
            const nextIndustry = remote.selectedIndustry || s.selectedIndustry;
            const nextResumeText = remote.resumeText !== undefined ? remote.resumeText : s.resumeText;
            const nextJd = remote.jobDescription !== undefined ? remote.jobDescription : s.jobDescription;

            // Always recompute via the exact web algorithm if remote sent resumeText without full score details
            const needsRecompute =
              Boolean(nextResumeText && nextResumeText.trim().length > 0) &&
              (!remote.resumeScore ||
                !remote.skillGap ||
                (remote.resumeText !== undefined && remote.resumeText !== s.resumeText && !remote.resumeScore?.sectionAnalysis));

            const computed = needsRecompute
              ? performFullAnalysis(nextResumeText, nextRole, nextCompany, nextIndustry)
              : null;

            // Merge completed roadmap task IDs cleanly
            let nextRoadmap = remote.roadmap?.tasks?.length
              ? remote.roadmap
              : (computed?.roadmap || s.roadmap);
            if (nextRoadmap && Array.isArray(remote.completedTaskIds)) {
              const doneSet = new Set(remote.completedTaskIds);
              const mergedTasks = nextRoadmap.tasks.map(t => ({
                ...t,
                completed: doneSet.has(t.id) || t.completed,
              }));
              const pct = mergedTasks.length > 0
                ? Math.round((mergedTasks.filter(t => t.completed).length / mergedTasks.length) * 100)
                : 0;
              nextRoadmap = { ...nextRoadmap, tasks: mergedTasks, completionPercentage: pct };
            }

            const notice: WindowNotice | null =
              fromRemote && remote.lastDevice === 'android'
                ? {
                    title: 'Synced Live from Android',
                    message: remote.activeModule
                      ? `Latest updates received (${nextRole} · ${remote.activeModule}).`
                      : `Latest updates received (${nextRole}).`,
                    type: 'success',
                  }
                : s.windowNotice;

            return {
              ...s,
              selectedRole: nextRole,
              selectedCompany: nextCompany,
              selectedIndustry: nextIndustry,
              resumeText: nextResumeText,
              jobDescription: nextJd,
              jdAnalysis: nextJd.trim() ? analyzeJobDescription(nextJd, nextResumeText) : s.jdAnalysis,
              resumeScore: remote.resumeScore || computed?.score || s.resumeScore,
              skillGap: remote.skillGap || computed?.skillGap || s.skillGap,
              careerRisk: remote.careerRisk || computed?.careerRisk || s.careerRisk,
              roadmap: nextRoadmap,
              placementReadiness: remote.placementReadiness || computed?.placementReadiness || s.placementReadiness,
              activeModule: shouldAutoResumeModule ? remote.activeModule! : s.activeModule,
              activeTheme:
                fromRemote && remote.activeTheme
                  ? (remote.activeTheme === 'plain' ? 'plain' : remote.activeTheme)
                  : s.activeTheme,
              windowNotice: notice,
              user: s.user
                ? {
                    ...s.user,
                    name: remote.name || s.user.name,
                    email: remote.email || s.user.email,
                    targetRole: nextRole,
                    targetCompany: nextCompany,
                    targetIndustry: nextIndustry,
                    level: remote.level ?? s.user.level,
                    expPoints: remote.expPoints ?? s.user.expPoints,
                    learningStreak: remote.learningStreak ?? s.user.learningStreak,
                  }
                : s.user,
            };
          });
        });

        // 2. Real-time Analysis History listener
        unsubHistory = subscribeAnalysisHistory(userId, (items) => {
          if (items.length > 0) {
            try {
              localStorage.setItem('pdd_analysis_history', JSON.stringify(items));
            } catch {
              // ignore storage quota errors
            }
            setState(s => (s.user?.id === userId ? { ...s, analysisHistory: items } : s));
          }
        });

        // 3. Real-time Resume Versions listener
        unsubVersions = subscribeResumeVersions(userId, (versions) => {
          if (versions.length > 0) {
            setState(s => (s.user?.id === userId ? { ...s, resumeVersions: versions } : s));
          }
        });
      } else {
        // User signed out — reset all user and analysis data
        localStorage.removeItem('skillgap_state');
        setState(s => ({
          ...s,
          user: null,
          authLoading: false,
          resumeText: '',
          resumeScore: null,
          skillGap: null,
          careerRisk: null,
          roadmap: null,
          resumeVersions: [],
          placementReadiness: null,
          isAnalyzing: false,
          activeModule: 'dashboard',
        }));
      }
    });

    return () => {
      unsubUser?.();
      unsubHistory?.();
      unsubVersions?.();
      unsubscribeAuth();
    };
  }, []);

  const setUser = useCallback((user: User | null) => setState(s => ({ ...s, user })), []);
  const toggleDarkMode = useCallback(() => {}, []);
  const setResumeText = useCallback((text: string) => setState(s => ({ ...s, resumeText: text })), []);

  const setActiveModule = useCallback((module: string) => {
    setState(s => {
      if (s.user?.id) {
        saveUserSyncState(s.user.id, { activeModule: module }).catch(() => {});
      }
      return { ...s, activeModule: module };
    });
    if (typeof window !== 'undefined' && window.history?.replaceState) {
      try {
        const url = new URL(window.location.href);
        url.searchParams.set('module', module);
        window.history.replaceState({}, '', url.toString());
      } catch (e) {
        // ignore
      }
    }
  }, []);

  const setActiveTheme = useCallback((theme: string) => {
    setState(s => {
      if (s.user?.id) {
        saveUserSyncState(s.user.id, { activeTheme: theme }).catch(() => {});
      }
      return { ...s, activeTheme: theme };
    });
  }, []);
  const setBackgroundStyle = useCallback((style: BackgroundStyle) => setState(s => ({ ...s, backgroundStyle: style })), []);
  
  const setSelectedRole = useCallback((role: string) => {
    setState(s => {
      if (s.user?.id) {
        saveUserSyncState(s.user.id, { selectedRole: role }).catch(() => {});
      }
      return { ...s, selectedRole: role };
    });
  }, []);

  const setSelectedCompany = useCallback((company: string) => {
    setState(s => {
      if (s.user?.id) {
        saveUserSyncState(s.user.id, { selectedCompany: company }).catch(() => {});
      }
      return { ...s, selectedCompany: company };
    });
  }, []);

  const setJobDescription = useCallback((jd: string) => {
    setState(s => {
      if (s.user?.id) {
        saveUserSyncState(s.user.id, { jobDescription: jd }).catch(() => {});
      }
      return {
        ...s,
        jobDescription: jd,
        jdAnalysis: jd.trim() ? analyzeJobDescription(jd, s.resumeText) : null,
      };
    });
  }, []);

  const analyzeResume = useCallback((text: string, roleOverride?: string, companyOverride?: string, industryOverride?: string, jdOverride?: string, fileNameOverride?: string) => {
    setState(s => ({ ...s, isAnalyzing: true, resumeText: text }));

    setTimeout(() => {
      setState(s => {
        const role = roleOverride || s.selectedRole;
        const company = companyOverride !== undefined ? companyOverride : s.selectedCompany;
        const industry = industryOverride || s.selectedIndustry;
        const jdText = jdOverride !== undefined ? jdOverride : s.jobDescription;
        const analysis = performFullAnalysis(text, role, company, industry);
        const jdRes = jdText.trim() ? analyzeJobDescription(jdText, text) : null;

        const score = analysis.score;
        const gap = analysis.skillGap;
        const risk = analysis.careerRisk;
        const roadmap = analysis.roadmap;
        const placement = analysis.placementReadiness;

        const snapshot: SavedAnalysisSnapshot = {
          id: `analysis-${Date.now()}`,
          createdAt: new Date().toISOString(),
          fileName: fileNameOverride || 'Uploaded_Resume.pdf',
          role,
          company,
          industry,
          resumeText: text,
          jobDescription: jdText,
          score,
          skillGap: gap,
          careerRisk: risk,
          roadmap,
          placementReadiness: placement,
          jdAnalysis: jdRes,
        };
        const nextHistory = [snapshot, ...s.analysisHistory].slice(0, 30);
        try {
          localStorage.setItem('pdd_analysis_history', JSON.stringify(nextHistory));
        } catch {
          // Ignore storage quota errors
        }

        const newVersion: ResumeVersion = {
          id: `v${s.resumeVersions.length + 1}`,
          version: s.resumeVersions.length + 1,
          uploadedAt: new Date().toISOString(),
          atsScore: score.ats,
          employabilityScore: score.overall,
          skillCount: gap.matchingSkills.length,
          improvements: s.resumeVersions.length > 0
            ? [`ATS improved by ${score.ats - s.resumeVersions[s.resumeVersions.length - 1].atsScore} pts`]
            : ['First resume analyzed'],
        };

        const currentExp = s.user?.expPoints || 100;
        const newExp = currentExp + 50;
        const newLevel = Math.floor(newExp / 500) + 1;
        const completedTaskIds = roadmap.tasks.filter(t => t.completed).map(t => t.id);

        if (s.user) {
          const userId = s.user.id;
          const userName = s.user.name;
          const userEmail = s.user.email;
          const streak = s.user.learningStreak || 1;
          setTimeout(() => {
            // Sync EVERYTHING live to Firestore (instant Flipkart-style Android sync!)
            saveUserSyncState(userId, {
              name: userName,
              email: userEmail,
              selectedRole: role,
              selectedCompany: company,
              selectedIndustry: industry,
              resumeText: text,
              lastFileName: fileNameOverride || 'Uploaded_Resume.pdf',
              jobDescription: jdText,
              resumeScore: score,
              skillGap: gap,
              careerRisk: risk,
              roadmap,
              completedTaskIds,
              placementReadiness: placement,
              activeModule: s.activeModule || 'resume',
              level: newLevel,
              expPoints: newExp,
              learningStreak: streak,
            }).catch(err => console.warn('[FirestoreSync] Save analysis warning:', err));

            saveAnalysisSnapshotToFirestore(userId, snapshot)
              .catch(err => console.warn('[FirestoreSync] Save snapshot warning:', err));

            saveResumeVersionToFirestore(userId, newVersion)
              .catch(err => console.warn('[FirestoreSync] Save version warning:', err));
          }, 0);
        }

        return {
          ...s,
          isAnalyzing: false,
          resumeText: text,
          resumeScore: score,
          skillGap: gap,
          careerRisk: risk,
          roadmap,
          placementReadiness: placement,
          jobDescription: jdText,
          jdAnalysis: jdRes,
          analysisHistory: nextHistory,
          resumeVersions: [...s.resumeVersions, newVersion],
          selectedRole: role,
          selectedCompany: company,
          selectedIndustry: industry,
          user: s.user ? { ...s.user, expPoints: newExp, level: newLevel } : s.user,
        };
      });
    }, 800);
  }, []);

  const openSavedAnalysis = useCallback((snapshotId: string) => {
    setState(s => {
      const snap = s.analysisHistory.find(h => h.id === snapshotId);
      if (!snap) return s;
      return {
        ...s,
        resumeText: snap.resumeText,
        resumeScore: snap.score,
        skillGap: snap.skillGap,
        careerRisk: snap.careerRisk,
        roadmap: snap.roadmap,
        placementReadiness: snap.placementReadiness,
        jobDescription: snap.jobDescription || '',
        jdAnalysis: snap.jdAnalysis || (snap.jobDescription?.trim() ? analyzeJobDescription(snap.jobDescription, snap.resumeText) : null),
        selectedRole: snap.role,
        selectedCompany: snap.company,
        selectedIndustry: snap.industry,
        activeModule: 'resume',
      };
    });
  }, []);

  const deleteSavedAnalysis = useCallback((snapshotId: string) => {
    setState(s => {
      const next = s.analysisHistory.filter(h => h.id !== snapshotId);
      try {
        localStorage.setItem('pdd_analysis_history', JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      if (s.user?.id) {
        deleteAnalysisSnapshotFromFirestore(s.user.id, snapshotId).catch(() => {});
      }
      return { ...s, analysisHistory: next };
    });
  }, []);

  const clearAnalysisHistory = useCallback(() => {
    try {
      localStorage.removeItem('pdd_analysis_history');
    } catch {
      // Ignore storage errors
    }
    setState(s => {
      if (s.user?.id) {
        clearAnalysisHistoryInFirestore(s.user.id).catch(() => {});
      }
      return { ...s, analysisHistory: [] };
    });
  }, []);

  const updateRoadmapTask = useCallback((taskId: string, completed: boolean) => {
    setState(s => {
      if (!s.roadmap) return s;
      const tasks = s.roadmap.tasks.map(t => t.id === taskId ? { ...t, completed } : t);
      const pct = tasks.length > 0 ? Math.round((tasks.filter(t => t.completed).length / tasks.length) * 100) : 0;
      const nextRoadmap = { ...s.roadmap, tasks, completionPercentage: pct };
      const completedTaskIds = tasks.filter(t => t.completed).map(t => t.id);

      if (s.user?.id) {
        saveUserSyncState(s.user.id, {
          roadmap: nextRoadmap,
          completedTaskIds,
        }).catch(() => {});
      }

      return { ...s, roadmap: nextRoadmap };
    });
  }, []);

  const setSelectedIndustry = useCallback((industry: string) => {
    setState(s => {
      if (s.user?.id) {
        saveUserSyncState(s.user.id, { selectedIndustry: industry }).catch(() => {});
      }
      return { ...s, selectedIndustry: industry };
    });
  }, []);

  const setMultiWindowEnabled = useCallback((enabled: boolean) => {
    setState(s => ({
      ...s,
      multiWindowEnabled: enabled,
    }));
    try {
      localStorage.setItem('skillgap_multi_window_mode', enabled ? 'true' : 'false');
    } catch (e) {
      console.warn('LocalStorage error while saving multi-window mode:', e);
    }
  }, []);

  const setIsMinimized = useCallback((minimized: boolean) => {
    setState(s => ({ ...s, isMinimized: minimized }));
  }, []);

  const minimizeApp = useCallback(() => {
    setState(s => ({ ...s, isMinimized: true }));
  }, []);

  const restoreApp = useCallback(() => {
    setState(s => ({ ...s, isMinimized: false }));
  }, []);

  const dismissWindowNotice = useCallback(() => {
    setState(s => ({ ...s, windowNotice: null }));
  }, []);

  const closeAppView = useCallback(() => {
    // If opened via window.open (child window / popup), browser allows window.close()
    const isChild = typeof window !== 'undefined' && window.opener && !window.opener.closed;
    if (isChild) {
      try {
        window.close();
        return;
      } catch (e) {
        // Continue to web-safe behavior
      }
    }

    try {
      window.close();
    } catch (e) {
      // Ignored
    }

    if (state.activeModule !== 'dashboard') {
      setState(s => ({
        ...s,
        activeModule: 'dashboard',
        windowNotice: {
          title: 'View Closed',
          message: 'Closed active view and navigated back to the main Dashboard.',
          type: 'info'
        }
      }));
      if (typeof window !== 'undefined' && window.history?.replaceState) {
        try {
          const url = new URL(window.location.href);
          url.searchParams.set('module', 'dashboard');
          window.history.replaceState({}, '', url.toString());
        } catch {
          // Ignore malformed URL history errors
        }
      }
    } else {
      setState(s => ({
        ...s,
        windowNotice: {
          title: 'Web-Safe Close Notice',
          message: 'Web browsers protect your session by preventing websites from closing tabs opened directly by the user. Use your browser tab close button (Ctrl+W / Cmd+W) to close this window.',
          type: 'info'
        }
      }));
    }
  }, [state.activeModule]);

  const toggleFullscreen = useCallback(async () => {
    try {
      const doc = document as any;
      const docEl = document.documentElement as any;

      const isCurrent = !!(
        doc.fullscreenElement ||
        doc.webkitFullscreenElement ||
        doc.mozFullScreenElement ||
        doc.msFullscreenElement
      );

      if (!isCurrent) {
        if (docEl.requestFullscreen) {
          await docEl.requestFullscreen();
        } else if (docEl.webkitRequestFullscreen) {
          await docEl.webkitRequestFullscreen();
        } else if (docEl.mozRequestFullScreen) {
          await docEl.mozRequestFullScreen();
        } else if (docEl.msRequestFullscreen) {
          await docEl.msRequestFullscreen();
        } else {
          setState(s => ({ ...s, isPseudoFullscreen: !s.isPseudoFullscreen }));
        }
      } else {
        if (doc.exitFullscreen) {
          await doc.exitFullscreen();
        } else if (doc.webkitExitFullscreen) {
          await doc.webkitExitFullscreen();
        } else if (doc.mozCancelFullScreen) {
          await doc.mozCancelFullScreen();
        } else if (doc.msExitFullscreen) {
          await doc.msExitFullscreen();
        } else {
          setState(s => ({ ...s, isPseudoFullscreen: false }));
        }
      }
    } catch (err) {
      console.warn('Native Fullscreen API rejected or unavailable. Applying pseudo-fullscreen fallback:', err);
      setState(s => ({ ...s, isPseudoFullscreen: !s.isPseudoFullscreen }));
    }
  }, []);

  const openNewWindow = useCallback((targetModule?: string) => {
    if (!state.multiWindowEnabled) {
      setState(s => ({
        ...s,
        windowNotice: {
          title: 'Multi-Window Mode Disabled',
          message: 'Enable Multi-Window Mode in Settings or Header to open additional instances.',
          type: 'warning'
        }
      }));
      return { success: false, blocked: false };
    }

    try {
      const mod = targetModule || state.activeModule || 'dashboard';
      const url = new URL(window.location.href);
      url.searchParams.set('module', mod);

      const windowFeatures = 'noopener,noreferrer,width=1280,height=840,menubar=no,toolbar=no,location=yes,status=no,resizable=yes,scrollbars=yes';
      const newWin = window.open(url.toString(), '_blank', windowFeatures);

      if (!newWin || newWin.closed || typeof newWin.closed === 'undefined') {
        setState(s => ({
          ...s,
          windowNotice: {
            title: 'Popup Blocked by Browser',
            message: 'Your browser prevented opening a new window. Please allow popups for localhost / this site in your address bar.',
            type: 'warning'
          }
        }));
        return { success: false, blocked: true };
      }

      setState(s => ({
        ...s,
        windowNotice: {
          title: 'Workspace Window Opened',
          message: `Launched new independent workspace for "${mod}".`,
          type: 'success'
        }
      }));
      return { success: true, blocked: false };
    } catch (err) {
      console.error('Failed to open new window:', err);
      setState(s => ({
        ...s,
        windowNotice: {
          title: 'Unable to Open Window',
          message: 'Browser security prevented opening a new window.',
          type: 'warning'
        }
      }));
      return { success: false, blocked: false };
    }
  }, [state.multiWindowEnabled, state.activeModule]);

  // Fullscreen change listener
  useEffect(() => {
    const handleFullscreenChange = () => {
      const doc = document as any;
      const isNow = !!(
        doc.fullscreenElement ||
        doc.webkitFullscreenElement ||
        doc.mozFullScreenElement ||
        doc.msFullscreenElement
      );
      setState(s => ({
        ...s,
        isFullscreen: isNow,
        isPseudoFullscreen: isNow ? false : s.isPseudoFullscreen
      }));
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('mozfullscreenchange', handleFullscreenChange);
    document.addEventListener('MSFullscreenChange', handleFullscreenChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.removeEventListener('mozfullscreenchange', handleFullscreenChange);
      document.removeEventListener('MSFullscreenChange', handleFullscreenChange);
    };
  }, []);

  // Restore with Escape key when minimized
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && state.isMinimized) {
        setState(s => ({ ...s, isMinimized: false }));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [state.isMinimized]);

  // Auto-dismiss window notices
  useEffect(() => {
    if (state.windowNotice) {
      const timer = setTimeout(() => {
        setState(s => ({ ...s, windowNotice: null }));
      }, 5500);
      return () => clearTimeout(timer);
    }
  }, [state.windowNotice]);

  return (
    <AppContext.Provider value={{
      ...state,
      setUser,
      toggleDarkMode,
      setResumeText,
      setJobDescription,
      analyzeResume,
      openSavedAnalysis,
      deleteSavedAnalysis,
      clearAnalysisHistory,
      setActiveModule,
      setSelectedRole,
      setSelectedCompany,
      setSelectedIndustry,
      updateRoadmapTask,
      setActiveTheme,
      setBackgroundStyle,
      setMultiWindowEnabled,
      setIsMinimized,
      toggleFullscreen,
      minimizeApp,
      restoreApp,
      closeAppView,
      openNewWindow,
      dismissWindowNotice,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
