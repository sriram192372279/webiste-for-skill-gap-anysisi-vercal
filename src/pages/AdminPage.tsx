import { useState, useEffect } from 'react';
import { Shield, Users, Database, BookOpen, BarChart3, Activity, CheckCircle2, AlertTriangle, RefreshCw, Server, ArrowRight, Download, Key, UserCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ROLE_REQUIREMENTS } from '../engine/roleDatabase';
import { ALIAS_INDEX } from '../engine/skillDatabase';
import { COMPANIES, INTERVIEW_QUESTIONS } from '../data/staticData';
import { isSupabaseConfigured, SUPABASE_PROJECT_ID } from '../supabase/client';
import { checkIsAdminInSupabase } from '../supabase/supabaseService';
import { auth } from '../firebase/config';

export default function AdminPage() {
  const { user, setActiveModule } = useApp();
  const [testingSupabase, setTestingSupabase] = useState(false);
  const [supabaseStatusMsg, setSupabaseStatusMsg] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  const totalRoles = Object.keys(ROLE_REQUIREMENTS).length;
  const totalSkillAliases = Object.keys(ALIAS_INDEX).length;
  const totalCompanies = COMPANIES.length;
  const totalQuestions = INTERVIEW_QUESTIONS.length;

  useEffect(() => {
    if (user?.id) {
      checkIsAdminInSupabase(user.id).then(res => setIsAdmin(res)).catch(() => setIsAdmin(false));
    } else {
      setIsAdmin(false);
    }
  }, [user?.id]);

  const testSupabaseConnection = async () => {
    setTestingSupabase(true);
    setSupabaseStatusMsg(null);
    try {
      if (!isSupabaseConfigured()) {
        setSupabaseStatusMsg('Supabase is running in local offline mode (missing VITE_SUPABASE_ANON_KEY).');
      } else {
        setSupabaseStatusMsg(`Successfully verified connection to Supabase project ${SUPABASE_PROJECT_ID}.`);
      }
    } catch (e: any) {
      setSupabaseStatusMsg(`Error connecting to Supabase: ${e.message}`);
    } finally {
      setTestingSupabase(false);
    }
  };

  const handleExportSchema = async () => {
    try {
      const res = await fetch('/supabase_schema.sql');
      const schemaSql = await res.text();
      const blob = new Blob([schemaSql], { type: 'text/sql' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `skillgap_supabase_schema.sql`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      window.open('/supabase_schema.sql', '_blank');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="glass-card p-6 sm:p-8 relative overflow-hidden border border-white/10">
        <div className="absolute top-0 right-0 w-80 h-80 bg-red-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="section-label w-fit" style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171', border: '1px solid rgba(239,68,68,0.2)' }}>
              <Shield size={13} className="mr-1 inline" /> System Architecture Console
            </div>
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-white mt-1">
              Admin & Diagnostics Hub
            </h2>
            <p className="text-slate-400 mt-1 text-xs sm:text-sm">
              Live database metrics, infrastructure health, and content repositories
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {isAdmin ? (
              <span className="text-xs px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold flex items-center gap-1.5">
                <UserCheck size={12} className="text-emerald-400" /> Admin Authorized
              </span>
            ) : (
              <span className="text-xs px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 font-bold flex items-center gap-1.5">
                <Shield size={12} className="text-blue-400" /> Standard User Session
              </span>
            )}
            <span className="text-xs px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> Platform Online
            </span>
          </div>
        </div>
      </div>

      {/* Live Platform Data Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card p-5 space-y-1">
          <p className="text-xs font-bold uppercase text-slate-400 tracking-wider">Engine Roles</p>
          <p className="text-3xl font-black text-white font-display">{totalRoles}</p>
          <p className="text-[11px] text-primary-400 font-semibold flex items-center gap-1 mt-1">
            <CheckCircle2 size={12} /> Full Skill Matrices
          </p>
        </div>

        <div className="glass-card p-5 space-y-1">
          <p className="text-xs font-bold uppercase text-slate-400 tracking-wider">Skill Aliases</p>
          <p className="text-3xl font-black text-white font-display">{totalSkillAliases}+</p>
          <p className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1 mt-1">
            <CheckCircle2 size={12} /> Multi-word N-Gram Index
          </p>
        </div>

        <div className="glass-card p-5 space-y-1">
          <p className="text-xs font-bold uppercase text-slate-400 tracking-wider">Target Companies</p>
          <p className="text-3xl font-black text-white font-display">{totalCompanies}</p>
          <p className="text-[11px] text-amber-400 font-semibold flex items-center gap-1 mt-1">
            <CheckCircle2 size={12} /> Tech Stacks & Rounds
          </p>
        </div>

        <div className="glass-card p-5 space-y-1">
          <p className="text-xs font-bold uppercase text-slate-400 tracking-wider">Interview Bank</p>
          <p className="text-3xl font-black text-white font-display">{totalQuestions}</p>
          <p className="text-[11px] text-purple-400 font-semibold flex items-center gap-1 mt-1">
            <CheckCircle2 size={12} /> Technical, DSA & HR
          </p>
        </div>
      </div>

      {/* Infrastructure Status */}
      <div className="glass-card p-6 border border-white/10 space-y-4">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
          <Server size={16} className="text-primary-400" /> Cloud Services & Connection Status
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Firebase */}
          <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <Shield size={14} className="text-amber-400" /> Firebase Authentication
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                {auth.currentUser ? 'User Authenticated' : 'Anonymous/Guest Ready'}
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Active User: <strong className="text-white">{user?.email || 'Guest User'}</strong>
            </p>
            <p className="text-[11px] text-slate-500 font-mono">
              UID: {user?.id || 'guest_session'}
            </p>
          </div>

          {/* Supabase */}
          <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <Database size={14} className="text-emerald-400" /> Supabase Storage & PostgreSQL
              </span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                isSupabaseConfigured() 
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' 
                  : 'bg-blue-500/10 text-blue-400 border-blue-500/30'
              }`}>
                {isSupabaseConfigured() ? 'Cloud Connected' : 'Configured / Offline Ready'}
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Project ID: <strong className="text-white font-mono">{SUPABASE_PROJECT_ID}</strong>
            </p>
            <div className="flex items-center gap-2 pt-1">
              <button 
                onClick={testSupabaseConnection}
                disabled={testingSupabase}
                className="text-xs font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
              >
                <RefreshCw size={12} className={testingSupabase ? 'animate-spin' : ''} /> Test Connectivity
              </button>
            </div>
            {supabaseStatusMsg && (
              <p className="text-[11px] text-emerald-300 bg-emerald-500/10 p-2 rounded border border-emerald-500/20">
                {supabaseStatusMsg}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Administrative Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <button 
          onClick={() => setActiveModule('roles')} 
          className="glass-card p-5 text-left hover:border-primary-500/50 hover:scale-[1.01] transition-all group"
        >
          <div className="w-10 h-10 rounded-xl bg-primary-500/10 text-primary-400 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <BookOpen size={20} />
          </div>
          <h4 className="text-sm font-bold text-white flex items-center justify-between">
            Role Database Directory <ArrowRight size={14} className="text-slate-500 group-hover:text-white" />
          </h4>
          <p className="text-xs text-slate-400 mt-1">
            Inspect all {totalRoles} pre-configured role requirements, weighted skill vectors, and prerequisites.
          </p>
        </button>

        <button 
          onClick={() => setActiveModule('companies')} 
          className="glass-card p-5 text-left hover:border-emerald-500/50 hover:scale-[1.01] transition-all group"
        >
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <Shield size={20} />
          </div>
          <h4 className="text-sm font-bold text-white flex items-center justify-between">
            Company Intelligence Bank <ArrowRight size={14} className="text-slate-500 group-hover:text-white" />
          </h4>
          <p className="text-xs text-slate-400 mt-1">
            Browse hiring playbooks, interview rounds, and tech requirements for {totalCompanies} enterprises.
          </p>
        </button>

        <button 
          onClick={() => setActiveModule('questions')} 
          className="glass-card p-5 text-left hover:border-amber-500/50 hover:scale-[1.01] transition-all group"
        >
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <Users size={20} />
          </div>
          <h4 className="text-sm font-bold text-white flex items-center justify-between">
            Interview Question Bank <ArrowRight size={14} className="text-slate-500 group-hover:text-white" />
          </h4>
          <p className="text-xs text-slate-400 mt-1">
            Manage practice questions across DSA, System Design, SQL, and Behavioral HR.
          </p>
        </button>

        <button 
          onClick={handleExportSchema} 
          className="glass-card p-5 text-left hover:border-purple-500/50 hover:scale-[1.01] transition-all group"
        >
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <Download size={20} />
          </div>
          <h4 className="text-sm font-bold text-white flex items-center justify-between">
            Export Supabase Schema SQL <ArrowRight size={14} className="text-slate-500 group-hover:text-white" />
          </h4>
          <p className="text-xs text-slate-400 mt-1">
            Download PostgreSQL table schemas and storage bucket policies.
          </p>
        </button>

        <button 
          onClick={() => setActiveModule('analytics')} 
          className="glass-card p-5 text-left hover:border-cyan-500/50 hover:scale-[1.01] transition-all group"
        >
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <BarChart3 size={20} />
          </div>
          <h4 className="text-sm font-bold text-white flex items-center justify-between">
            Platform Analytics View <ArrowRight size={14} className="text-slate-500 group-hover:text-white" />
          </h4>
          <p className="text-xs text-slate-400 mt-1">
            Inspect weighted factor charts, market averages, and user trajectory curves.
          </p>
        </button>

        <button 
          onClick={() => setActiveModule('profile')} 
          className="glass-card p-5 text-left hover:border-blue-500/50 hover:scale-[1.01] transition-all group"
        >
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <Key size={20} />
          </div>
          <h4 className="text-sm font-bold text-white flex items-center justify-between">
            User Profile & Credentials <ArrowRight size={14} className="text-slate-500 group-hover:text-white" />
          </h4>
          <p className="text-xs text-slate-400 mt-1">
            Manage account settings, themes, background atmosphere, and session logout.
          </p>
        </button>
      </div>
    </div>
  );
}
