import { createClient } from '@supabase/supabase-js';
import { auth } from '../firebase/config';

export const SUPABASE_PROJECT_ID = 'wtrupbohkvyyydvfvpfd';
export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://wtrupbohkvyyydvfvpfd.supabase.co';
export const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind0cnVwYm9oa3Z5eXlkdmZ2cGZkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIxODQyMTEsImV4cCI6MjA5Nzc2MDIxMX0.CfS61cK4t2MaNf4HjxTxO5cbanF0P_VTDsqFt19g7Ls';

// Fallback dummy key prevents @supabase/supabase-js constructor from throwing when unconfigured
const effectiveAnonKey = (SUPABASE_ANON_KEY && SUPABASE_ANON_KEY.trim().length > 10)
  ? SUPABASE_ANON_KEY.trim()
  : 'placeholder-anon-key-configure-in-env';

export const isSupabaseConfigured = (): boolean => {
  return Boolean(
    SUPABASE_ANON_KEY &&
    SUPABASE_ANON_KEY !== 'placeholder-anon-key-configure-in-env' &&
    SUPABASE_ANON_KEY !== 'your_supabase_anon_key_here' &&
    SUPABASE_ANON_KEY.trim().length > 20
  );
};

/**
 * Official Supabase Client with Firebase Third-Party Authentication integration.
 * In accordance with official Supabase documentation:
 * https://supabase.com/docs/guides/auth/third-party/firebase-auth
 * The `accessToken` callback dynamically supplies the current user's Firebase ID token.
 */
export const supabase = createClient(SUPABASE_URL, effectiveAnonKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
  accessToken: async () => {
    try {
      const user = auth.currentUser;
      if (!user) return null;
      return await user.getIdToken(false);
    } catch (e) {
      console.warn('Could not acquire Firebase token for Supabase client:', e);
      return null;
    }
  },
});

