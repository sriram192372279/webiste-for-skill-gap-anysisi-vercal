import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { User, ResumeScore, SkillGapResult, CareerRisk, RoadmapPlan, ResumeVersion, PlacementReadiness } from '../types';
import { auth, db, rtdb } from '../firebase/config';
import { onAuthStateChanged } from 'firebase/auth';
import { ref, onValue, set, update, push } from 'firebase/database';
import { collection, onSnapshot, doc, setDoc } from 'firebase/firestore';
import { COMPANIES, INTERVIEW_QUESTIONS, ROLES } from '../data/staticData';
import { performFullAnalysis, generateSkillGap, generateRoadmap, generatePlacementReadiness } from '../engine/analyzer';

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
  selectedRole: string;
  selectedCompany: string;
  selectedIndustry: string;
  isAnalyzing: boolean;
  activeModule: string;
  activeTheme: string;
}

interface AppContextType extends AppState {
  setUser: (user: User | null) => void;
  toggleDarkMode: () => void;
  setResumeText: (text: string) => void;
  analyzeResume: (text: string, roleOverride?: string, companyOverride?: string, industryOverride?: string) => void;
  setActiveModule: (module: string) => void;
  setSelectedRole: (role: string) => void;
  setSelectedCompany: (company: string) => void;
  setSelectedIndustry: (industry: string) => void;
  updateRoadmapTask: (taskId: string, completed: boolean) => void;
  setActiveTheme: (theme: string) => void;
}

const AppContext = createContext<AppContextType | null>(null);

