-- =============================================================================
-- SkillGap AI: Supabase PostgreSQL Schema & Row Level Security (RLS)
-- Integrates with Firebase Authentication (Third-Party Auth: Firebase UID = sub)
-- Project: Resume Analysis (ID: wtrupbohkvyyydvfvpfd)
-- =============================================================================

-- Enable UUID extension if not enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─────────────────────────────────────────────────────────────────────────────
-- 1. Resumes Table (Uploaded resume records & raw parsed text)
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.resumes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id TEXT NOT NULL,                         -- Verified Firebase UID
    file_name TEXT,
    file_path TEXT,                               -- Path in Supabase Storage bucket 'resumes'
    file_url TEXT,
    parsed_text TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_resumes_user_id ON public.resumes(user_id);
CREATE INDEX IF NOT EXISTS idx_resumes_created_at ON public.resumes(created_at DESC);

ALTER TABLE public.resumes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own resumes"
ON public.resumes
FOR ALL
USING (
    COALESCE(auth.jwt() ->> 'sub', (auth.uid())::text) = user_id
)
WITH CHECK (
    COALESCE(auth.jwt() ->> 'sub', (auth.uid())::text) = user_id
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 2. Resume Analyses Table (Multi-factor AI scores, gaps, recommendations)
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.resume_analyses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id TEXT NOT NULL,                         -- Verified Firebase UID
    resume_id UUID REFERENCES public.resumes(id) ON DELETE SET NULL,
    role TEXT NOT NULL DEFAULT 'Software Developer',
    company TEXT NOT NULL DEFAULT 'Google',
    industry TEXT NOT NULL DEFAULT 'Technology & Software',
    ats_score NUMERIC DEFAULT 0,
    technical_score NUMERIC DEFAULT 0,
    readability_score NUMERIC DEFAULT 0,
    project_strength_score NUMERIC DEFAULT 0,
    keyword_density_score NUMERIC DEFAULT 0,
    employability_score NUMERIC DEFAULT 0,
    overall_score NUMERIC DEFAULT 0,
    matching_skills JSONB DEFAULT '[]'::jsonb,
    missing_skills JSONB DEFAULT '[]'::jsonb,
    weak_areas JSONB DEFAULT '[]'::jsonb,
    strength_areas JSONB DEFAULT '[]'::jsonb,
    career_risk JSONB DEFAULT '{}'::jsonb,
    placement_readiness JSONB DEFAULT '{}'::jsonb,
    full_score_details JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_analyses_user_id ON public.resume_analyses(user_id);
CREATE INDEX IF NOT EXISTS idx_analyses_created_at ON public.resume_analyses(created_at DESC);

ALTER TABLE public.resume_analyses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own analyses"
ON public.resume_analyses
FOR ALL
USING (
    COALESCE(auth.jwt() ->> 'sub', (auth.uid())::text) = user_id
)
WITH CHECK (
    COALESCE(auth.jwt() ->> 'sub', (auth.uid())::text) = user_id
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 3. Resume Builder Data (Saved & edited resumes from the AI Resume Builder)
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.resume_builder_data (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id TEXT UNIQUE NOT NULL,                  -- Verified Firebase UID (1 active builder profile per user)
    title TEXT DEFAULT 'My Resume',
    template_id TEXT DEFAULT 'modern',
    format_type_id TEXT DEFAULT 'standard',
    font_family TEXT DEFAULT 'inter',
    accent_color TEXT DEFAULT '#1e293b',
    form_data JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_builder_user_id ON public.resume_builder_data(user_id);

ALTER TABLE public.resume_builder_data ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own resume builder data"
ON public.resume_builder_data
FOR ALL
USING (
    COALESCE(auth.jwt() ->> 'sub', (auth.uid())::text) = user_id
)
WITH CHECK (
    COALESCE(auth.jwt() ->> 'sub', (auth.uid())::text) = user_id
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 4. Resume Versions (Historical audit trail & ATS progress tracking)
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.resume_versions (
    id TEXT PRIMARY KEY,                           -- formatted as <user_id>_v<version>
    user_id TEXT NOT NULL,
    version_number INTEGER NOT NULL,
    ats_score NUMERIC DEFAULT 0,
    employability_score NUMERIC DEFAULT 0,
    skill_count INTEGER DEFAULT 0,
    improvements JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_versions_user_id ON public.resume_versions(user_id);

ALTER TABLE public.resume_versions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own resume versions"
ON public.resume_versions
FOR ALL
USING (
    COALESCE(auth.jwt() ->> 'sub', (auth.uid())::text) = user_id
)
WITH CHECK (
    COALESCE(auth.jwt() ->> 'sub', (auth.uid())::text) = user_id
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 5. Roadmaps Table (Personalized 30/60/90-day learning tasks & completion)
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.roadmaps (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id TEXT UNIQUE NOT NULL,                  -- Verified Firebase UID
    role TEXT NOT NULL DEFAULT 'Software Developer',
    duration INTEGER NOT NULL DEFAULT 90,
    completion_percentage NUMERIC DEFAULT 0,
    tasks JSONB NOT NULL DEFAULT '[]'::jsonb,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_roadmaps_user_id ON public.roadmaps(user_id);

ALTER TABLE public.roadmaps ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own roadmaps"
ON public.roadmaps
FOR ALL
USING (
    COALESCE(auth.jwt() ->> 'sub', (auth.uid())::text) = user_id
)
WITH CHECK (
    COALESCE(auth.jwt() ->> 'sub', (auth.uid())::text) = user_id
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 6. User Skills Table (Confirmed matching skills & missing skills per role)
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.user_skills (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id TEXT NOT NULL,                         -- Verified Firebase UID
    role TEXT NOT NULL DEFAULT 'Software Developer',
    matching_skills JSONB DEFAULT '[]'::jsonb,
    missing_skills JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT user_skills_user_role_key UNIQUE (user_id, role)
);

CREATE INDEX IF NOT EXISTS idx_user_skills_user_id ON public.user_skills(user_id);
CREATE INDEX IF NOT EXISTS idx_user_skills_role ON public.user_skills(user_id, role);

ALTER TABLE public.user_skills ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own skills"
ON public.user_skills
FOR ALL
USING (
    COALESCE(auth.jwt() ->> 'sub', (auth.uid())::text) = user_id
)
WITH CHECK (
    COALESCE(auth.jwt() ->> 'sub', (auth.uid())::text) = user_id
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 7. Interview Prep History Table (Practice responses & AI evaluation)
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.interview_prep_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id TEXT NOT NULL,
    question_id TEXT,
    question_text TEXT,
    category TEXT,
    difficulty TEXT,
    user_answer TEXT,
    ai_feedback TEXT,
    score NUMERIC,
    completed_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_interview_user_id ON public.interview_prep_history(user_id);
CREATE INDEX IF NOT EXISTS idx_interview_completed_at ON public.interview_prep_history(completed_at DESC);

ALTER TABLE public.interview_prep_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own interview history"
ON public.interview_prep_history
FOR ALL
USING (
    COALESCE(auth.jwt() ->> 'sub', (auth.uid())::text) = user_id
)
WITH CHECK (
    COALESCE(auth.jwt() ->> 'sub', (auth.uid())::text) = user_id
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 8. Profiles & User Profiles Table (Name, target role, target company)
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.profiles (
    user_id TEXT PRIMARY KEY,                      -- Verified Firebase UID
    name TEXT,
    email TEXT,
    target_role TEXT DEFAULT 'Software Developer',
    target_company TEXT DEFAULT 'Google',
    target_industry TEXT DEFAULT 'Technology & Software',
    dream_job TEXT DEFAULT 'Software Developer',
    level INTEGER DEFAULT 1,
    exp_points INTEGER DEFAULT 100,
    learning_streak INTEGER DEFAULT 1,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own profile"
ON public.profiles
FOR ALL
USING (
    COALESCE(auth.jwt() ->> 'sub', (auth.uid())::text) = user_id
)
WITH CHECK (
    COALESCE(auth.jwt() ->> 'sub', (auth.uid())::text) = user_id
);

-- Also create user_profiles for full backward compatibility
CREATE TABLE IF NOT EXISTS public.user_profiles (
    user_id TEXT PRIMARY KEY,                      -- Verified Firebase UID
    name TEXT,
    email TEXT,
    dream_job TEXT DEFAULT 'Software Developer',
    target_company TEXT DEFAULT 'Google',
    target_industry TEXT DEFAULT 'Technology & Software',
    level INTEGER DEFAULT 1,
    exp_points INTEGER DEFAULT 100,
    learning_streak INTEGER DEFAULT 1,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own user profile"
ON public.user_profiles
FOR ALL
USING (
    COALESCE(auth.jwt() ->> 'sub', (auth.uid())::text) = user_id
)
WITH CHECK (
    COALESCE(auth.jwt() ->> 'sub', (auth.uid())::text) = user_id
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 9. Supabase Storage Bucket Setup & Security for 'resumes'
-- ─────────────────────────────────────────────────────────────────────────────
-- Create bucket 'resumes' if it doesn't already exist (private)
INSERT INTO storage.buckets (id, name, public)
VALUES ('resumes', 'resumes', false)
ON CONFLICT (id) DO UPDATE SET public = false;

-- Allow users to upload files only to their own user_id directory
CREATE POLICY "Users can upload own resume file"
ON storage.objects
FOR INSERT
WITH CHECK (
    bucket_id = 'resumes' AND
    (storage.foldername(name))[1] = COALESCE(auth.jwt() ->> 'sub', (auth.uid())::text)
);

-- Allow users to view and download only their own resume files
CREATE POLICY "Users can read own resume file"
ON storage.objects
FOR SELECT
USING (
    bucket_id = 'resumes' AND
    (storage.foldername(name))[1] = COALESCE(auth.jwt() ->> 'sub', (auth.uid())::text)
);

-- Allow users to delete their own resume files
CREATE POLICY "Users can delete own resume file"
ON storage.objects
FOR DELETE
USING (
    bucket_id = 'resumes' AND
    (storage.foldername(name))[1] = COALESCE(auth.jwt() ->> 'sub', (auth.uid())::text)
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 10. AI Mentor Chat History (Persistent chat session per user)
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.mentor_chat_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id TEXT NOT NULL,                         -- Verified Firebase UID
    role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_mentor_chat_user_id ON public.mentor_chat_history(user_id);
CREATE INDEX IF NOT EXISTS idx_mentor_chat_created_at ON public.mentor_chat_history(created_at ASC);

ALTER TABLE public.mentor_chat_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own mentor chat history"
ON public.mentor_chat_history
FOR ALL
USING (
    COALESCE(auth.jwt() ->> 'sub', (auth.uid())::text) = user_id
)
WITH CHECK (
    COALESCE(auth.jwt() ->> 'sub', (auth.uid())::text) = user_id
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 11. User Progress & Gamification (XP, Streak, Level, Badges)
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.user_progress (
    user_id TEXT PRIMARY KEY,                      -- Verified Firebase UID
    level INTEGER DEFAULT 1,
    exp_points INTEGER DEFAULT 0,
    learning_streak INTEGER DEFAULT 1,
    badges JSONB DEFAULT '[]'::jsonb,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own progress"
ON public.user_progress
FOR ALL
USING (
    COALESCE(auth.jwt() ->> 'sub', (auth.uid())::text) = user_id
)
WITH CHECK (
    COALESCE(auth.jwt() ->> 'sub', (auth.uid())::text) = user_id
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 12. Admin Users Table (Authorized administrator identities)
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.admin_users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id TEXT UNIQUE NOT NULL,                  -- Verified Firebase UID
    email TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow authenticated read on admin_users"
ON public.admin_users
FOR SELECT
USING (true);

-- ─────────────────────────────────────────────────────────────────────────────
-- 13. Content Tables (Global data: Job Roles, Companies, Questions)
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.job_roles (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    category TEXT,
    required_skills JSONB DEFAULT '[]'::jsonb,
    preferred_skills JSONB DEFAULT '[]'::jsonb,
    salary_range TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.job_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read on job_roles" ON public.job_roles FOR SELECT USING (true);

CREATE TABLE IF NOT EXISTS public.companies (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    industry TEXT,
    difficulty TEXT,
    tech_stack JSONB DEFAULT '[]'::jsonb,
    rounds JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read on companies" ON public.companies FOR SELECT USING (true);

CREATE TABLE IF NOT EXISTS public.interview_questions (
    id TEXT PRIMARY KEY,
    question TEXT NOT NULL,
    category TEXT NOT NULL,
    difficulty TEXT NOT NULL,
    answer TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.interview_questions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read on interview_questions" ON public.interview_questions FOR SELECT USING (true);

CREATE TABLE IF NOT EXISTS public.learning_resources (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    category TEXT,
    url TEXT,
    provider TEXT,
    difficulty TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.learning_resources ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read on learning_resources" ON public.learning_resources FOR SELECT USING (true);

