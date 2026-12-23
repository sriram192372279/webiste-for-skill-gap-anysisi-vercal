import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import {
  LayoutDashboard, FileText, Target, Map, Building2, HelpCircle,
  Briefcase, MessageSquare, Trophy, BarChart3, FileSpreadsheet, ShieldAlert,
  Sparkles, Settings, User, History
} from 'lucide-react';
import { useApp } from './AppContext';

export interface WindowInstance {
  id: string;
  moduleId: string;
  title: string;
  iconName?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  minWidth: number;
  minHeight: number;
  zIndex: number;
  isMinimized: boolean;
  isMaximized: boolean;
  preMaximizedBounds?: { x: number; y: number; width: number; height: number };
}

export interface ModuleMetadata {
  id: string;
  title: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  defaultWidth: number;
  defaultHeight: number;
  minWidth: number;
  minHeight: number;
}

export const MODULE_REGISTRY: Record<string, ModuleMetadata> = {
  dashboard: {
    id: 'dashboard',
    title: 'Dashboard · Career Intelligence',
    icon: LayoutDashboard,
    defaultWidth: 1020,
    defaultHeight: 660,
    minWidth: 420,
    minHeight: 320,
  },
  resume: {
    id: 'resume',
    title: 'Resume Center & ATS Analyzer',
    icon: FileText,
    defaultWidth: 980,
    defaultHeight: 680,
    minWidth: 440,
    minHeight: 360,
  },
  'resume-maker': {
    id: 'resume-maker',
    title: 'AI Resume Builder (Interactive)',
    icon: Sparkles,
    defaultWidth: 1080,
    defaultHeight: 720,
    minWidth: 500,
    minHeight: 400,
  },
  skillgap: {
    id: 'skillgap',
    title: 'Skill Gap Analysis Engine',
    icon: Target,
    defaultWidth: 980,
    defaultHeight: 680,
    minWidth: 440,
    minHeight: 360,
  },
  roadmap: {
    id: 'roadmap',
    title: 'Personalized Learning Roadmap',
    icon: Map,
    defaultWidth: 960,
    defaultHeight: 660,
    minWidth: 440,
    minHeight: 360,
  },
  companies: {
    id: 'companies',
    title: 'Dream Companies Preparation',
    icon: Building2,
    defaultWidth: 980,
    defaultHeight: 680,
    minWidth: 440,
    minHeight: 360,
  },
  questions: {
    id: 'questions',
    title: 'Interview Question Bank',
    icon: HelpCircle,
    defaultWidth: 940,
    defaultHeight: 640,
    minWidth: 420,
    minHeight: 340,
  },
  roles: {
    id: 'roles',
    title: 'Role Intelligence & Benchmarks',
    icon: Briefcase,
    defaultWidth: 920,
    defaultHeight: 620,
    minWidth: 420,
    minHeight: 340,
  },
  mentor: {
    id: 'mentor',
    title: 'AI Career Mentor',
    icon: MessageSquare,
    defaultWidth: 920,
    defaultHeight: 660,
    minWidth: 400,
    minHeight: 360,
  },
  history: {
    id: 'history',
    title: 'Analysis History',
    icon: History,
    defaultWidth: 920,
    defaultHeight: 620,
    minWidth: 420,
    minHeight: 340,
  },
  achievements: {
    id: 'achievements',
    title: 'Career Achievements & XP',
    icon: Trophy,
    defaultWidth: 880,
    defaultHeight: 600,
    minWidth: 400,
    minHeight: 320,
  },
  analytics: {
    id: 'analytics',
    title: 'Analytics & Employability Trends',
    icon: BarChart3,
    defaultWidth: 980,
    defaultHeight: 660,
    minWidth: 440,
    minHeight: 360,
  },
  reports: {
    id: 'reports',
    title: 'Placement Readiness Reports',
    icon: FileSpreadsheet,
    defaultWidth: 900,
    defaultHeight: 620,
    minWidth: 420,
    minHeight: 340,
  },
  admin: {
    id: 'admin',
    title: 'Platform Administration',
    icon: ShieldAlert,
    defaultWidth: 880,
    defaultHeight: 600,
    minWidth: 400,
    minHeight: 320,
  },
  profile: {
    id: 'profile',
    title: 'Settings & Account Profile',
    icon: Settings,
    defaultWidth: 920,
    defaultHeight: 660,
    minWidth: 420,
    minHeight: 360,
  },
  settings: {
    id: 'settings',
    title: 'Settings & Preferences',
    icon: Settings,
    defaultWidth: 920,
    defaultHeight: 660,
    minWidth: 420,
    minHeight: 360,
  },
};