// ─── App Provider ─────────────────────────────────────────────────────────────

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('skillgap_prefs') : null;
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
      selectedRole: 'Software Developer',
      selectedCompany: 'Google',
      selectedIndustry: 'Technology & Software',
      isAnalyzing: false,
      activeModule: 'dashboard',
      activeTheme: 'default',
    };
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Only restore safe preferences, NEVER analysis data
        return {
          ...initial,
          darkMode: parsed.darkMode ?? true,
          selectedRole: parsed.selectedRole || 'Software Developer',
          selectedCompany: parsed.selectedCompany || 'Google',
          selectedIndustry: parsed.selectedIndustry || 'Technology & Software',
          activeTheme: parsed.activeTheme || 'default',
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
      darkMode: state.darkMode,
      selectedRole: state.selectedRole,
      selectedCompany: state.selectedCompany,
      selectedIndustry: state.selectedIndustry,
      activeTheme: state.activeTheme,
    };
    localStorage.setItem('skillgap_prefs', JSON.stringify(prefs));
    document.documentElement.setAttribute('data-theme', state.activeTheme);
  }, [state.darkMode, state.selectedRole, state.selectedCompany, state.selectedIndustry, state.activeTheme]);

  // Firebase auth listener with Realtime Database & Firestore synchronization
  useEffect(() => {
    let unsubscribeUserRTDB: (() => void) | null = null;
    let unsubscribeSkillsRTDB: (() => void) | null = null;
    let unsubscribeHistoryRTDB: (() => void) | null = null;
    let unsubscribeRoadmapRTDB: (() => void) | null = null;

    // Listen to global Firestore data
    const unsubscribeCompanies = onSnapshot(collection(db, "companies"), (snapshot) => {
      const list: any[] = [];
      snapshot.forEach(docSnap => {
        list.push({ id: docSnap.id, ...docSnap.data() });
      });
      if (list.length > 0) {
        COMPANIES.length = 0;
        COMPANIES.push(...list);
      } else {
        console.log("Firestore 'companies' collection is empty. Seeding...");
        COMPANIES.forEach(item => {
          setDoc(doc(db, "companies", item.id), item)
            .catch((err: any) => console.error("Error seeding company:", err));
        });
      }
    }, (error) => console.error("Firestore companies listener error:", error));

    const unsubscribeQuestions = onSnapshot(collection(db, "interview_questions"), (snapshot) => {
      const list: any[] = [];
      snapshot.forEach(docSnap => {
        list.push({ id: docSnap.id, ...docSnap.data() });
      });
      if (list.length > 0) {
        INTERVIEW_QUESTIONS.length = 0;
        INTERVIEW_QUESTIONS.push(...list);
      } else {
        console.log("Firestore 'interview_questions' collection is empty. Seeding...");
        INTERVIEW_QUESTIONS.forEach(item => {
          setDoc(doc(db, "interview_questions", item.id), item)
            .catch((err: any) => console.error("Error seeding question:", err));
        });
      }
    }, (error) => console.error("Firestore questions listener error:", error));

    const unsubscribeRoles = onSnapshot(collection(db, "job_roles"), (snapshot) => {
      const list: any[] = [];
      snapshot.forEach(docSnap => {
        list.push({ id: docSnap.id, ...docSnap.data() });
      });
      if (list.length >= ROLES.length) {
        ROLES.length = 0;
        ROLES.push(...list);
      } else {
        console.log(`Firestore 'job_roles' has ${list.length} roles, but local has ${ROLES.length}. Seeding/syncing...`);
        ROLES.forEach(item => {
          setDoc(doc(db, "job_roles", item.id), item)
            .catch((err: any) => console.error("Error syncing role:", err));
        });
      }
    }, (error) => console.error("Firestore roles listener error:", error));

    const unsubscribeAuth = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        const userId = firebaseUser.uid;

        // ALWAYS reset analysis state on auth change, then set user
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
          activeModule: 'dashboard',
          user: {
            id: userId,
            name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
            email: firebaseUser.email || '',
            avatar: firebaseUser.photoURL || undefined,
            role: 'user',
            createdAt: firebaseUser.metadata.creationTime || new Date().toISOString(),
            targetRole: 'Software Developer',
            targetCompany: 'Google',
          }
        }));

        // 1. Subscribe to User Profile in Realtime Database
        const userRef = ref(rtdb, `users/${userId}`);
        unsubscribeUserRTDB = onValue(userRef, (snapshot) => {
          if (snapshot.exists()) {
            const data = snapshot.val();
            setState(s => {
              const updatedUser = {
                ...s.user,
                id: userId,
                name: data.name || s.user?.name || 'User',
                email: data.email || s.user?.email || '',
                targetRole: data.dreamJob || s.user?.targetRole || 'Software Developer',
                targetCompany: data.targetCompany || s.user?.targetCompany || 'Google',
                level: data.level || s.user?.level || 1,
                expPoints: data.expPoints || s.user?.expPoints || 0,
                learningStreak: data.learningStreak || s.user?.learningStreak || 0,
                lastActiveDate: data.lastActiveDate || s.user?.lastActiveDate || 0,
              };

              const hasAtsScore = data.atsScore !== undefined && data.atsScore > 0;
              const hasTechScore = data.technicalScore !== undefined && data.technicalScore > 0;

              const newScore = (hasAtsScore || hasTechScore) ? {
                ats: data.atsScore || 0,
                technical: data.technicalScore || 0,
                readability: data.experienceScore || 0,
                projectStrength: data.projectStrengthScore || s.resumeScore?.projectStrength || 70,
                keywordDensity: data.technicalScore || 70,
                employability: data.employabilityScore || 0,
                overall: Math.round(((data.atsScore || 0) + (data.technicalScore || 0) + (data.employabilityScore || 0)) / 3) || 0
              } : null;

              return {
                ...s,
                user: updatedUser as User,
                selectedRole: data.dreamJob || s.selectedRole,
                selectedCompany: data.targetCompany || s.selectedCompany,
                resumeScore: newScore,
              };
            });
          } else {
            // Seed default user to RTDB
            const defaultUser = {
              id: userId,
              name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
              email: firebaseUser.email || '',
              dreamJob: 'Software Developer',
              level: 1,
              expPoints: 100,
              learningStreak: 1,
              lastActiveDate: Date.now(),
              technicalScore: 0,
              atsScore: 0,
              experienceScore: 0,
              employabilityScore: 0
            };
            set(userRef, defaultUser);
          }
        });

        // 2. Subscribe to User Skills in Realtime Database
        const skillsRef = ref(rtdb, `skills/${userId}`);
        unsubscribeSkillsRTDB = onValue(skillsRef, (snapshot) => {
          if (snapshot.exists()) {
            const data = snapshot.val();
            const skillsList = Array.isArray(data) ? data : Object.values(data);
            const skillNames = skillsList.map((s: any) => s.name);
            setState(s => {
              const role = s.selectedRole;
              const gap = generateSkillGap(skillNames, role, s.selectedCompany);
              const roadmap = generateRoadmap(role, gap.missingSkills, s.resumeScore?.technical || 50);
              const placement = generatePlacementReadiness(s.resumeScore || { ats: 50, technical: 50, readability: 50, projectStrength: 50, keywordDensity: 50, employability: 50, overall: 50 }, gap, s.selectedCompany);

              return {
                ...s,
                skillGap: gap,
                roadmap,
                placementReadiness: placement
              };
            });
          } else {
            setState(s => ({
              ...s,
              skillGap: null,
              placementReadiness: null
            }));
          }
        });

        // 3. Subscribe to Resume History in Realtime Database
        const historyRef = ref(rtdb, `resume_history/${userId}`);
        unsubscribeHistoryRTDB = onValue(historyRef, (snapshot) => {
          if (snapshot.exists()) {
            const data = snapshot.val();
            const rawList = Array.isArray(data) ? data.filter(Boolean) : Object.values(data);
            rawList.sort((a: any, b: any) => a.timestamp - b.timestamp);

            const mappedVersions = rawList.map((entry: any, index: number) => ({
              id: entry.id || String(entry.timestamp),
              version: entry.version || (index + 1),
              uploadedAt: entry.uploadedAt || new Date(entry.timestamp).toISOString(),
              atsScore: entry.atsScore || 0,
              employabilityScore: entry.compatibilityScore || 0,
              skillCount: entry.skillCount || entry.keywordDensityScore || 0,
              improvements: entry.improvements || ["History synced"]
            }));

            setState(s => {
              let latestScore = s.resumeScore;
              if (rawList.length > 0) {
                const latest = rawList[rawList.length - 1];
                latestScore = {
                  ats: latest.atsScore || 0,
                  technical: latest.keywordDensityScore || latest.compatibilityScore || 50,
                  readability: latest.readabilityScore || 50,
                  projectStrength: latest.projectStrengthScore || 50,
                  keywordDensity: latest.keywordDensityScore || 50,
                  employability: latest.compatibilityScore || 0,
                  overall: Math.round(((latest.atsScore || 0) + (latest.compatibilityScore || 0) + (latest.readabilityScore || 0) + (latest.projectStrengthScore || 0) + (latest.keywordDensityScore || 0)) / 5) || 0
                };
              }
              return {
                ...s,
                resumeVersions: mappedVersions,
                resumeScore: latestScore
              };
            });
          } else {
            setState(s => ({
              ...s,
              resumeVersions: []
            }));
          }
        });

        // 4. Subscribe to Roadmap Plan in Realtime Database
        const roadmapRef = ref(rtdb, `roadmaps/${userId}`);
        unsubscribeRoadmapRTDB = onValue(roadmapRef, (snapshot) => {
          if (snapshot.exists()) {
            const data = snapshot.val();
            setState(s => ({
              ...s,
              roadmap: data
            }));
          } else {
            setState(s => ({
              ...s,
              roadmap: null
            }));
          }
        });

      } else {
        // User signed out — tear down all RTDB listeners
        if (unsubscribeUserRTDB) unsubscribeUserRTDB();
        if (unsubscribeSkillsRTDB) unsubscribeSkillsRTDB();
        if (unsubscribeHistoryRTDB) unsubscribeHistoryRTDB();
        if (unsubscribeRoadmapRTDB) unsubscribeRoadmapRTDB();
        // Wipe ALL user and analysis data on logout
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
      unsubscribeCompanies();
      unsubscribeQuestions();
      unsubscribeRoles();
      if (unsubscribeUserRTDB) unsubscribeUserRTDB();
      if (unsubscribeSkillsRTDB) unsubscribeSkillsRTDB();
      if (unsubscribeHistoryRTDB) unsubscribeHistoryRTDB();
      if (unsubscribeRoadmapRTDB) unsubscribeRoadmapRTDB();
    };
  }, []);

  const setUser = useCallback((user: User | null) => setState(s => ({ ...s, user })), []);
  const toggleDarkMode = useCallback(() => setState(s => ({ ...s, darkMode: !s.darkMode })), []);
  const setResumeText = useCallback((text: string) => setState(s => ({ ...s, resumeText: text })), []);
  const setActiveModule = useCallback((module: string) => setState(s => ({ ...s, activeModule: module })), []);
  const setActiveTheme = useCallback((theme: string) => setState(s => ({ ...s, activeTheme: theme })), []);
  
  const setSelectedRole = useCallback((role: string) => {
    setState(s => {
      if (s.user) {
        const userId = s.user.id;
        setTimeout(() => {
          update(ref(rtdb, `users/${userId}`), { dreamJob: role })
            .catch((err: any) => console.error("Error updating dreamJob:", err));
        }, 0);
      }
      return { ...s, selectedRole: role };
    });
  }, []);

  const setSelectedCompany = useCallback((company: string) => {
    setState(s => {
      if (s.user) {
        const userId = s.user.id;
        setTimeout(() => {
          update(ref(rtdb, `users/${userId}`), { targetCompany: company })
            .catch((err: any) => console.error("Error updating targetCompany:", err));
        }, 0);
      }
      return { ...s, selectedCompany: company };
    });
  }, []);

  const analyzeResume = useCallback((text: string, roleOverride?: string, companyOverride?: string, industryOverride?: string) => {
    setState(s => ({ ...s, isAnalyzing: true, resumeText: text }));

    setTimeout(() => {
      setState(s => {
        const role = roleOverride || s.selectedRole;
        const company = companyOverride || s.selectedCompany;
        const industry = industryOverride || s.selectedIndustry;
        const analysis = performFullAnalysis(text, role, company, industry);
        
        const score = analysis.score;
        const gap = analysis.skillGap;
        const risk = analysis.careerRisk;
        const roadmap = analysis.roadmap;
        const placement = analysis.placementReadiness;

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
            update(ref(rtdb, `users/${userId}`), {
              technicalScore: score.technical,
              atsScore: score.ats,
              experienceScore: score.readability,
              employabilityScore: score.employability,
              dreamJob: role,
              targetCompany: company,
              targetIndustry: industry,
              lastActiveDate: Date.now()
            }).catch((err: any) => console.error("Error updating user scores:", err));

            const skillsData = gap.matchingSkills.map((skill, index) => ({
              id: index + 1,
              userId: userId,
              name: skill,
              level: 'Intermediate',
              isExtracted: true,
              progress: 70
            }));
            set(ref(rtdb, `skills/${userId}`), skillsData)
              .catch((err: any) => console.error("Error setting skills:", err));

            const historyRef = ref(rtdb, `resume_history/${userId}`);
            const newHistoryRef = push(historyRef);
            set(newHistoryRef, {
              id: Date.now(),
              userId: userId,
              timestamp: Date.now(),
              compatibilityScore: score.employability,
              atsScore: score.ats,
              readabilityScore: score.readability,
              projectStrengthScore: score.projectStrength,
              keywordDensityScore: score.keywordDensity,
              fileName: 'Resume_Web_Uploaded.pdf',
              version: newVersion.version,
              uploadedAt: newVersion.uploadedAt,
              employabilityScore: score.employability,
              skillCount: gap.matchingSkills.length,
              improvements: newVersion.improvements
            }).catch((err: any) => console.error("Error pushing resume history:", err));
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
          resumeVersions: [...s.resumeVersions, newVersion],
          selectedRole: role,
          selectedCompany: company,
          selectedIndustry: industry,
        };
      });
    }, 2500);
  }, []);

  const updateRoadmapTask = useCallback((taskId: string, completed: boolean) => {
    setState(s => {
      if (!s.roadmap) return s;
      const tasks = s.roadmap.tasks.map(t => t.id === taskId ? { ...t, completed } : t);
      const pct = Math.round((tasks.filter(t => t.completed).length / tasks.length) * 100);

      if (s.user) {
        const userId = s.user.id;
        const updatedRoadmap = { ...s.roadmap, tasks, completionPercentage: pct };
        setTimeout(() => {
          set(ref(rtdb, `roadmaps/${userId}`), updatedRoadmap)
            .catch((err: any) => console.error("Error updating roadmap:", err));
        }, 0);
      }

      return { ...s, roadmap: { ...s.roadmap, tasks, completionPercentage: pct } };
    });
  }, []);

  const setSelectedIndustry = useCallback((industry: string) => {
    setState(s => {
      if (s.user) {
        const userId = s.user.id;
        setTimeout(() => {
          update(ref(rtdb, `users/${userId}`), { targetIndustry: industry })
            .catch((err: any) => console.error("Error updating targetIndustry:", err));
        }, 0);
      }
      return { ...s, selectedIndustry: industry };
    });
  }, []);

  return (
    <AppContext.Provider value={{
      ...state,
      setUser,
      toggleDarkMode,
      setResumeText,
      analyzeResume,
      setActiveModule,
      setSelectedRole,
      setSelectedCompany,
      setSelectedIndustry,
      updateRoadmapTask,
      setActiveTheme,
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
