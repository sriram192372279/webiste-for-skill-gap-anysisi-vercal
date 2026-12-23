import { useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';

export default function AmbientBackground() {
  const { backgroundStyle = 'aurora', activeTheme } = useApp();
  const spotlightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (activeTheme === 'plain') return;
    // Completely disable mouse tracking loop on touch devices / mobile to save CPU and battery
    const isTouch = typeof window !== 'undefined' && (
      'ontouchstart' in window || 
      (navigator.maxTouchPoints && navigator.maxTouchPoints > 0) ||
      window.innerWidth < 768
    );

    if (isTouch) {
      if (spotlightRef.current) {
        spotlightRef.current.style.display = 'none';
      }
      return;
    }

    let animId: number | null = null;
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 3;
    let currX = targetX;
    let currY = targetY;
    let isRunning = false;

    const loop = () => {
      const dx = targetX - currX;
      const dy = targetY - currY;
      currX += dx * 0.12;
      currY += dy * 0.12;

      if (spotlightRef.current) {
        spotlightRef.current.style.transform = `translate3d(${currX - 350}px, ${currY - 350}px, 0)`;
      }

      // Automatically sleep the loop when the cursor stops moving (dx and dy < 0.5px)
      if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
        animId = requestAnimationFrame(loop);
      } else {
        isRunning = false;
        animId = null;
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!isRunning) {
        isRunning = true;
        animId = requestAnimationFrame(loop);
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    
    // Set initial position once
    if (spotlightRef.current) {
      spotlightRef.current.style.transform = `translate3d(${currX - 350}px, ${currY - 350}px, 0)`;
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (animId !== null) cancelAnimationFrame(animId);
    };
  }, [activeTheme]);

  // Plain (unslop) theme: clean solid canvas with zero glowing orbs, grids, or noise
  if (activeTheme === 'plain') {
    return null;
  }

  return (
    <div 
      className={`fixed inset-0 pointer-events-none overflow-hidden z-0 ambient-bg-root bg-mode-${backgroundStyle}`}
      aria-hidden="true"
    >
      {/* 1. Dynamic Cursor Spotlight (Subtle cursor-following ambient light) */}
      <div
        ref={spotlightRef}
        className="ambient-cursor-spotlight will-change-transform"
      />

      {/* 2. Top Cosmic Laser Horizon Beam */}
      <div className="ambient-horizon-beam" />

      {/* 3. Tech Matrix Grid Overlay */}
      {(backgroundStyle === 'aurora' || backgroundStyle === 'cyber-grid') && (
        <div className={`cyber-grid-canvas ${backgroundStyle === 'cyber-grid' ? 'grid-dense' : ''}`} />
      )}

      {/* 4. Deep Space Starfield Twinkle */}
      {backgroundStyle === 'nebula' && (
        <div className="ambient-starfield-canvas" />
      )}

      {/* 5. Fluid Glowing Aurora Orbs */}
      <div className="aurora-orb orb-primary" />
      <div className="aurora-orb orb-secondary" />
      <div className="aurora-orb orb-accent" />
      {backgroundStyle !== 'minimal' && (
        <div className="aurora-orb orb-deep" />
      )}

      {/* 6. Subtle Cyber Scan Line (for cyber-grid mode) */}
      {backgroundStyle === 'cyber-grid' && (
        <div className="cyber-scanner-line" />
      )}

      {/* 7. Micro Noise Film Texture to eliminate color banding */}
      <div className="ambient-noise-texture" />
    </div>
  );
}
