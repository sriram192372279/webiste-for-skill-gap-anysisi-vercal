import { useApp } from '../context/AppContext';
import { useWindowManager } from '../context/WindowManagerContext';
import { auth, signOut } from '../firebase/config';
import { Search, ChevronDown, Menu, X, Zap, Settings } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

interface NavbarProps { onMenuToggle: () => void; sidebarOpen: boolean; }

export default function Navbar({ onMenuToggle, sidebarOpen }: NavbarProps) {
  const { user, darkMode, setActiveModule, multiWindowEnabled } = useApp();
  const { openWindow } = useWindowManager();
  const [showProfile, setShowProfile] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setShowProfile(false);
      }
    }
    if (showProfile) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showProfile]);

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 h-16 border-b ${darkMode ? 'border-white/5' : 'border-black/5'}`} style={{ background: darkMode ? 'rgba(10, 15, 25, 0.5)' : 'rgba(255, 255, 255, 0.55)', backdropFilter: 'blur(25px)' }}>
      <div className="flex items-center h-full px-4 gap-3 sm:gap-4">

        {/* Logo & Sidebar Toggle */}
        <button onClick={onMenuToggle} className="flex items-center gap-2.5 flex-shrink-0" title="Toggle Sidebar">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, var(--theme-primary), var(--theme-secondary))' }}>
            <Zap size={16} className="text-white" />
          </div>
          <span className="font-display font-bold text-base sm:text-lg hidden sm:block gradient-text whitespace-nowrap">PDD Final App</span>
        </button>

        {/* Search */}
        <div className="flex-1 max-w-md mx-auto hidden md:flex items-center gap-2 px-4 py-2 rounded-xl" style={{ background: darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)', border: darkMode ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(0,0,0,0.08)' }}>
          <Search size={14} className="text-slate-500" />
          <input className={`bg-transparent text-sm ${darkMode ? 'text-slate-300 placeholder-slate-500' : 'text-slate-800 placeholder-slate-400'} outline-none flex-1`} placeholder="Search modules, skills, companies..." />
          <kbd className={`text-[10px] ${darkMode ? 'text-slate-600 border-slate-700' : 'text-slate-400 border-slate-300'} border rounded px-1.5 py-0.5`}>⌘K</kbd>
        </div>

        <div className="flex items-center gap-2 ml-auto">

          {/* Profile */}
          <div ref={profileRef} className="relative">
            <button className={`flex items-center gap-2 px-3 py-1.5 rounded-xl transition-all ${darkMode ? 'hover:bg-white/5' : 'hover:bg-black/5'}`} onClick={() => setShowProfile(!showProfile)}>
              <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white" style={{ background: 'linear-gradient(135deg, var(--theme-primary), var(--theme-secondary))' }}>
                {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
              <span className={`text-sm font-medium ${darkMode ? 'text-slate-300' : 'text-slate-700'} hidden sm:block`}>
                {user?.name ? user.name.split(' ')[0] : 'User'}
              </span>
              <ChevronDown size={14} className="text-slate-500" />
            </button>

            {/* Profile dropdown */}
            {showProfile && (
              <div className="absolute top-full right-0 mt-2 w-56 glass-card p-2.5 z-50 shadow-2xl animate-fade-in border border-white/10">
                <div className={`px-3 py-2 border-b ${darkMode ? 'border-white/5' : 'border-black/5'} mb-2`}>
                  <p className={`text-sm font-semibold truncate ${darkMode ? 'text-white' : 'text-slate-800'}`}>{user?.name || 'User'}</p>
                  <p className="text-xs text-slate-500 truncate">{user?.email || ''}</p>
                </div>

                <button 
                  onClick={() => { 
                    setActiveModule('profile'); 
                    if (multiWindowEnabled) {
                      openWindow('profile', 'Settings & Profile');
                    }
                    setShowProfile(false); 
                  }}
                  className={`w-full text-left px-3 py-2 text-xs flex items-center gap-2 ${darkMode ? 'text-slate-300 hover:bg-white/5' : 'text-slate-700 hover:bg-black/5'} rounded-lg transition-all`}
                >
                  <Settings size={13} className="text-slate-400" />
                  <span>Settings & Profile</span>
                </button>

                <div className="h-[1px] bg-white/5 my-1" />

                <button 
                  onClick={async () => { 
                    await signOut(auth);
                    setShowProfile(false); 
                  }}
                  className={`w-full text-left px-3 py-2 text-xs text-red-400 rounded-lg ${darkMode ? 'hover:bg-red-500/10' : 'hover:bg-red-500/5'} transition-all font-semibold`}
                >
                  Sign Out
                </button>
              </div>
            )}
          </div>

          {/* Mobile menu */}
          <button onClick={onMenuToggle} className={`md:hidden w-9 h-9 rounded-xl flex items-center justify-center ${darkMode ? 'hover:bg-white/5' : 'hover:bg-black/5'}`}>
            {sidebarOpen ? <X size={16} className="text-slate-400" /> : <Menu size={16} className="text-slate-400" />}
          </button>
        </div>
      </div>
    </header>
  );
}
