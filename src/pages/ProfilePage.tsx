import { useApp } from '../context/AppContext';
import { User, Briefcase, Building2, Edit2, Shield, Bell, Key, LogOut, Palette, Check } from 'lucide-react';
import { useState } from 'react';
import { auth, signOut } from '../firebase/config';

const THEMES = [
  { id: 'default', name: 'Default Dark', color1: 'var(--theme-primary)', color2: 'var(--theme-secondary)' },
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
  const { user, setActiveModule, activeTheme, setActiveTheme } = useApp();

  const handleLogout = async () => {
    await signOut(auth);
    setActiveModule('dashboard');
  };

  return (
    <div className="space-y-6 animate-fade-in pb-10 max-w-5xl mx-auto">
      <div>
        <h2 className="text-2xl font-display font-bold text-white flex items-center gap-2">
          <User className="text-primary-400" /> Account Profile
        </h2>
        <p className="text-slate-400 mt-1">Manage your appearance and account settings.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Avatar & Quick Info */}
        <div className="space-y-6">
          <div className="glass-card p-6 text-center space-y-4">
            <div className="relative w-24 h-24 mx-auto">
              <div className="w-full h-full rounded-full flex items-center justify-center text-3xl font-bold text-white shadow-glow-blue" style={{ background: 'linear-gradient(135deg, var(--theme-primary), var(--theme-secondary))' }}>
                {user?.name?.charAt(0) || 'U'}
              </div>
              <button className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 hover:text-white hover:bg-slate-700 transition">
                <Edit2 size={14} />
              </button>
            </div>
            
            <div>
              <h3 className="text-lg font-bold text-white">{user?.name}</h3>
              <p className="text-sm text-slate-400">{user?.email}</p>
            </div>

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
            <h4 className="text-sm font-bold text-white border-b border-white/5 pb-2">Target Profile</h4>
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm">
                <Briefcase size={16} className="text-slate-500" />
                <span className="text-slate-300">{user?.targetRole || 'Not set'}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Building2 size={16} className="text-slate-500" />
                <span className="text-slate-300">{user?.targetCompany || 'Not set'}</span>
              </div>
            </div>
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

            <p className="text-sm text-slate-400">Customize the look and feel of your SkillGap AI dashboard.</p>
            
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
                      className="w-10 h-10 rounded-full shadow-lg"
                      style={{ background: `linear-gradient(135deg, ${theme.color1}, ${theme.color2})` }}
                    />
                    <span className={`text-xs font-medium text-center ${isActive ? 'text-white' : 'text-slate-400'}`}>
                      {theme.name}
                    </span>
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

          {/* Account Settings */}
          <div className="glass-card p-6 space-y-4">
            <h3 className="text-lg font-bold text-white border-b border-white/5 pb-4 mb-4">Account Settings</h3>
            
            <div className="space-y-2">
              <button className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-all text-left">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
                    <Shield size={16} className="text-blue-400" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">Privacy & Security</p>
                    <p className="text-xs text-slate-400">Manage your data and privacy preferences</p>
                  </div>
                </div>
                <ChevronRightIcon />
              </button>

              <button className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-all text-left">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center">
                    <Bell size={16} className="text-purple-400" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">Notifications</p>
                    <p className="text-xs text-slate-400">Choose what updates you want to receive</p>
                  </div>
                </div>
                <ChevronRightIcon />
              </button>
              
              <button className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-all text-left">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center">
                    <Key size={16} className="text-amber-400" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">Password</p>
                    <p className="text-xs text-slate-400">Update your account password</p>
                  </div>
                </div>
                <ChevronRightIcon />
              </button>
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
