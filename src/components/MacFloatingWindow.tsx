import React, { useRef, useState, useCallback, useEffect } from 'react';
import { useWindowManager, MODULE_REGISTRY, type WindowInstance } from '../context/WindowManagerContext';
import { useApp } from '../context/AppContext';

interface MacFloatingWindowProps {
  window: WindowInstance;
  children: React.ReactNode;
}

export default function MacFloatingWindow({ window: win, children }: MacFloatingWindowProps) {
  const { 
    activeWindowId, 
    focusWindow, 
    closeWindow, 
    minimizeWindow, 
    maximizeWindow, 
    updateWindowBounds 
  } = useWindowManager();

  const { darkMode } = useApp();
  const isActive = activeWindowId === win.id;

  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [hoveredButton, setHoveredButton] = useState<'red' | 'yellow' | 'green' | null>(null);

  const windowRef = useRef<HTMLDivElement>(null);
  const dragStartRef = useRef<{ startX: number; startY: number; initX: number; initY: number } | null>(null);
  const resizeStartRef = useRef<{ 
    direction: string; 
    startX: number; 
    startY: number; 
    initX: number; 
    initY: number; 
    initW: number; 
    initH: number 
  } | null>(null);

  // ── Dragging logic ───────────────────────────────────────────────────────────
  const handleTitleBarPointerDown = (e: React.PointerEvent) => {
    // Left-click only, not on controls
    if (e.button !== 0 || win.isMaximized) return;
    focusWindow(win.id);

    setIsDragging(true);
    dragStartRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      initX: win.x,
      initY: win.y,
    };

    e.preventDefault();
  };

  // ── Resizing logic ───────────────────────────────────────────────────────────
  const handleResizePointerDown = (direction: string, e: React.PointerEvent) => {
    if (e.button !== 0 || win.isMaximized) return;
    focusWindow(win.id);
    e.stopPropagation();
    e.preventDefault();

    setIsResizing(true);
    resizeStartRef.current = {
      direction,
      startX: e.clientX,
      startY: e.clientY,
      initX: win.x,
      initY: win.y,
      initW: win.width,
      initH: win.height,
    };
  };

  // Window pointer listeners for smooth dragging and resizing
  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      // Dragging
      if (isDragging && dragStartRef.current) {
        const dx = e.clientX - dragStartRef.current.startX;
        const dy = e.clientY - dragStartRef.current.startY;

        const viewportW = window.innerWidth;
        const viewportH = window.innerHeight;

        const nextX = Math.max(-win.width + 120, Math.min(viewportW - 80, dragStartRef.current.initX + dx));
        const nextY = Math.max(0, Math.min(viewportH - 60, dragStartRef.current.initY + dy));

        updateWindowBounds(win.id, { x: nextX, y: nextY });
      }

      // Resizing
      if (isResizing && resizeStartRef.current) {
        const { direction, startX, startY, initX, initY, initW, initH } = resizeStartRef.current;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;

        let nextX = initX;
        let nextY = initY;
        let nextW = initW;
        let nextH = initH;

        if (direction.includes('e')) nextW = Math.max(win.minWidth, initW + dx);
        if (direction.includes('s')) nextH = Math.max(win.minHeight, initH + dy);
        if (direction.includes('w')) {
          const possibleW = initW - dx;
          if (possibleW >= win.minWidth) {
            nextW = possibleW;
            nextX = initX + dx;
          }
        }
        if (direction.includes('n')) {
          const possibleH = initH - dy;
          if (possibleH >= win.minHeight) {
            nextH = possibleH;
            nextY = initY + dy;
          }
        }

        updateWindowBounds(win.id, { x: nextX, y: nextY, width: nextW, height: nextH });
      }
    };

    const handlePointerUp = () => {
      setIsDragging(false);
      setIsResizing(false);
      dragStartRef.current = null;
      resizeStartRef.current = null;
    };

    if (isDragging || isResizing) {
      document.addEventListener('pointermove', handlePointerMove);
      document.addEventListener('pointerup', handlePointerUp);
      document.addEventListener('pointercancel', handlePointerUp);
    }

    return () => {
      document.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerup', handlePointerUp);
      document.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [isDragging, isResizing, win.id, win.minWidth, win.minHeight, win.width, updateWindowBounds]);

  const meta = MODULE_REGISTRY[win.moduleId];
  const ModuleIcon = meta?.icon;

  return (
    <div
      ref={windowRef}
      onPointerDown={() => focusWindow(win.id)}
      style={{
        position: 'fixed',
        left: `${win.x}px`,
        top: `${win.y}px`,
        width: `${win.width}px`,
        height: `${win.height}px`,
        zIndex: win.zIndex,
      }}
      className={`flex flex-col rounded-2xl overflow-hidden transition-shadow select-none group/window ${
        win.isMaximized ? 'rounded-none !top-0 !left-0 !w-full !h-[calc(100vh-70px)]' : ''
      } ${
        isActive 
          ? 'border border-white/20 shadow-[0_25px_65px_-10px_rgba(0,0,0,0.85)] ring-1 ring-white/10' 
          : 'border border-white/10 shadow-[0_15px_35px_-10px_rgba(0,0,0,0.5)] opacity-[0.96] hover:opacity-100'
      } ${
        darkMode ? 'bg-dark-900/90 backdrop-blur-3xl' : 'bg-white/90 backdrop-blur-3xl'
      }`}
    >
      {/* ── macOS Title Bar ─────────────────────────────────────────────────── */}
      <div
        onPointerDown={handleTitleBarPointerDown}
        onDoubleClick={() => maximizeWindow(win.id)}
        className={`h-11 px-4 flex items-center justify-between border-b relative cursor-grab active:cursor-grabbing flex-shrink-0 transition-colors ${
          isActive 
            ? (darkMode ? 'bg-slate-800/80 border-white/10' : 'bg-slate-100/90 border-slate-200/80')
            : (darkMode ? 'bg-slate-900/70 border-white/5' : 'bg-slate-200/60 border-slate-300/60')
        }`}
        style={{
          boxShadow: 'inset 0 1px 1px rgba(255, 255, 255, 0.15)',
        }}
      >
        {/* Left: macOS Traffic-Light Window Controls */}
        <div 
          className="flex items-center gap-2 group/traffic flex-shrink-0 z-20"
          onPointerDown={(e) => e.stopPropagation()}
        >
          {/* 🔴 RED: Close Window */}
          <div className="relative">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                closeWindow(win.id);
              }}
              onMouseEnter={() => setHoveredButton('red')}
              onMouseLeave={() => setHoveredButton(null)}
              aria-label="Close window"
              className="w-3 h-3 rounded-full flex items-center justify-center transition-all transform hover:scale-110 active:scale-95"
              style={{
                backgroundColor: '#FF5F57',
                border: '1px solid #E0443E',
                boxShadow: 'inset 0 1px 1px rgba(255, 255, 255, 0.5), 0 1px 2px rgba(0,0,0,0.2)',
              }}
            >
              <svg 
                viewBox="0 0 12 12" 
                className="w-2 h-2 text-[#4d0000] opacity-0 group-hover/traffic:opacity-100 transition-opacity duration-150 pointer-events-none" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="1.8" 
                strokeLinecap="round"
              >
                <path d="M3.2 3.2L8.8 8.8M8.8 3.2L3.2 8.8" />
              </svg>
            </button>
            {hoveredButton === 'red' && (
              <div className="absolute top-full left-0 mt-1.5 px-2 py-0.5 rounded text-[10px] font-medium bg-slate-900 text-slate-200 border border-white/10 shadow-lg whitespace-nowrap z-50 pointer-events-none">
                Close Window
              </div>
            )}
          </div>

          {/* 🟡 YELLOW: Minimize Window */}
          <div className="relative">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                minimizeWindow(win.id);
              }}
              onMouseEnter={() => setHoveredButton('yellow')}
              onMouseLeave={() => setHoveredButton(null)}
              aria-label="Minimize window"
              className="w-3 h-3 rounded-full flex items-center justify-center transition-all transform hover:scale-110 active:scale-95"
              style={{
                backgroundColor: '#FEBC2E',
                border: '1px solid #DFA123',
                boxShadow: 'inset 0 1px 1px rgba(255, 255, 255, 0.5), 0 1px 2px rgba(0,0,0,0.2)',
              }}
            >
              <svg 
                viewBox="0 0 12 12" 
                className="w-2 h-2 text-[#5d3f00] opacity-0 group-hover/traffic:opacity-100 transition-opacity duration-150 pointer-events-none" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2" 
                strokeLinecap="round"
              >
                <path d="M2.5 6h7" />
              </svg>
            </button>
            {hoveredButton === 'yellow' && (
              <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1.5 px-2 py-0.5 rounded text-[10px] font-medium bg-slate-900 text-slate-200 border border-white/10 shadow-lg whitespace-nowrap z-50 pointer-events-none">
                Minimize to Dock
              </div>
            )}
          </div>

          {/* 🟢 GREEN: Maximize / Restore Window */}
          <div className="relative">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                maximizeWindow(win.id);
              }}
              onMouseEnter={() => setHoveredButton('green')}
              onMouseLeave={() => setHoveredButton(null)}
              aria-label={win.isMaximized ? "Restore window size" : "Maximize window"}
              className="w-3 h-3 rounded-full flex items-center justify-center transition-all transform hover:scale-110 active:scale-95"
              style={{
                backgroundColor: '#28C840',
                border: '1px solid #1BAC2C',
                boxShadow: 'inset 0 1px 1px rgba(255, 255, 255, 0.5), 0 1px 2px rgba(0,0,0,0.2)',
              }}
            >
              {win.isMaximized ? (
                <svg 
                  viewBox="0 0 12 12" 
                  className="w-2 h-2 text-[#004d11] opacity-0 group-hover/traffic:opacity-100 transition-opacity duration-150 pointer-events-none" 
                  fill="none" 
                  stroke="currentColor" 
                  strokeWidth="1.6" 
                  strokeLinecap="round"
                >
                  <path d="M8.5 5.5h-3v-3M3.5 6.5h3v3" />
                </svg>
              ) : (
                <svg 
                  viewBox="0 0 12 12" 
                  className="w-2 h-2 text-[#004d11] opacity-0 group-hover/traffic:opacity-100 transition-opacity duration-150 pointer-events-none" 
                  fill="none" 
                  stroke="currentColor" 
                  strokeWidth="1.6" 
                  strokeLinecap="round"
                >
                  <path d="M7.5 2.5h2v2M4.5 9.5h-2v-2M9.5 2.5L6.5 5.5M2.5 9.5l3-3" />
                </svg>
              )}
            </button>
            {hoveredButton === 'green' && (
              <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1.5 px-2 py-0.5 rounded text-[10px] font-medium bg-slate-900 text-slate-200 border border-white/10 shadow-lg whitespace-nowrap z-50 pointer-events-none">
                {win.isMaximized ? 'Restore Window' : 'Maximize Window'}
              </div>
            )}
          </div>
        </div>

        {/* Center: Title & Icon */}
        <div className="absolute inset-x-16 inset-y-0 flex items-center justify-center pointer-events-none">
          <div className="flex items-center gap-2 max-w-full truncate">
            {ModuleIcon && <ModuleIcon size={14} className={isActive ? 'text-primary-400' : 'text-slate-500'} />}
            <span className={`text-xs font-semibold tracking-wide truncate ${
              isActive 
                ? (darkMode ? 'text-slate-200' : 'text-slate-800') 
                : 'text-slate-400 dark:text-slate-500'
            }`}>
              {win.title}
            </span>
            {win.isMaximized && (
              <span className="px-1.5 py-0.2 rounded text-[8px] font-bold bg-primary-500/15 text-primary-400 border border-primary-500/25">
                MAX
              </span>
            )}
          </div>
        </div>

        {/* Right: Window Status Accent */}
        <div className="flex items-center gap-1.5 flex-shrink-0 z-20">
          <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-emerald-400 animate-pulse' : 'bg-slate-600'}`} />
          <span className="text-[10px] font-mono text-slate-500 hidden sm:inline">
            {Math.round(win.width)}×{Math.round(win.height)}
          </span>
        </div>
      </div>

      {/* ── Window Content Container ────────────────────────────────────────── */}
      <div 
        className="flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-6 custom-scrollbar relative z-10"
        onPointerDown={() => focusWindow(win.id)}
      >
        {children}
      </div>

      {/* ── 8 Resize Handles (disabled when maximized) ────────────────────── */}
      {!win.isMaximized && (
        <>
          {/* Edges */}
          <div 
            onPointerDown={(e) => handleResizePointerDown('n', e)} 
            className="absolute top-0 inset-x-2 h-1.5 cursor-ns-resize hover:bg-primary-500/20 z-30" 
          />
          <div 
            onPointerDown={(e) => handleResizePointerDown('s', e)} 
            className="absolute bottom-0 inset-x-2 h-2 cursor-ns-resize hover:bg-primary-500/20 z-30" 
          />
          <div 
            onPointerDown={(e) => handleResizePointerDown('w', e)} 
            className="absolute left-0 inset-y-2 w-1.5 cursor-ew-resize hover:bg-primary-500/20 z-30" 
          />
          <div 
            onPointerDown={(e) => handleResizePointerDown('e', e)} 
            className="absolute right-0 inset-y-2 w-2 cursor-ew-resize hover:bg-primary-500/20 z-30" 
          />
          {/* Corners */}
          <div 
            onPointerDown={(e) => handleResizePointerDown('nw', e)} 
            className="absolute top-0 left-0 w-3 h-3 cursor-nwse-resize z-40" 
          />
          <div 
            onPointerDown={(e) => handleResizePointerDown('ne', e)} 
            className="absolute top-0 right-0 w-3 h-3 cursor-nesw-resize z-40" 
          />
          <div 
            onPointerDown={(e) => handleResizePointerDown('sw', e)} 
            className="absolute bottom-0 left-0 w-3 h-3 cursor-nesw-resize z-40" 
          />
          <div 
            onPointerDown={(e) => handleResizePointerDown('se', e)} 
            className="absolute bottom-0 right-0 w-4 h-4 cursor-nwse-resize z-40 flex items-end justify-end p-0.5 text-slate-500/40 hover:text-primary-400" 
          >
            {/* macOS corner resize ridges */}
            <svg viewBox="0 0 8 8" className="w-2.5 h-2.5 fill-current">
              <circle cx="6" cy="6" r="1" />
              <circle cx="6" cy="3" r="1" />
              <circle cx="3" cy="6" r="1" />
            </svg>
          </div>
        </>
      )}
    </div>
  );
}
