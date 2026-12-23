import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { User, ResumeScore, SkillGapResult, CareerRisk, RoadmapPlan, ResumeVersion, PlacementReadiness, JdAnalysisResult, SavedAnalysisSnapshot } from '../types';
import { auth } from '../firebase/config';
import { onAuthStateChanged } from 'firebase/auth';
import { performFullAnalysis, generateSkillGap, generateRoadmap, generatePlacementReadiness, analyzeJobDescription } from '../engine/analyzer';
import {
  saveResumeAnalysisToSupabase,
  fetchLatestResumeAnalysisFromSupabase,
  saveResumeVersionToSupabase,
  fetchResumeVersionsFromSupabase,
  saveRoadmapToSupabase,
  fetchRoadmapFromSupabase,
  updateRoadmapTaskInSupabase,
  saveUserProfileToSupabase,
  fetchUserProfileFromSupabase,
  saveUserSkillsToSupabase,
  saveUserProgressToSupabase,
  fetchUserProgressFromSupabase,
} from '../supabase/supabaseService';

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
    const prefs = {
      darkMode: true,
      selectedRole: state.selectedRole,
      selectedCompany: state.selectedCompany,
      selectedIndustry: state.selectedIndustry,
      activeTheme: state.activeTheme,
      backgroundStyle: state.backgroundStyle,
    };
    localStorage.setItem('skillgap_prefs', JSON.stringify(prefs));
    document.documentElement.setAttribute('data-theme', state.activeTheme);
    document.documentElement.setAttribute('data-bg-style', state.backgroundStyle);
    document.documentElement.classList.add('dark');
    document.documentElement.classList.remove('light');
  }, [state.selectedRole, state.selectedCompany, state.selectedIndustry, state.activeTheme, state.backgroundStyle]);

  // Firebase auth listener with 100% Supabase PostgreSQL data persistence (no RTDB, no Firestore)
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userId = firebaseUser.uid;

        // Initialize user session state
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
          activeModule: (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('module')) || s.activeModule || 'dashboard',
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

        // 1. Fetch user profile from Supabase (profiles / user_profiles)
        try {
          const profile = await fetchUserProfileFromSupabase(userId);
          if (profile) {
            setState(s => {
              if (s.user?.id !== userId) return s;
              return {
                ...s,
                selectedRole: profile.targetRole || s.selectedRole,
                selectedCompany: profile.targetCompany || s.selectedCompany,
                selectedIndustry: profile.targetIndustry || s.selectedIndustry,
                user: s.user ? { ...s.user, ...profile } : s.user,
              };
            });
          }
        } catch (err) {
          console.warn('[Supabase] Load profile warning:', err);
        }

        // 2. Fetch user progress (XP, Level, Streak) from Supabase
        try {
          const progress = await fetchUserProgressFromSupabase(userId);
          if (progress) {
            setState(s => {
              if (s.user?.id !== userId) return s;
              return {
                ...s,
                user: s.user ? {
                  ...s.user,
                  level: progress.level || s.user.level || 1,
                  expPoints: progress.expPoints !== undefined ? progress.expPoints : (s.user.expPoints || 100),
                  learningStreak: progress.learningStreak || s.user.learningStreak || 1,
                } : s.user,
              };
            });
          }
        } catch (err) {
          console.warn('[Supabase] Load progress warning:', err);
        }

        // 3. Fetch latest resume analysis from Supabase PostgreSQL
        try {
          const savedAnalysis = await fetchLatestResumeAnalysisFromSupabase(userId);
          if (savedAnalysis) {
            setState(s => {
              if (s.user?.id !== userId) return s;
              return {
                ...s,
                resumeText: savedAnalysis.resumeText || s.resumeText,
                resumeScore: savedAnalysis.score || s.resumeScore,
                skillGap: savedAnalysis.skillGap || s.skillGap,
                careerRisk: savedAnalysis.careerRisk || s.careerRisk,
                roadmap: savedAnalysis.roadmap?.tasks?.length ? savedAnalysis.roadmap : s.roadmap,
                placementReadiness: savedAnalysis.placementReadiness || s.placementReadiness,
                selectedRole: savedAnalysis.role || s.selectedRole,
                selectedCompany: savedAnalysis.company || s.selectedCompany,
                selectedIndustry: savedAnalysis.industry || s.selectedIndustry,
              };
            });
          }
        } catch (err) {
          console.warn('[Supabase] Load analysis warning:', err);
        }

        // 4. Fetch resume versions history from Supabase
        try {
          const versions = await fetchResumeVersionsFromSupabase(userId);
          if (versions && versions.length > 0) {
            setState(s => (s.user?.id === userId ? { ...s, resumeVersions: versions } : s));
          }
        } catch (err) {
          console.warn('[Supabase] Load versions warning:', err);
        }

        // 5. Fetch persistent learning roadmap from Supabase
        try {
          const savedRoadmap = await fetchRoadmapFromSupabase(userId);
          if (savedRoadmap && savedRoadmap.tasks?.length > 0) {
            setState(s => (s.user?.id === userId ? { ...s, roadmap: savedRoadmap } : s));
          }
        } catch (err) {
          console.warn('[Supabase] Load roadmap warning:', err);
        }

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
      unsubscribeAuth();
    };
  }, []);

  const setUser = useCallback((user: User | null) => setState(s => ({ ...s, user })), []);
  const toggleDarkMode = useCallback(() => {}, []);
  const setResumeText = useCallback((text: string) => setState(s => ({ ...s, resumeText: text })), []);

  const setActiveModule = useCallback((module: string) => {
    setState(s => ({ ...s, activeModule: module }));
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

  const setActiveTheme = useCallback((theme: string) => setState(s => ({ ...s, activeTheme: theme })), []);
  const setBackgroundStyle = useCallback((style: BackgroundStyle) => setState(s => ({ ...s, backgroundStyle: style })), []);
  
  const setSelectedRole = useCallback((role: string) => {
    setState(s => {
      if (s.user) {
        saveUserProfileToSupabase({ id: s.user.id, targetRole: role })
          .catch(err => console.warn('[Supabase] Update role warning:', err));
      }
      return { ...s, selectedRole: role };
    });
  }, []);

  const setSelectedCompany = useCallback((company: string) => {
    setState(s => {
      if (s.user) {
        saveUserProfileToSupabase({ id: s.user.id, targetCompany: company })
          .catch(err => console.warn('[Supabase] Update company warning:', err));
      }
      return { ...s, selectedCompany: company };
    });
  }, []);

  const setJobDescription = useCallback((jd: string) => {
    setState(s => ({
      ...s,
      jobDescription: jd,
      jdAnalysis: jd.trim() ? analyzeJobDescription(jd, s.resumeText) : null,
    }));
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

        if (s.user) {
          const userId = s.user.id;
          setTimeout(() => {
            // 1. Save resume, analysis, and roadmap to Supabase PostgreSQL
            saveResumeAnalysisToSupabase({
              userId,
              resumeText: text,
              role,
              company,
              industry,
              score,
              skillGap: gap,
              careerRisk: risk,
              roadmap,
              placementReadiness: placement,
            }).catch(err => console.warn('[Supabase] Save analysis error:', err));

            // 2. Save version history to Supabase
            saveResumeVersionToSupabase(userId, newVersion)
              .catch(err => console.warn('[Supabase] Save version error:', err));

            // 3. Save profile to Supabase (profiles / user_profiles)
            saveUserProfileToSupabase({
              id: userId,
              targetRole: role,
              targetCompany: company,
              targetIndustry: industry,
            }).catch(err => console.warn('[Supabase] Save profile error:', err));

            // 4. Save user skills per role to Supabase (user_skills)
            saveUserSkillsToSupabase(userId, role, gap.matchingSkills, gap.missingSkills)
              .catch(err => console.warn('[Supabase] Save user skills error:', err));

            // 5. Update user progress in Supabase (+50 XP for completing analysis)
            const currentExp = s.user?.expPoints || 100;
            const newExp = currentExp + 50;
            const newLevel = Math.floor(newExp / 500) + 1;
            saveUserProgressToSupabase({
              userId,
              level: newLevel,
              expPoints: newExp,
              learningStreak: s.user?.learningStreak || 1,
            }).catch(err => console.warn('[Supabase] Save progress error:', err));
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
      return { ...s, analysisHistory: next };
    });
  }, []);

  const clearAnalysisHistory = useCallback(() => {
    try {
      localStorage.removeItem('pdd_analysis_history');
    } catch {
      // Ignore storage errors
    }
    setState(s => ({ ...s, analysisHistory: [] }));
  }, []);

  const updateRoadmapTask = useCallback((taskId: string, completed: boolean) => {
    setState(s => {
      if (!s.roadmap) return s;
      const tasks = s.roadmap.tasks.map(t => t.id === taskId ? { ...t, completed } : t);
      const pct = Math.round((tasks.filter(t => t.completed).length / tasks.length) * 100);

      if (s.user) {
        updateRoadmapTaskInSupabase(s.user.id, taskId, completed)
          .catch(err => console.warn('[Supabase] Update roadmap task error:', err));
      }

      return { ...s, roadmap: { ...s.roadmap, tasks, completionPercentage: pct } };
    });
  }, []);

  const setSelectedIndustry = useCallback((industry: string) => {
    setState(s => {
      if (s.user) {
        saveUserProfileToSupabase({ id: s.user.id, targetIndustry: industry })
          .catch(err => console.warn('[Supabase] Update industry warning:', err));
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