interface WindowManagerContextType {
  windows: WindowInstance[];
  activeWindowId: string | null;
  openWindow: (moduleId: string, customTitle?: string, bounds?: Partial<{ x: number; y: number; width: number; height: number }>) => string;
  closeWindow: (id: string) => void;
  minimizeWindow: (id: string) => void;
  restoreWindow: (id: string) => void;
  maximizeWindow: (id: string) => void;
  focusWindow: (id: string) => void;
  updateWindowBounds: (id: string, bounds: Partial<{ x: number; y: number; width: number; height: number }>) => void;
  minimizeAllWindows: () => void;
  restoreAllWindows: () => void;
  closeAllWindows: () => void;
  isWindowOpen: (moduleId: string) => boolean;
  getWindowByModule: (moduleId: string) => WindowInstance | undefined;
}

const WindowManagerContext = createContext<WindowManagerContextType | null>(null);

export function WindowManagerProvider({ children }: { children: React.ReactNode }) {
  const { setActiveModule, activeModule } = useApp();
  const [windows, setWindows] = useState<WindowInstance[]>([]);
  const [activeWindowId, setActiveWindowId] = useState<string | null>(null);
  const [topZ, setTopZ] = useState<number>(10);

  // Focus a window and bring it to front
  const focusWindow = useCallback((id: string) => {
    setActiveWindowId(id);
    setTopZ(prevZ => {
      const nextZ = prevZ + 1;
      setWindows(curr => {
        const target = curr.find(w => w.id === id);
        if (target) {
          setActiveModule(target.moduleId);
        }
        return curr.map(w => w.id === id ? { ...w, zIndex: nextZ } : w);
      });
      return nextZ;
    });
  }, [setActiveModule]);

  // Open a window (or focus/restore if already exists)
  const openWindow = useCallback((
    moduleId: string, 
    customTitle?: string, 
    customBounds?: Partial<{ x: number; y: number; width: number; height: number }>
  ) => {
    const meta = MODULE_REGISTRY[moduleId] || {
      id: moduleId,
      title: customTitle || 'Application Window',
      icon: LayoutDashboard,
      defaultWidth: 920,
      defaultHeight: 640,
      minWidth: 400,
      minHeight: 300,
    };

    let targetId = '';

    setWindows(prev => {
      // Check if a window for this module is already open
      const existing = prev.find(w => w.moduleId === moduleId);
      if (existing) {
        targetId = existing.id;
        // Restore if minimized
        return prev.map(w => w.id === existing.id ? { ...w, isMinimized: false } : w);
      }

      // Calculate staggered offset for clean natural stacking
      const offset = (prev.length % 7) * 32;
      const viewportW = typeof window !== 'undefined' ? window.innerWidth : 1280;
      const viewportH = typeof window !== 'undefined' ? window.innerHeight : 800;

      // Ensure dimensions fit the screen comfortably
      const width = customBounds?.width || Math.min(meta.defaultWidth, Math.max(380, viewportW - 80));
      const height = customBounds?.height || Math.min(meta.defaultHeight, Math.max(280, viewportH - 140));

      // Center with cascade offset
      const baseX = Math.max(16, Math.floor((viewportW - width) / 2) - 40 + offset);
      const baseY = Math.max(16, Math.floor((viewportH - height) / 2) - 30 + offset);

      const x = customBounds?.x !== undefined ? customBounds.x : Math.min(baseX, viewportW - width - 20);
      const y = customBounds?.y !== undefined ? customBounds.y : Math.min(baseY, viewportH - height - 80);

      const newId = `win-${moduleId}-${Date.now().toString(36)}`;
      targetId = newId;

      const newWindow: WindowInstance = {
        id: newId,
        moduleId,
        title: customTitle || meta.title,
        iconName: moduleId,
        x: Math.max(10, x),
        y: Math.max(10, y),
        width,
        height,
        minWidth: meta.minWidth,
        minHeight: meta.minHeight,
        zIndex: topZ + 1,
        isMinimized: false,
        isMaximized: false,
      };

      return [...prev, newWindow];
    });

    setTopZ(z => z + 1);
    setActiveWindowId(targetId);
    setActiveModule(moduleId);
    return targetId;
  }, [topZ, setActiveModule]);

  // Close specific window
  const closeWindow = useCallback((id: string) => {
    setWindows(prev => {
      const remaining = prev.filter(w => w.id !== id);
      if (activeWindowId === id) {
        const topRemaining = remaining
          .filter(w => !w.isMinimized)
          .sort((a, b) => b.zIndex - a.zIndex)[0];
        setActiveWindowId(topRemaining ? topRemaining.id : null);
        if (topRemaining) {
          setActiveModule(topRemaining.moduleId);
        }
      }
      return remaining;
    });
  }, [activeWindowId, setActiveModule]);

  // Minimize window to dock
  const minimizeWindow = useCallback((id: string) => {
    setWindows(prev => {
      const updated = prev.map(w => w.id === id ? { ...w, isMinimized: true } : w);
      if (activeWindowId === id) {
        const topRemaining = updated
          .filter(w => !w.isMinimized)
          .sort((a, b) => b.zIndex - a.zIndex)[0];
        setActiveWindowId(topRemaining ? topRemaining.id : null);
      }
      return updated;
    });
  }, [activeWindowId]);

  // Restore window from dock
  const restoreWindow = useCallback((id: string) => {
    setTopZ(z => {
      const nextZ = z + 1;
      setWindows(prev => prev.map(w => w.id === id ? { ...w, isMinimized: false, zIndex: nextZ } : w));
      return nextZ;
    });
    setActiveWindowId(id);
  }, []);

  // Maximize / Restore previous geometry
  const maximizeWindow = useCallback((id: string) => {
    setWindows(prev => prev.map(w => {
      if (w.id !== id) return w;

      if (w.isMaximized) {
        // Restore previous geometry
        const prevBounds = w.preMaximizedBounds || { x: 40, y: 30, width: 920, height: 600 };
        return {
          ...w,
          isMaximized: false,
          x: prevBounds.x,
          y: prevBounds.y,
          width: prevBounds.width,
          height: prevBounds.height,
        };
      } else {
        // Maximize within workspace boundaries
        const prevBounds = { x: w.x, y: w.y, width: w.width, height: w.height };
        const workspaceW = typeof window !== 'undefined' ? window.innerWidth : 1280;
        const workspaceH = typeof window !== 'undefined' ? window.innerHeight : 800;
        return {
          ...w,
          isMaximized: true,
          preMaximizedBounds: prevBounds,
          x: 0,
          y: 0,
          width: workspaceW,
          height: workspaceH,
        };
      }
    }));
    focusWindow(id);
  }, [focusWindow]);

  // Update bounds during dragging or resizing
  const updateWindowBounds = useCallback((id: string, bounds: Partial<{ x: number; y: number; width: number; height: number }>) => {
    setWindows(prev => prev.map(w => {
      if (w.id !== id) return w;
      return {
        ...w,
        ...bounds,
        isMaximized: false, // moving or resizing manually breaks maximization
      };
    }));
  }, []);

  // Dock batch actions
  const minimizeAllWindows = useCallback(() => {
    setWindows(prev => prev.map(w => ({ ...w, isMinimized: true })));
    setActiveWindowId(null);
  }, []);

  const restoreAllWindows = useCallback(() => {
    setWindows(prev => prev.map(w => ({ ...w, isMinimized: false })));
  }, []);

  const closeAllWindows = useCallback(() => {
    setWindows([]);
    setActiveWindowId(null);
  }, []);

  const isWindowOpen = useCallback((moduleId: string) => {
    return windows.some(w => w.moduleId === moduleId);
  }, [windows]);

  const getWindowByModule = useCallback((moduleId: string) => {
    return windows.find(w => w.moduleId === moduleId);
  }, [windows]);

  // Initial window: open Dashboard automatically on load if no windows open
  useEffect(() => {
    if (windows.length === 0) {
      // Read initial module from URL or default to dashboard
      const param = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('module') : null;
      const initialMod = param && MODULE_REGISTRY[param] ? param : (activeModule || 'dashboard');
      openWindow(initialMod);
    }
  }, []);

  return (
    <WindowManagerContext.Provider value={{
      windows,
      activeWindowId,
      openWindow,
      closeWindow,
      minimizeWindow,
      restoreWindow,
      maximizeWindow,
      focusWindow,
      updateWindowBounds,
      minimizeAllWindows,
      restoreAllWindows,
      closeAllWindows,
      isWindowOpen,
      getWindowByModule,
    }}>
      {children}
    </WindowManagerContext.Provider>
  );
}

export function useWindowManager() {
  const ctx = useContext(WindowManagerContext);
  if (!ctx) throw new Error('useWindowManager must be used within WindowManagerProvider');
  return ctx;
}
