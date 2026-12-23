import { useApp } from '../context/AppContext';
import type { BackgroundStyle } from '../context/AppContext';
import { useWindowManager } from '../context/WindowManagerContext';
import { 
  User, Briefcase, Building2, Edit2, Shield, Bell, Key, LogOut, Palette, Check, 
  Sparkles, Grid, Moon, SunMedium, AppWindow, Database, Cloud, ChevronDown, ChevronUp, 
  Download, Trash2, CheckCircle2, AlertCircle, Save, X 
} from 'lucide-react';
import { useState } from 'react';
import { auth, signOut, sendPasswordResetEmail, updateProfile } from '../firebase/config';
import { isSupabaseConfigured, SUPABASE_PROJECT_ID } from '../supabase/client';
import { ROLE_REQUIREMENTS } from '../engine/roleDatabase';
import { COMPANIES } from '../data/staticData';

const BACKGROUND_STYLES = [
  {
    id: 'aurora' as BackgroundStyle,
    name: 'Cosmic Aurora',
    desc: 'Dynamic floating nebula mesh with cursor spotlight (Most Attractive)',
    badge: 'Popular',
    icon: Sparkles,
  },
  {
    id: 'cyber-grid' as BackgroundStyle,
    name: 'Cyber Matrix Grid',
    desc: 'High-tech coordinate grid with glowing scanlines',
    badge: 'Sci-Fi',
    icon: Grid,
  },
  {
    id: 'nebula' as BackgroundStyle,
    name: 'Deep Space Nebula',
    desc: 'Twinkling starlight particles in a deep cosmic void',
    badge: 'Deep Dark',
    icon: Moon,
  },
  {
    id: 'minimal' as BackgroundStyle,
    name: 'Studio Minimal Glow',
    desc: 'Subtle luxury ambient lighting for focused reading',
    badge: 'Minimal',
    icon: SunMedium,
  },
];

const THEMES = [
  { id: 'default', name: 'Present UI', color1: '#0ea5e9', color2: '#d946ef', desc: 'Original dark glass' },
  { id: 'plain', name: 'Plain', color1: '#0c831f', color2: '#f4f6f8', desc: 'Clean unslop light' },
  { id: 'midnight', name: 'Midnight Blue', color1: '#1e3a8a', color2: '#3b82f6' },
  { id: 'forest', name: 'Emerald Forest', color1: '#064e3b', color2: '#10b981' },
  { id: 'crimson', name: 'Crimson Red', color1: '#7f1d1d', color2: '#ef4444' },
  { id: 'sunset', name: 'Sunset Orange', color1: '#9a3412', color2: '#f97316' },
  { id: 'amethyst', name: 'Amethyst Purple', color1: '#4c1d95', color2: '#8b5cf6' },
  { id: 'ocean', name: 'Deep Ocean', color1: '#083344', color2: '#06b6d4' },
  { id: 'solar', name: 'Solar Flare', color1: '#713f12', color2: '#eab308' },
  { id: 'rose', name: 'Rose Gold', color1: '#881337', color2: '#f43f5e' },
  { id: 'monochrome', name: 'Monochrome', color1: '#171717', color2: '#737373' },
];

