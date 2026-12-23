import { supabase, isSupabaseConfigured } from './client';
import type { 
  ResumeScore, 
  SkillGapResult, 
  CareerRisk, 
  RoadmapPlan, 
  ResumeVersion, 
  PlacementReadiness,
  RoadmapTask,
  User
} from '../types';

export interface SavedResumeAnalysisRecord {
  id?: string;
  userId: string;
  resumeText: string;
  fileName?: string;
  fileUrl?: string;
  role: string;
  company: string;
  industry: string;
  score: ResumeScore;
  skillGap: SkillGapResult;
  careerRisk: CareerRisk;
  roadmap: RoadmapPlan;
  placementReadiness: PlacementReadiness;
  createdAt?: string;
}

export interface ResumeBuilderSavedRecord {
  id?: string;
  userId: string;
  title: string;
  templateId: string;
  formatTypeId: string;
  fontFamily: string;
  accentColor: string;
  formData: any;
  updatedAt?: string;
}

export interface InterviewHistoryRecord {
  id?: string;
  userId: string;
  questionId: string;
  questionText: string;
  category: string;
  difficulty: string;
  userAnswer?: string;
  aiFeedback?: string;
  score?: number;
  completedAt?: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// 1. Resume & Analysis Storage
// ─────────────────────────────────────────────────────────────────────────────

export async function saveResumeAnalysisToSupabase(data: SavedResumeAnalysisRecord): Promise<string | null> {
  if (!isSupabaseConfigured()) {
    console.warn('[Supabase] Client not configured. Skipped remote save.');
    return null;
  }

  try {
    // 1. Insert or update the resume document
    const { data: resumeRow, error: resumeErr } = await supabase
      .from('resumes')
      .insert({
        user_id: data.userId,
        file_name: data.fileName || 'Uploaded_Resume.pdf',
        file_url: data.fileUrl || null,
        parsed_text: data.resumeText,
        updated_at: new Date().toISOString(),
      })
      .select('id')
      .single();

    if (resumeErr) {
      console.error('[Supabase] Error inserting into resumes:', resumeErr.message);
    }

    const resumeId = resumeRow?.id || null;

    // 2. Insert into resume_analyses
    const { error: analysisErr } = await supabase
      .from('resume_analyses')
      .insert({
        user_id: data.userId,
        resume_id: resumeId,
        role: data.role,
        company: data.company,
        industry: data.industry,
        ats_score: data.score.ats,
        technical_score: data.score.technical,
        readability_score: data.score.readability,
        project_strength_score: data.score.projectStrength,
        keyword_density_score: data.score.keywordDensity,
        employability_score: data.score.employability,
        overall_score: data.score.overall,
        matching_skills: data.skillGap.matchingSkills,
        missing_skills: data.skillGap.missingSkills,
        weak_areas: data.skillGap.weakAreas,
        strength_areas: data.skillGap.strengthAreas,
        career_risk: data.careerRisk,
        placement_readiness: data.placementReadiness,
        full_score_details: data.score,
        created_at: new Date().toISOString(),
      });

    if (analysisErr) {
      console.error('[Supabase] Error saving resume_analyses:', analysisErr.message);
    }

    // 3. Save roadmap
    await saveRoadmapToSupabase(data.userId, data.roadmap);

    // 4. Save confirmed and missing skills per role
    await saveUserSkillsToSupabase(data.userId, data.role, data.skillGap.matchingSkills, data.skillGap.missingSkills);

    return resumeId;
  } catch (err) {
    console.error('[Supabase] Exception in saveResumeAnalysisToSupabase:', err);
    return null;
  }
}

export async function fetchLatestResumeAnalysisFromSupabase(userId: string): Promise<SavedResumeAnalysisRecord | null> {
  if (!isSupabaseConfigured() || !userId) return null;

  try {
    const { data, error } = await supabase
      .from('resume_analyses')
      .select(`
        id,
        user_id,
        role,
        company,
        industry,
        ats_score,
        technical_score,
        readability_score,
        project_strength_score,
        keyword_density_score,
        employability_score,
        overall_score,
        matching_skills,
        missing_skills,
        weak_areas,
        strength_areas,
        career_risk,
        placement_readiness,
        full_score_details,
        created_at,
        resumes (
          parsed_text,
          file_name,
          file_url
        )
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error || !data) {
      if (error) console.warn('[Supabase] fetchLatestResumeAnalysis warning:', error.message);
      return null;
    }

    const resumeInfo = Array.isArray(data.resumes) ? data.resumes[0] : data.resumes;

    const record: SavedResumeAnalysisRecord = {
      id: data.id,
      userId: data.user_id,
      resumeText: resumeInfo?.parsed_text || '',
      fileName: resumeInfo?.file_name,
      fileUrl: resumeInfo?.file_url,
      role: data.role || 'Software Developer',
      company: data.company || 'Google',
      industry: data.industry || 'Technology & Software',
      score: data.full_score_details || {
        ats: data.ats_score || 0,
        technical: data.technical_score || 0,
        readability: data.readability_score || 0,
        projectStrength: data.project_strength_score || 70,
        keywordDensity: data.keyword_density_score || 70,
        employability: data.employability_score || 0,
        overall: data.overall_score || 0,
      },
      skillGap: {
        role: data.role,
        matchingSkills: data.matching_skills || [],
        missingSkills: data.missing_skills || [],
        weakAreas: data.weak_areas || [],
        strengthAreas: data.strength_areas || [],
        matchPercentage: data.overall_score || 0,
      },
      careerRisk: data.career_risk || {
        outdatedSkills: [],
        lowDemandSkills: [],
        riskScore: 20,
        riskLevel: 'safe',
        replacements: [],
      },
      roadmap: {
        id: `roadmap_${userId}`,
        duration: 90,
        role: data.role,
        tasks: [],
        completionPercentage: 0,
      },
      placementReadiness: data.placement_readiness || {
        technical: data.technical_score || 50,
        coding: 50,
        interview: 50,
        companyReadiness: [],
        overall: data.overall_score || 50,
      },
      createdAt: data.created_at,
    };

    return record;
  } catch (err) {
    console.error('[Supabase] Exception in fetchLatestResumeAnalysisFromSupabase:', err);
    return null;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. Resume Versions Storage
// ─────────────────────────────────────────────────────────────────────────────

export async function saveResumeVersionToSupabase(userId: string, version: ResumeVersion): Promise<void> {
  if (!isSupabaseConfigured() || !userId) return;

  try {
    const { error } = await supabase
      .from('resume_versions')
      .upsert({
        id: `${userId}_v${version.version}`,
        user_id: userId,
        version_number: version.version,
        ats_score: version.atsScore,
        employability_score: version.employabilityScore,
        skill_count: version.skillCount,
        improvements: version.improvements,
        created_at: version.uploadedAt || new Date().toISOString(),
      }, { onConflict: 'id' });

    if (error) console.warn('[Supabase] saveResumeVersion error:', error.message);
  } catch (err) {
    console.error('[Supabase] Exception in saveResumeVersionToSupabase:', err);
  }
}

export async function fetchResumeVersionsFromSupabase(userId: string): Promise<ResumeVersion[]> {
  if (!isSupabaseConfigured() || !userId) return [];

  try {
    const { data, error } = await supabase
      .from('resume_versions')
      .select('*')
      .eq('user_id', userId)
      .order('version_number', { ascending: true });

    if (error) {
      console.warn('[Supabase] fetchResumeVersions error:', error.message);
      return [];
    }

    return (data || []).map(row => ({
      id: row.id,
      version: row.version_number,
      uploadedAt: row.created_at,
      atsScore: row.ats_score,
      employabilityScore: row.employability_score,
      skillCount: row.skill_count,
      improvements: row.improvements || [],
    }));
  } catch (err) {
    console.error('[Supabase] Exception in fetchResumeVersionsFromSupabase:', err);
    return [];
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. Learning Roadmap Storage & Progress
// ─────────────────────────────────────────────────────────────────────────────

export async function saveRoadmapToSupabase(userId: string, roadmap: RoadmapPlan): Promise<void> {
  if (!isSupabaseConfigured() || !userId) return;

  try {
    const { error } = await supabase
      .from('roadmaps')
      .upsert({
        user_id: userId,
        role: roadmap.role,
        duration: roadmap.duration,
        completion_percentage: roadmap.completionPercentage,
        tasks: roadmap.tasks,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'user_id' });

    if (error) console.warn('[Supabase] saveRoadmap error:', error.message);
  } catch (err) {
    console.error('[Supabase] Exception in saveRoadmapToSupabase:', err);
  }
}

export async function fetchRoadmapFromSupabase(userId: string): Promise<RoadmapPlan | null> {
  if (!isSupabaseConfigured() || !userId) return null;

  try {
    const { data, error } = await supabase
      .from('roadmaps')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    if (error || !data) return null;

    return {
      id: `roadmap_${userId}`,
      duration: data.duration || 90,
      role: data.role,
      tasks: data.tasks || [],
      completionPercentage: data.completion_percentage || 0,
      completedTasks: (data.tasks || []).filter((t: RoadmapTask) => t.completed).length,
      totalTasks: (data.tasks || []).length,
    };
  } catch (err) {
    console.error('[Supabase] Exception in fetchRoadmapFromSupabase:', err);
    return null;
  }
}

export async function updateRoadmapTaskInSupabase(
  userId: string, 
  taskId: string, 
  completed: boolean
): Promise<void> {
  if (!isSupabaseConfigured() || !userId) return;

  try {
    const currentRoadmap = await fetchRoadmapFromSupabase(userId);
    if (!currentRoadmap) return;

    const updatedTasks = currentRoadmap.tasks.map(t => 
      t.id === taskId ? { ...t, completed } : t
    );
    const completedCount = updatedTasks.filter(t => t.completed).length;
    const newPct = updatedTasks.length > 0 ? Math.round((completedCount / updatedTasks.length) * 100) : 0;

    await saveRoadmapToSupabase(userId, {
      ...currentRoadmap,
      tasks: updatedTasks,
      completionPercentage: newPct,
    });
  } catch (err) {
    console.error('[Supabase] Exception in updateRoadmapTaskInSupabase:', err);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 4. User Skills Storage (Skills found and missing per role)
// ─────────────────────────────────────────────────────────────────────────────

export async function saveUserSkillsToSupabase(
  userId: string, 
  roleOrConfirmed: string | string[], 
  matchingSkills?: string[],
  missingSkills?: string[]
): Promise<boolean> {
  if (!isSupabaseConfigured() || !userId) return false;

  try {
    let role = 'Software Developer';
    let matching: string[] = [];
    let missing: string[] = [];

    if (typeof roleOrConfirmed === 'string') {
      role = roleOrConfirmed;
      matching = matchingSkills || [];
      missing = missingSkills || [];
    } else {
      matching = roleOrConfirmed || [];
      missing = (matchingSkills as any) || [];
    }

    const { error } = await supabase
      .from('user_skills')
      .upsert({
        user_id: userId,
        role: role || 'Software Developer',
        matching_skills: matching,
        missing_skills: missing,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'user_id,role' });

    if (error) {
      console.warn('[Supabase] saveUserSkills upsert warning, trying fallback:', error.message);
      // Fallback in case table has (user_id, skill_name, status)
      await supabase.from('user_skills').delete().eq('user_id', userId);
      const rows = [
        ...matching.map(name => ({
          user_id: userId,
          skill_name: name,
          status: 'confirmed',
          created_at: new Date().toISOString(),
        })),
        ...missing.map(name => ({
          user_id: userId,
          skill_name: name,
          status: 'missing',
          created_at: new Date().toISOString(),
        })),
      ];
      if (rows.length > 0) {
        await supabase.from('user_skills').insert(rows);
      }
    }
    return true;
  } catch (err) {
    console.error('[Supabase] Exception in saveUserSkillsToSupabase:', err);
    return false;
  }
}

export async function fetchUserSkillsFromSupabase(userId: string, role?: string) {
  if (!isSupabaseConfigured() || !userId) return { matching: [], missing: [], confirmed: [] };

  try {
    let query = supabase
      .from('user_skills')
      .select('*')
      .eq('user_id', userId);

    if (role) {
      query = query.eq('role', role);
    }

    const { data, error } = await query;

    if (error || !data || data.length === 0) return { matching: [], missing: [], confirmed: [] };

    if (data[0].matching_skills !== undefined) {
      const row = data[0];
      return {
        matching: row.matching_skills || [],
        missing: row.missing_skills || [],
        confirmed: row.matching_skills || [],
        role: row.role || 'Software Developer'
      };
    }

    const confirmed = data.filter((d: any) => d.status === 'confirmed').map((d: any) => d.skill_name);
    const missing = data.filter((d: any) => d.status === 'missing').map((d: any) => d.skill_name);

    return { matching: confirmed, missing, confirmed };
  } catch (err) {
    console.error('[Supabase] Exception in fetchUserSkillsFromSupabase:', err);
    return { matching: [], missing: [], confirmed: [] };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 5. Resume Builder Data Storage
// ─────────────────────────────────────────────────────────────────────────────

export async function saveResumeBuilderDataToSupabase(data: ResumeBuilderSavedRecord): Promise<boolean> {
  if (!isSupabaseConfigured() || !data.userId) return false;

  try {
    const { error } = await supabase
      .from('resume_builder_data')
      .upsert({
        user_id: data.userId,
        title: data.title || 'My Resume',
        template_id: data.templateId,
        format_type_id: data.formatTypeId,
        font_family: data.fontFamily,
        accent_color: data.accentColor,
        form_data: data.formData,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'user_id' });

    if (error) {
      console.error('[Supabase] saveResumeBuilderData error:', error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.error('[Supabase] Exception in saveResumeBuilderDataToSupabase:', err);
    return false;
  }
}

export async function fetchResumeBuilderDataFromSupabase(userId: string): Promise<ResumeBuilderSavedRecord | null> {
  if (!isSupabaseConfigured() || !userId) return null;

  try {
    const { data, error } = await supabase
      .from('resume_builder_data')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    if (error || !data) return null;

    return {
      id: data.id,
      userId: data.user_id,
      title: data.title,
      templateId: data.template_id,
      formatTypeId: data.format_type_id,
      fontFamily: data.font_family,
      accentColor: data.accent_color,
      formData: data.form_data,
      updatedAt: data.updated_at,
    };
  } catch (err) {
    console.error('[Supabase] Exception in fetchResumeBuilderDataFromSupabase:', err);
    return null;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 6. Interview Preparation History
// ─────────────────────────────────────────────────────────────────────────────

export async function saveInterviewHistoryToSupabase(record: InterviewHistoryRecord): Promise<boolean> {
  if (!isSupabaseConfigured() || !record.userId) return false;

  try {
    const { error } = await supabase
      .from('interview_prep_history')
      .insert({
        user_id: record.userId,
        question_id: record.questionId,
        question_text: record.questionText,
        category: record.category,
        difficulty: record.difficulty,
        user_answer: record.userAnswer || null,
        ai_feedback: record.aiFeedback || null,
        score: record.score || null,
        completed_at: new Date().toISOString(),
      });

    if (error) {
      console.warn('[Supabase] saveInterviewHistory error:', error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.error('[Supabase] Exception in saveInterviewHistoryToSupabase:', err);
    return false;
  }
}

export async function fetchInterviewHistoryFromSupabase(userId: string): Promise<InterviewHistoryRecord[]> {
  if (!isSupabaseConfigured() || !userId) return [];

  try {
    const { data, error } = await supabase
      .from('interview_prep_history')
      .select('*')
      .eq('user_id', userId)
      .order('completed_at', { ascending: false });

    if (error || !data) return [];

    return data.map(row => ({
      id: row.id,
      userId: row.user_id,
      questionId: row.question_id,
      questionText: row.question_text,
      category: row.category,
      difficulty: row.difficulty,
      userAnswer: row.user_answer,
      aiFeedback: row.ai_feedback,
      score: row.score,
      completedAt: row.completed_at,
    }));
  } catch (err) {
    console.error('[Supabase] Exception in fetchInterviewHistoryFromSupabase:', err);
    return [];
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 7. User Profile Metadata in Supabase (profiles / user_profiles)
// ─────────────────────────────────────────────────────────────────────────────

export async function saveUserProfileToSupabase(user: Partial<User> & { id: string }): Promise<void> {
  if (!isSupabaseConfigured() || !user.id) return;

  try {
    const payload = {
      user_id: user.id,
      name: user.name,
      email: user.email,
      target_role: user.targetRole,
      dream_job: user.targetRole,
      target_company: user.targetCompany,
      target_industry: user.targetIndustry,
      level: user.level || 1,
      exp_points: user.expPoints || 100,
      learning_streak: user.learningStreak || 1,
      updated_at: new Date().toISOString(),
    };

    // Upsert into profiles table
    const { error: pErr } = await supabase
      .from('profiles')
      .upsert(payload, { onConflict: 'user_id' });

    if (pErr) {
      // Fallback to user_profiles if profiles table is not yet migrated
      await supabase
        .from('user_profiles')
        .upsert(payload, { onConflict: 'user_id' });
    }
  } catch (err) {
    console.error('[Supabase] Exception in saveUserProfileToSupabase:', err);
  }
}

export async function fetchUserProfileFromSupabase(userId: string): Promise<Partial<User> | null> {
  if (!isSupabaseConfigured() || !userId) return null;

  try {
    const { data: profileData, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    let data = profileData;

    if (error || !data) {
      const res = await supabase
        .from('user_profiles')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();
      data = res.data;
    }

    if (!data) return null;

    return {
      id: data.user_id,
      name: data.name,
      email: data.email,
      targetRole: data.target_role || data.dream_job || 'Software Developer',
      targetCompany: data.target_company || 'Google',
      targetIndustry: data.target_industry || 'Technology & Software',
      level: data.level || 1,
      expPoints: data.exp_points !== undefined ? data.exp_points : 100,
      learningStreak: data.learning_streak || 1,
    };
  } catch (err) {
    console.error('[Supabase] Exception in fetchUserProfileFromSupabase:', err);
    return null;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 8. AI Mentor Chat History in Supabase
// ─────────────────────────────────────────────────────────────────────────────

export interface MentorChatMessageRecord {
  id?: string;
  userId: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt?: string;
}

export async function saveMentorChatMessage(userId: string, role: 'user' | 'assistant', content: string): Promise<boolean> {
  if (!isSupabaseConfigured() || !userId) return false;

  try {
    const { error } = await supabase
      .from('mentor_chat_history')
      .insert({
        user_id: userId,
        role,
        content,
        created_at: new Date().toISOString(),
      });

    if (error) {
      console.warn('[Supabase] saveMentorChatMessage error:', error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.error('[Supabase] Exception in saveMentorChatMessage:', err);
    return false;
  }
}

export async function fetchMentorChatHistory(userId: string, limitCount = 50): Promise<{ id: string; role: 'user' | 'assistant'; content: string; timestamp: string }[]> {
  if (!isSupabaseConfigured() || !userId) return [];

  try {
    const { data, error } = await supabase
      .from('mentor_chat_history')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true })
      .limit(limitCount);

    if (error || !data) return [];

    return data.map(row => ({
      id: row.id,
      role: row.role as 'user' | 'assistant',
      content: row.content,
      timestamp: row.created_at,
    }));
  } catch (err) {
    console.error('[Supabase] Exception in fetchMentorChatHistory:', err);
    return [];
  }
}

export async function clearMentorChatHistory(userId: string): Promise<boolean> {
  if (!isSupabaseConfigured() || !userId) return false;

  try {
    const { error } = await supabase
      .from('mentor_chat_history')
      .delete()
      .eq('user_id', userId);

    return !error;
  } catch (err) {
    console.error('[Supabase] Exception in clearMentorChatHistory:', err);
    return false;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 9. User Progress & Gamification (XP, Streak, Level)
// ─────────────────────────────────────────────────────────────────────────────

export interface UserProgressRecord {
  userId: string;
  level: number;
  expPoints: number;
  learningStreak: number;
  badges?: string[];
  updatedAt?: string;
}

export async function saveUserProgressToSupabase(progress: UserProgressRecord): Promise<boolean> {
  if (!isSupabaseConfigured() || !progress.userId) return false;

  try {
    const { error } = await supabase
      .from('user_progress')
      .upsert({
        user_id: progress.userId,
        level: progress.level,
        exp_points: progress.expPoints,
        learning_streak: progress.learningStreak,
        badges: progress.badges || [],
        updated_at: new Date().toISOString(),
      }, { onConflict: 'user_id' });

    if (error) {
      console.warn('[Supabase] saveUserProgress error:', error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.error('[Supabase] Exception in saveUserProgressToSupabase:', err);
    return false;
  }
}

export async function fetchUserProgressFromSupabase(userId: string): Promise<UserProgressRecord | null> {
  if (!isSupabaseConfigured() || !userId) return null;

  try {
    const { data, error } = await supabase
      .from('user_progress')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    if (error || !data) return null;

    return {
      userId: data.user_id,
      level: data.level || 1,
      expPoints: data.exp_points || 0,
      learningStreak: data.learning_streak || 1,
      badges: data.badges || [],
      updatedAt: data.updated_at,
    };
  } catch (err) {
    console.error('[Supabase] Exception in fetchUserProgressFromSupabase:', err);
    return null;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 10. Admin Users Check
// ─────────────────────────────────────────────────────────────────────────────

export async function checkIsAdminInSupabase(userId: string): Promise<boolean> {
  if (!isSupabaseConfigured() || !userId) return false;

  try {
    const { data, error } = await supabase
      .from('admin_users')
      .select('id')
      .eq('user_id', userId)
      .maybeSingle();

    if (error || !data) return false;
    return true;
  } catch (err) {
    console.error('[Supabase] Exception in checkIsAdminInSupabase:', err);
    return false;
  }
}
