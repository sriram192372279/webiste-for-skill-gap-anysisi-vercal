import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

interface WindowControlsProps {
  className?: string;
}

export default function WindowControls({ className = '' }: WindowControlsProps) {
  const { closeAppView, minimizeApp, toggleFullscreen, isFullscreen, isPseudoFullscreen } = useApp();
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null);

  const isExpanded = isFullscreen || isPseudoFullscreen;

  return (
    <div 
      className={`relative inline-flex items-center gap-2 group/traffic select-none ${className}`}
      role="group"
      aria-label="macOS Window Controls"
    >
      {/* 🔴 RED: Close / Exit View */}
      <div className="relative flex items-center justify-center">
        <button
          type="button"
          onClick={closeAppView}
          onMouseEnter={() => setActiveTooltip('close')}
          onMouseLeave={() => setActiveTooltip(null)}
          onFocus={() => setActiveTooltip('close')}
          onBlur={() => setActiveTooltip(null)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              closeAppView();
            }
          }}
          aria-label="Close or exit view"
          tabIndex={0}
          className="w-3 h-3 rounded-full flex items-center justify-center transition-all duration-150 transform hover:scale-105 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-1 focus-visible:ring-offset-slate-900"
          style={{
            backgroundColor: '#FF5F57',
            border: '1px solid #E0443E',
            boxShadow: 'inset 0 1px 1px rgba(255, 255, 255, 0.45), 0 1px 2px rgba(0, 0, 0, 0.25)',
          }}
        >
          {/* macOS Close Glyph */}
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

        {/* Tooltip */}
        {activeTooltip === 'close' && (
          <div className="absolute top-full left-0 mt-2 px-2 py-1 rounded-md text-[10px] font-medium tracking-wide bg-slate-900/95 text-slate-200 border border-white/10 shadow-xl whitespace-nowrap z-50 pointer-events-none animate-fade-in backdrop-blur-md">
            Close / Exit View
          </div>
        )}
      </div>

      {/* 🟡 YELLOW: Minimize App Content */}
      <div className="relative flex items-center justify-center">
        <button
          type="button"
          onClick={minimizeApp}
          onMouseEnter={() => setActiveTooltip('minimize')}
          onMouseLeave={() => setActiveTooltip(null)}
          onFocus={() => setActiveTooltip('minimize')}
          onBlur={() => setActiveTooltip(null)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              minimizeApp();
            }
          }}
          aria-label="Minimize application view"
          tabIndex={0}
          className="w-3 h-3 rounded-full flex items-center justify-center transition-all duration-150 transform hover:scale-105 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400 focus-visible:ring-offset-1 focus-visible:ring-offset-slate-900"
          style={{
            backgroundColor: '#FEBC2E',
            border: '1px solid #DFA123',
            boxShadow: 'inset 0 1px 1px rgba(255, 255, 255, 0.45), 0 1px 2px rgba(0, 0, 0, 0.25)',
          }}
        >
          {/* macOS Minimize Glyph */}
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

        {/* Tooltip */}
        {activeTooltip === 'minimize' && (
          <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 px-2 py-1 rounded-md text-[10px] font-medium tracking-wide bg-slate-900/95 text-slate-200 border border-white/10 shadow-xl whitespace-nowrap z-50 pointer-events-none animate-fade-in backdrop-blur-md">
            Minimize View
          </div>
        )}
      </div>

      {/* 🟢 GREEN: Fullscreen / Expand Toggle */}
      <div className="relative flex items-center justify-center">
        <button
          type="button"
          onClick={toggleFullscreen}
          onMouseEnter={() => setActiveTooltip('fullscreen')}
          onMouseLeave={() => setActiveTooltip(null)}
          onFocus={() => setActiveTooltip('fullscreen')}
          onBlur={() => setActiveTooltip(null)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              toggleFullscreen();
            }
          }}
          aria-label={isExpanded ? 'Exit full-screen view' : 'Enter full-screen view'}
          tabIndex={0}
          className="w-3 h-3 rounded-full flex items-center justify-center transition-all duration-150 transform hover:scale-105 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-1 focus-visible:ring-offset-slate-900"
          style={{
            backgroundColor: '#28C840',
            border: '1px solid #1BAC2C',
            boxShadow: 'inset 0 1px 1px rgba(255, 255, 255, 0.45), 0 1px 2px rgba(0, 0, 0, 0.25)',
          }}
        >
          {/* macOS Fullscreen Diagonal Arrows Glyph */}
          {isExpanded ? (
            <svg
              viewBox="0 0 12 12"
              className="w-2 h-2 text-[#004d11] opacity-0 group-hover/traffic:opacity-100 transition-opacity duration-150 pointer-events-none"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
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
              strokeLinejoin="round"
            >
              <path d="M7.5 2.5h2v2M4.5 9.5h-2v-2M9.5 2.5L6.5 5.5M2.5 9.5l3-3" />
            </svg>
          )}
        </button>

        {/* Tooltip */}
        {activeTooltip === 'fullscreen' && (
          <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 px-2 py-1 rounded-md text-[10px] font-medium tracking-wide bg-slate-900/95 text-slate-200 border border-white/10 shadow-xl whitespace-nowrap z-50 pointer-events-none animate-fade-in backdrop-blur-md">
            {isExpanded ? 'Exit Fullscreen' : 'Enter Fullscreen'}
          </div>
        )}
      </div>
    </div>
  );
}