export default function ProfilePage() {
  const { 
    user, 
    setUser,
    selectedRole,
    setSelectedRole,
    selectedCompany,
    setSelectedCompany,
    setActiveModule, 
    activeTheme, 
    setActiveTheme, 
    backgroundStyle, 
    setBackgroundStyle,
    multiWindowEnabled,
    setMultiWindowEnabled,
    resumeScore,
    skillGap,
    roadmap
  } = useApp();
  const { openWindow } = useWindowManager();

  const [isEditing, setIsEditing] = useState(false);
  const [nameInput, setNameInput] = useState(user?.name || 'Engineer');
  const [roleInput, setRoleInput] = useState(user?.targetRole || selectedRole || 'Software Developer');
  const [companyInput, setCompanyInput] = useState(user?.targetCompany || selectedCompany || 'Google');
  const [saveSuccess, setSaveSuccess] = useState(false);

  const [activeSetting, setActiveSetting] = useState<'none' | 'privacy' | 'notifications' | 'password'>('none');
  const [resetEmailStatus, setResetEmailStatus] = useState<string | null>(null);
  const [cacheCleared, setCacheCleared] = useState(false);

  const [notifSettings, setNotifSettings] = useState({
    roadmapReminders: true,
    placementAlerts: true,
    weeklyDigest: false,
  });

  const handleSaveProfile = async () => {
    if (user) {
      const updatedUser = {
        ...user,
        name: nameInput.trim() || user.name,
        targetRole: roleInput,
        targetCompany: companyInput,
      };
      setUser(updatedUser);
      setSelectedRole(roleInput);
      setSelectedCompany(companyInput);

      if (auth.currentUser && nameInput.trim()) {
        try {
          await updateProfile(auth.currentUser, { displayName: nameInput.trim() });
        } catch (e) {
          console.warn('Firebase profile update warning:', e);
        }
      }
    }
    setIsEditing(false);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleSendResetEmail = async () => {
    if (!user?.email) {
      setResetEmailStatus('No email address associated with this session.');
      return;
    }
    try {
      await sendPasswordResetEmail(auth, user.email);
      setResetEmailStatus(`Password reset email successfully sent to ${user.email}. Check your inbox!`);
    } catch (err: any) {
      setResetEmailStatus(`Failed to send reset email: ${err.message || 'Unknown error'}`);
    }
  };

  const handleExportUserData = () => {
    const exportData = {
      user,
      selectedRole,
      selectedCompany,
      resumeScore,
      skillGap,
      roadmap,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `skillgap_profile_${user?.id || 'export'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClearCache = () => {
    localStorage.removeItem('skillgap_resume_builder_draft');
    setCacheCleared(true);
    setTimeout(() => setCacheCleared(false), 3000);
  };

  const handleLogout = async () => {
    await signOut(auth);
    setActiveModule('dashboard');
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl mx-auto">
      <div>
        <h2 className="text-2xl font-display font-bold text-white flex items-center gap-2">
          <User className="text-primary-400" /> Account Profile
        </h2>
        <p className="text-slate-400 mt-1">Manage your career profile, appearance, and security credentials.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Avatar & Quick Info */}
        <div className="space-y-6">
          <div className="glass-card p-6 text-center space-y-4">
            <div className="relative w-24 h-24 mx-auto">
              <div className="w-full h-full rounded-full flex items-center justify-center text-3xl font-bold text-white shadow-glow-blue" style={{ background: 'linear-gradient(135deg, var(--theme-primary), var(--theme-secondary))' }}>
                {user?.name?.charAt(0) || 'U'}
              </div>
              <button 
                onClick={() => setIsEditing(!isEditing)}
                className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 hover:text-white hover:bg-slate-700 transition"
                title="Edit Profile"
              >
                <Edit2 size={14} />
              </button>
            </div>
            
            {!isEditing ? (
              <div>
                <h3 className="text-lg font-bold text-white">{user?.name}</h3>
                <p className="text-sm text-slate-400">{user?.email}</p>
                {saveSuccess && (
                  <p className="text-xs text-emerald-400 font-bold mt-1.5 flex items-center justify-center gap-1">
                    <Check size={12} /> Profile updated!
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-2 text-left pt-1">
                <div>
                  <label className="text-[10px] text-slate-400 font-bold uppercase">Display Name</label>
                  <input 
                    type="text" 
                    value={nameInput} 
                    onChange={e => setNameInput(e.target.value)}
                    className="w-full text-xs p-2 rounded-lg bg-white/5 border border-white/10 text-white focus:border-primary-400 outline-none"
                  />
                </div>
                <div className="flex gap-2 pt-1">
                  <button 
                    onClick={handleSaveProfile}
                    className="btn-primary py-1.5 px-3 text-xs font-bold flex-1 flex items-center justify-center gap-1"
                  >
                    <Save size={12} /> Save
                  </button>
                  <button 
                    onClick={() => setIsEditing(false)}
                    className="btn-secondary py-1.5 px-3 text-xs font-bold"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            <div className="flex justify-center gap-2">
              <span className="px-3 py-1 rounded-full bg-primary-500/10 border border-primary-500/20 text-xs font-semibold text-primary-400">
                Lvl {user?.level || 1}
              </span>
              <span className="px-3 py-1 rounded-full bg-accent-500/10 border border-accent-500/20 text-xs font-semibold text-accent-400">
                {user?.expPoints || 0} XP
              </span>
            </div>
          </div>

          <div className="glass-card p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-white/5 pb-2">
              <h4 className="text-sm font-bold text-white">Target Profile</h4>
              <button 
                onClick={() => setIsEditing(true)} 
                className="text-[11px] text-primary-400 hover:text-primary-300 font-bold"
              >
                Change
              </button>
            </div>

            {!isEditing ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-sm">
                  <Briefcase size={16} className="text-slate-500 flex-shrink-0" />
                  <span className="text-slate-300 font-medium">{user?.targetRole || selectedRole || 'Software Developer'}</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Building2 size={16} className="text-slate-500 flex-shrink-0" />
                  <span className="text-slate-300 font-medium">{user?.targetCompany || selectedCompany || 'Google'}</span>
                </div>
              </div>
            ) : (
              <div className="space-y-3 pt-1">
                <div>
                  <label className="text-[10px] text-slate-400 font-bold uppercase">Target Role</label>
                  <select 
                    value={roleInput} 
                    onChange={e => setRoleInput(e.target.value)}
                    className="w-full text-xs p-2 rounded-lg bg-slate-900 border border-white/10 text-white focus:border-primary-400 outline-none mt-1"
                  >
                    {Object.keys(ROLE_REQUIREMENTS).map(r => (
                      <option key={r} value={r} className="bg-slate-900 text-white">{r}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] text-slate-400 font-bold uppercase">Target Company</label>
                  <select 
                    value={companyInput} 
                    onChange={e => setCompanyInput(e.target.value)}
                    className="w-full text-xs p-2 rounded-lg bg-slate-900 border border-white/10 text-white focus:border-primary-400 outline-none mt-1"
                  >
                    {COMPANIES.map(c => (
                      <option key={c.id} value={c.name} className="bg-slate-900 text-white">{c.name}</option>
                    ))}
                  </select>
                </div>

                <button 
                  onClick={handleSaveProfile} 
                  className="btn-primary w-full py-1.5 text-xs font-bold"
                >
                  Apply Career Target
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Details & Settings */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Appearance & Themes */}
          <div className="glass-card p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Palette className="text-primary-400" size={20} />
                Appearance & Themes
              </h3>
            </div>

            <p className="text-sm text-slate-400">
              Choose <strong>Present UI</strong> to keep your original dark glass design, or switch to <strong>Plain</strong> for a minimal light interface inspired by unslop.
            </p>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              {THEMES.map((theme) => {
                const isActive = activeTheme === theme.id;
                return (
                  <button
                    key={theme.id}
                    onClick={() => setActiveTheme(theme.id)}
                    className={`relative p-3 rounded-xl flex flex-col items-center gap-3 transition-all duration-300 border ${
                      isActive 
                        ? 'border-primary-400 bg-white/5 scale-[1.02]' 
                        : 'border-white/5 bg-transparent hover:border-white/20 hover:bg-white/5'
                    }`}
                  >
                    <div
                      className="w-10 h-10 rounded-full border border-black/10"
                      style={{
                        background:
                          theme.id === 'plain'
                            ? 'linear-gradient(135deg, #0c831f 50%, #f4f6f8 50%)'
                            : `linear-gradient(135deg, ${theme.color1}, ${theme.color2})`,
                      }}
                    />
                    <div className="text-center">
                      <span className={`block text-xs font-medium ${isActive ? 'text-white' : 'text-slate-400'}`}>
                        {theme.name}
                      </span>
                      {'desc' in theme && theme.desc && (
                        <span className="block text-[10px] text-slate-500 mt-0.5">{theme.desc}</span>
                      )}
                    </div>
                    {isActive && (
                      <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-primary-500 flex items-center justify-center">
                        <Check size={10} className="text-white font-bold" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Background Experience & Atmosphere */}
          <div className="glass-card p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Sparkles className="text-secondary-400" size={20} />
                  Background Experience & Atmosphere
                </h3>
                <p className="text-xs text-slate-400 mt-1">Select the visual ambience and motion effect for your experience.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {BACKGROUND_STYLES.map((bg) => {
                const isSelected = backgroundStyle === bg.id;
                const IconComponent = bg.icon;
                return (
                  <button
                    key={bg.id}
                    onClick={() => setBackgroundStyle(bg.id)}
                    className={`p-4 rounded-xl text-left transition-all duration-300 relative border ${
                      isSelected
                        ? 'border-secondary-400 bg-secondary-500/10 shadow-[0_0_25px_rgba(var(--theme-secondary-rgb),0.2)]'
                        : 'border-white/5 bg-white/[0.02] hover:border-white/20 hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2.5">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isSelected ? 'bg-secondary-500 text-white' : 'bg-white/5 text-slate-400'}`}>
                          <IconComponent size={16} />
                        </div>
                        <span className={`text-sm font-semibold ${isSelected ? 'text-white' : 'text-slate-300'}`}>
                          {bg.name}
                        </span>
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isSelected ? 'bg-secondary-500/20 text-secondary-300 border border-secondary-500/40' : 'bg-white/5 text-slate-500'}`}>
                        {bg.badge}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed pl-10.5">
                      {bg.desc}
                    </p>
                    {isSelected && (
                      <div className="absolute bottom-3 right-3 flex items-center gap-1 text-[11px] font-bold text-secondary-400">
                        <Check size={12} /> Active
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Multi-Window Mode Preference */}
          <div className="glass-card p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center border border-primary-500/20 text-primary-400 flex-shrink-0">
                  <AppWindow size={20} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    Multi-Window Mode
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      multiWindowEnabled 
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' 
                        : 'bg-white/5 text-slate-400 border-white/10'
                    }`}>
                      {multiWindowEnabled ? 'ON' : 'OFF'}
                    </span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Switch between floating windows and the classic website layout.
                  </p>
                </div>
              </div>

              {/* Apple-style ON/OFF Toggle Switch */}
              <button
                type="button"
                role="switch"
                aria-checked={multiWindowEnabled}
                aria-label="Toggle Multi-Window Mode"
                onClick={() => {
                  const nextState = !multiWindowEnabled;
                  setMultiWindowEnabled(nextState);
                  if (nextState) {
                    openWindow('profile', 'Settings & Profile');
                  }
                }}
                className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary-500/50 ${
                  multiWindowEnabled ? 'bg-emerald-500' : 'bg-slate-700'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                    multiWindowEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Cloud Architecture Status */}
          <div className="glass-card p-6 space-y-4">
            <h3 className="text-lg font-bold text-white border-b border-white/5 pb-4 mb-2 flex items-center justify-between">
              <span>Cloud Infrastructure</span>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                Hybrid Cloud
              </span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* Firebase Authentication */}
              <div className="p-3.5 rounded-xl bg-slate-900/60 border border-amber-500/20 flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-amber-500/15 text-amber-400 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Shield size={16} />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <p className="text-xs font-bold text-white">Firebase Auth</p>
                    <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-400">Active</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">User Identity & Authentication</p>
                  <p className="text-[10px] text-slate-500 mt-1 font-mono truncate">UID: {user?.id || 'Not signed in'}</p>
                </div>
              </div>

              {/* Supabase Storage & Data */}
              <div className="p-3.5 rounded-xl bg-slate-900/60 border border-emerald-500/20 flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Database size={16} />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <p className="text-xs font-bold text-white">Supabase PostgreSQL</p>
                    <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${
                      isSupabaseConfigured() ? 'bg-emerald-500/20 text-emerald-400' : 'bg-blue-500/20 text-blue-400'
                    }`}>
                      {isSupabaseConfigured() ? 'Connected' : 'Project Linked'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">Resumes, Analyses & Roadmaps</p>
                  <p className="text-[10px] text-slate-500 mt-1 font-mono truncate">Project: {SUPABASE_PROJECT_ID}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Account Settings */}
          <div className="glass-card p-6 space-y-4">
            <h3 className="text-lg font-bold text-white border-b border-white/5 pb-4 mb-2">Account Settings</h3>
            
            <div className="space-y-3">
              {/* Privacy & Security */}
              <div className="rounded-xl border border-white/5 overflow-hidden">
                <button 
                  onClick={() => setActiveSetting(activeSetting === 'privacy' ? 'none' : 'privacy')}
                  className="w-full flex items-center justify-between p-3.5 hover:bg-white/5 transition-all text-left bg-white/[0.02]"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400">
                      <Shield size={16} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">Privacy & Data Management</p>
                      <p className="text-xs text-slate-400">Export your data or clear local browser drafts</p>
                    </div>
                  </div>
                  {activeSetting === 'privacy' ? <ChevronUp size={16} className="text-slate-400" /> : <ChevronRightIcon />}
                </button>

                {activeSetting === 'privacy' && (
                  <div className="p-4 bg-slate-900/40 border-t border-white/5 space-y-3 text-xs">
                    <p className="text-slate-300">
                      Your resume text is parsed in-memory and persisted only under your authenticated account ID in Supabase PostgreSQL.
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button 
                        onClick={handleExportUserData}
                        className="py-2 px-3 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 flex items-center gap-1.5 font-semibold"
                      >
                        <Download size={13} /> Export My Data (JSON)
                      </button>
                      <button 
                        onClick={handleClearCache}
                        className="py-2 px-3 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-300 border border-red-500/20 flex items-center gap-1.5 font-semibold"
                      >
                        <Trash2 size={13} /> Clear Local Drafts
                      </button>
                    </div>
                    {cacheCleared && (
                      <p className="text-[11px] text-green-400 font-bold flex items-center gap-1">
                        <Check size={12} /> Local cache successfully cleared.
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Notifications */}
              <div className="rounded-xl border border-white/5 overflow-hidden">
                <button 
                  onClick={() => setActiveSetting(activeSetting === 'notifications' ? 'none' : 'notifications')}
                  className="w-full flex items-center justify-between p-3.5 hover:bg-white/5 transition-all text-left bg-white/[0.02]"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-400">
                      <Bell size={16} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">Notifications & Alerts</p>
                      <p className="text-xs text-slate-400">Configure learning reminders and job matches</p>
                    </div>
                  </div>
                  {activeSetting === 'notifications' ? <ChevronUp size={16} className="text-slate-400" /> : <ChevronRightIcon />}
                </button>

                {activeSetting === 'notifications' && (
                  <div className="p-4 bg-slate-900/40 border-t border-white/5 space-y-3 text-xs">
                    <label className="flex items-center justify-between cursor-pointer py-1">
                      <span className="text-slate-300">90-Day Roadmap Milestone Reminders</span>
                      <input 
                        type="checkbox" 
                        checked={notifSettings.roadmapReminders} 
                        onChange={e => setNotifSettings(s => ({ ...s, roadmapReminders: e.target.checked }))}
                        className="rounded accent-primary-500 w-4 h-4 cursor-pointer"
                      />
                    </label>
                    <label className="flex items-center justify-between cursor-pointer py-1">
                      <span className="text-slate-300">Target Role & Company Placement Alerts</span>
                      <input 
                        type="checkbox" 
                        checked={notifSettings.placementAlerts} 
                        onChange={e => setNotifSettings(s => ({ ...s, placementAlerts: e.target.checked }))}
                        className="rounded accent-primary-500 w-4 h-4 cursor-pointer"
                      />
                    </label>
                    <label className="flex items-center justify-between cursor-pointer py-1">
                      <span className="text-slate-300">Weekly Skill Gap Progress Digest</span>
                      <input 
                        type="checkbox" 
                        checked={notifSettings.weeklyDigest} 
                        onChange={e => setNotifSettings(s => ({ ...s, weeklyDigest: e.target.checked }))}
                        className="rounded accent-primary-500 w-4 h-4 cursor-pointer"
                      />
                    </label>
                  </div>
                )}
              </div>
              
              {/* Password & Security */}
              <div className="rounded-xl border border-white/5 overflow-hidden">
                <button 
                  onClick={() => setActiveSetting(activeSetting === 'password' ? 'none' : 'password')}
                  className="w-full flex items-center justify-between p-3.5 hover:bg-white/5 transition-all text-left bg-white/[0.02]"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-400">
                      <Key size={16} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">Password & Credentials</p>
                      <p className="text-xs text-slate-400">Update password via Firebase Authentication</p>
                    </div>
                  </div>
                  {activeSetting === 'password' ? <ChevronUp size={16} className="text-slate-400" /> : <ChevronRightIcon />}
                </button>

                {activeSetting === 'password' && (
                  <div className="p-4 bg-slate-900/40 border-t border-white/5 space-y-3 text-xs">
                    {user?.email ? (
                      <>
                        <p className="text-slate-300">
                          Click below to send a secure password reset link to <strong className="text-white">{user.email}</strong>.
                        </p>
                        <button 
                          onClick={handleSendResetEmail}
                          className="btn-primary py-2 px-4 text-xs font-bold"
                        >
                          Send Password Reset Email
                        </button>
                        {resetEmailStatus && (
                          <p className={`p-2.5 rounded-lg border text-xs ${
                            resetEmailStatus.includes('successfully') 
                              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300' 
                              : 'bg-amber-500/10 border-amber-500/20 text-amber-300'
                          }`}>
                            {resetEmailStatus}
                          </p>
                        )}
                      </>
                    ) : (
                      <p className="text-slate-400">
                        You are currently exploring in guest mode. Log in with your email address to manage account password credentials.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
            
            <div className="pt-4 mt-4 border-t border-white/5">
              <button 
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 p-3 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 font-semibold transition-all"
              >
                <LogOut size={16} /> Sign Out
              </button>
            </div>
            
          </div>

        </div>
      </div>
    </div>
  );
}

function ChevronRightIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-500">
      <path d="m9 18 6-6-6-6"/>
    </svg>
  );
}
