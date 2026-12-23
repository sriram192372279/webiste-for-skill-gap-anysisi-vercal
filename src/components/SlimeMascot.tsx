import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, MessageCircle, Volume2, VolumeX, RotateCw, 
  Move, X, Smile, Zap, RefreshCw, ChevronDown, ChevronUp, Flame
} from 'lucide-react';

export type SlimeExpression = 'default' | 'derp' | 'cool' | 'shocked' | 'wink' | 'dizzy' | 'sparkle';
export type SlimeCorner = 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';

const FUNNY_QUOTES = [
  "Analyzing your resume... Wait, 10 years of experience in React 19?! 😂",
  "I'm 90% water, 10% neural network, and 100% judging your CSS! 💅",
  "Don't worry, even my neural weights are squishy today! 🍮",
  "Boop me again and I'll optimize your LinkedIn profile with 50 buzzwords! ⚡",
  "I may be a pink jelly blob, but I know you should apply for that dream role! 🚀",
  "System Alert: High levels of talent detected in this browser! 💖",
  "Did you know? Slimes have an ATS pass rate of 99.8%! 📈",
  "Poke me again! I make a fantastic career stress ball! 🫧",
  "Currently calculating how many coffees it takes to become a Principal Engineer... ☕",
  "A bug in production is just an unexpected feature with a sense of adventure! 🐛",
  "You're doing great! Even senior devs Google 'how to center a div' every day! 🔍",
  "Be like a slime: flexible, resilient, and slightly glowing in the dark! ✨",
];

const ROASTS = [
  "Your resume lists 'Fast Learner' but you've been on this tab for 30 minutes! 😜",
  "Found 12 TODO comments from 2023 in your code. I promise not to tell HR! 🤫",
  "You know Docker, but can you exit Vim without pulling the power cord? 🔌",
  "Your ATS score is high, but your squishiness score is 0. Let me train you! 🍮",
  "Why practice 500 LeetCode hards when you can just jiggle like me? 🎮",
  "Don't panic! 95% of job requirements are just a Santa wishlist written by recruiters! 🎅",
];

const EXPRESSION_META: Record<SlimeExpression, { label: string; image: string; emoji: string }> = {
  default: { label: 'Smug Smirk', image: '/mascot/slime_default.png', emoji: '😏' },
  derp: { label: 'Googly Derp', image: '/mascot/slime_derp.png', emoji: '🤪' },
  cool: { label: 'Sigma AI Shades', image: '/mascot/slime_cool.png', emoji: '😎' },
  shocked: { label: 'Panic Mode', image: '/mascot/slime_shocked.png', emoji: '😱' },
  wink: { label: 'Sparkly Wink', image: '/mascot/slime_default.png', emoji: '😉' },
  dizzy: { label: 'Dizzy Poked', image: '/mascot/slime_default.png', emoji: '😵' },
  sparkle: { label: 'Starstruck Hype', image: '/mascot/slime_default.png', emoji: '🤩' },
};

export default function SlimeMascot() {
  const [expression, setExpression] = useState<SlimeExpression>('default');
  const [corner, setCorner] = useState<SlimeCorner>('bottom-right');
  const [angle, setAngle] = useState<number>(-12); // Funny tilted peek by default
  const [speech, setSpeech] = useState<string>("Hey! I'm Gloop, your funny AI companion! Boop me! 🫧");
  const [showSpeech, setShowSpeech] = useState<boolean>(true);
  const [showControls, setShowControls] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [minimized, setMinimized] = useState<boolean>(false);
  const [isJiggling, setIsJiggling] = useState<boolean>(false);
  const [pokeCount, setPokeCount] = useState<number>(0);

  const autoSpeechTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Play synthesized bubbly squish sound using Web Audio API
  const playSquish = () => {
    if (!soundEnabled || typeof window === 'undefined') return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      const now = ctx.currentTime;
      
      const startFreq = 260 + Math.random() * 120;
      const endFreq = 420 + Math.random() * 180;
      osc.frequency.setValueAtTime(startFreq, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.06);
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.18);

      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.22);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.22);
    } catch (e) {
      // AudioContext policy
    }
  };

  // Click / Poke handler
  const handlePoke = () => {
    playSquish();
    setIsJiggling(true);
    setTimeout(() => setIsJiggling(false), 650);

    const nextPokes = pokeCount + 1;
    setPokeCount(nextPokes);

    // Dynamic reaction based on poke count
    if (nextPokes % 7 === 0) {
      setExpression('dizzy');
      setSpeech("Whoaaa! Too many pokes! My neural network is spinning! 😵🌀");
      setAngle(angle > 0 ? -25 : 25);
    } else if (nextPokes % 5 === 0) {
      setExpression('cool');
      setSpeech("Calculated that poke with 99.9% precision. Still looking cool! 😎💅");
    } else if (nextPokes % 3 === 0) {
      setExpression('shocked');
      setSpeech("GASP! Right in my gelatinous core! Watch the gradient! 😱💥");
      setAngle(angle === -15 ? 20 : -15);
    } else {
      const expressions: SlimeExpression[] = ['default', 'derp', 'wink', 'sparkle'];
      const randomExpr = expressions[Math.floor(Math.random() * expressions.length)];
      setExpression(randomExpr);
      const randomQuote = FUNNY_QUOTES[Math.floor(Math.random() * FUNNY_QUOTES.length)];
      setSpeech(randomQuote);
    }

    setShowSpeech(true);
  };

  // Cycle angle on demand
  const handleCycleAngle = (e: React.MouseEvent) => {
    e.stopPropagation();
    playSquish();
    const angles = [-35, -20, -10, 0, 12, 25, 45];
    const currentIndex = angles.indexOf(angle);
    const nextAngle = angles[(currentIndex + 1) % angles.length];
    setAngle(nextAngle);
    setSpeech(`Tilted to ${nextAngle}°! Slimes look good at literally every angle! 📐✨`);
    setShowSpeech(true);
  };

  // Give a funny career roast
  const handleRoast = (e: React.MouseEvent) => {
    e.stopPropagation();
    playSquish();
    setExpression('derp');
    const roast = ROASTS[Math.floor(Math.random() * ROASTS.length)];
    setSpeech(roast);
    setShowSpeech(true);
  };

  // Cycle expressions
  const handleCycleExpression = (e: React.MouseEvent) => {
    e.stopPropagation();
    playSquish();
    const exprList: SlimeExpression[] = ['default', 'derp', 'cool', 'shocked', 'wink', 'dizzy', 'sparkle'];
    const idx = exprList.indexOf(expression);
    const nextExpr = exprList[(idx + 1) % exprList.length];
    setExpression(nextExpr);
    setSpeech(`Switched mood to: ${EXPRESSION_META[nextExpr].label}! ${EXPRESSION_META[nextExpr].emoji}`);
    setShowSpeech(true);
  };

  // Corner style positioning
  const cornerStyles: Record<SlimeCorner, string> = {
    'bottom-right': 'bottom-5 right-5 sm:bottom-6 sm:right-6',
    'bottom-left': 'bottom-5 left-5 sm:bottom-6 sm:left-6',
    'top-right': 'top-20 right-5 sm:top-20 sm:right-6',
    'top-left': 'top-20 left-5 sm:top-20 sm:left-6',
  };

  // Speech bubble position relative to corner
  const speechBubbleClasses: Record<SlimeCorner, string> = {
    'bottom-right': 'bottom-full right-0 mb-3 origin-bottom-right',
    'bottom-left': 'bottom-full left-0 mb-3 origin-bottom-left',
    'top-right': 'top-full right-0 mt-3 origin-top-right',
    'top-left': 'top-full left-0 mt-3 origin-top-left',
  };

  return (
    <aside 
      className={`fixed z-[90] select-none transition-all duration-300 ${cornerStyles[corner]}`}
      aria-label="Interactive AI Slime Companion"
    >
      {/* Minimized Floating Dot */}
      {minimized ? (
        <button
          type="button"
          onClick={() => {
            setMinimized(false);
            setShowSpeech(true);
            playSquish();
          }}
          className="group relative p-2 rounded-2xl glass-card border border-primary-500/30 hover:border-primary-400 shadow-2xl flex items-center gap-2 transition-all transform hover:scale-110 active:scale-95"
          title="Wake up Gloop the AI Slime!"
        >
          <div className="w-8 h-8 rounded-full overflow-hidden flex items-center justify-center relative">
            <img 
              src={EXPRESSION_META[expression].image} 
              alt="Slime"
              className="w-full h-full object-contain filter drop-shadow animate-pulse"
            />
          </div>
          <span className="text-xs font-bold text-white pr-1 gradient-text hidden sm:inline">
            Gloop
          </span>
          <span className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-400 rounded-full border-2 border-slate-900 animate-ping" />
        </button>
      ) : (
        <div className="relative flex flex-col items-center">
          
          {/* Comic Speech Bubble */}
          {showSpeech && (
            <div 
              className={`absolute w-64 sm:w-72 glass-card p-3 rounded-2xl border border-white/15 shadow-2xl backdrop-blur-xl animate-fade-in ${speechBubbleClasses[corner]} z-50`}
              style={{
                boxShadow: '0 15px 35px -5px rgba(217, 70, 239, 0.25), 0 8px 16px -4px rgba(0, 0, 0, 0.5)',
              }}
            >
              {/* Top Bar with Name & Dismiss */}
              <div className="flex items-center justify-between border-b border-white/10 pb-1.5 mb-1.5">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm">{EXPRESSION_META[expression].emoji}</span>
                  <span className="text-xs font-bold font-display text-white tracking-wide">
                    Gloop <span className="text-[10px] text-primary-400 font-mono font-normal">v1.0 AI</span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowSpeech(false)}
                  className="p-0.5 rounded text-slate-400 hover:text-white transition"
                  title="Hide speech bubble"
                >
                  <X size={13} />
                </button>
              </div>

              {/* Speech Text */}
              <p className="text-xs text-slate-200 leading-relaxed font-sans font-medium mb-2.5">
                "{speech}"
              </p>

              {/* Interactive Action Pills */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-white/5 text-[10px]">
                <button
                  type="button"
                  onClick={handleRoast}
                  className="flex items-center gap-1 px-2 py-1 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-red-300 border border-red-500/20 font-semibold transition"
                >
                  <Flame size={11} /> Roast Me
                </button>
                <button
                  type="button"
                  onClick={handleCycleExpression}
                  className="flex items-center gap-1 px-2 py-1 rounded-lg bg-secondary-500/15 hover:bg-secondary-500/25 text-secondary-300 border border-secondary-500/20 font-semibold transition"
                >
                  <Smile size={11} /> Face
                </button>
                <button
                  type="button"
                  onClick={handleCycleAngle}
                  className="flex items-center gap-1 px-2 py-1 rounded-lg bg-primary-500/15 hover:bg-primary-500/25 text-primary-300 border border-primary-500/20 font-semibold transition"
                >
                  <RotateCw size={11} /> {angle}°
                </button>
                <button
                  type="button"
                  onClick={() => setShowControls(!showControls)}
                  className="ml-auto text-slate-400 hover:text-white p-1 rounded transition"
                  title="Mascot Controls & Corner Options"
                >
                  {showControls ? <ChevronDown size={13} /> : <ChevronUp size={13} />}
                </button>
              </div>

              {/* Extended Controls Panel */}
              {showControls && (
                <div className="mt-2.5 pt-2.5 border-t border-white/10 space-y-2 animate-fade-in text-xs">
                  {/* Corner Position Picker */}
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-400 font-medium">Corner:</span>
                    <div className="flex gap-1">
                      {(['bottom-right', 'bottom-left', 'top-right', 'top-left'] as SlimeCorner[]).map(c => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => {
                            setCorner(c);
                            playSquish();
                          }}
                          className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-semibold border ${
                            corner === c 
                              ? 'bg-primary-500 text-white border-primary-400' 
                              : 'bg-white/5 text-slate-400 border-white/10 hover:text-white'
                          }`}
                        >
                          {c === 'bottom-right' ? 'BR' : c === 'bottom-left' ? 'BL' : c === 'top-right' ? 'TR' : 'TL'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Sound Toggle & Minimize */}
                  <div className="flex items-center justify-between text-[11px] pt-1 border-t border-white/5">
                    <button
                      type="button"
                      onClick={() => setSoundEnabled(!soundEnabled)}
                      className="flex items-center gap-1 text-slate-400 hover:text-white transition"
                    >
                      {soundEnabled ? <Volume2 size={12} className="text-emerald-400" /> : <VolumeX size={12} className="text-slate-500" />}
                      <span>{soundEnabled ? 'Squish Sound: ON' : 'Sound: OFF'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setMinimized(true)}
                      className="text-slate-400 hover:text-white text-[10px] underline"
                    >
                      Sleep
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Slime Mascot Body & Face Container */}
          <div 
            onClick={handlePoke}
            className={`relative cursor-pointer transition-transform duration-300 group/slime select-none ${
              isJiggling ? 'scale-110' : 'hover:scale-105'
            }`}
            style={{
              transform: `rotate(${angle}deg) ${isJiggling ? 'scale(1.15, 0.85)' : ''}`,
              transformOrigin: 'bottom center',
              filter: 'drop-shadow(0 15px 25px rgba(255, 105, 180, 0.35)) drop-shadow(0 4px 8px rgba(0, 0, 0, 0.6))',
            }}
            title="Poke me for funny AI reactions!"
          >
            {/* Ambient Pink Glow underneath */}
            <div 
              className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-28 h-6 rounded-full blur-md opacity-60 pointer-events-none transition-all duration-300 group-hover/slime:opacity-90"
              style={{ background: 'radial-gradient(ellipse, #ff69b4 0%, transparent 70%)' }}
            />

            {/* Character Base Image */}
            <div className="w-28 h-24 sm:w-32 sm:h-28 relative">
              <img
                src={EXPRESSION_META[expression].image}
                alt={`Funny AI Slime Mascot - ${EXPRESSION_META[expression].label}`}
                className={`w-full h-full object-contain filter drop-shadow select-none transition-all duration-200 ${
                  isJiggling ? 'animate-bounce' : ''
                }`}
                draggable={false}
              />

              {/* Dynamic SVG Expression Overlays for custom moods */}
              {expression === 'wink' && (
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                  {/* Cute wink sparkle over right eye */}
                  <svg viewBox="0 0 100 80" className="w-full h-full absolute inset-0">
                    {/* Wink curve on left eye */}
                    <path d="M30 48 Q37 42 44 48" stroke="#3d0014" strokeWidth="4" strokeLinecap="round" fill="none" />
                    {/* Star sparkle on right eye */}
                    <polygon points="65,38 68,46 76,46 70,50 72,58 65,53 58,58 60,50 54,46 62,46" fill="#ffd700" opacity="0.95" />
                    {/* Tongue poke */}
                    <path d="M48 60 Q52 68 56 60 Z" fill="#ff4d79" stroke="#3d0014" strokeWidth="1.5" />
                  </svg>
                </div>
              )}

              {expression === 'dizzy' && (
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                  {/* Spiral cartoon dizzy eyes */}
                  <svg viewBox="0 0 100 80" className="w-full h-full absolute inset-0 animate-spin" style={{ animationDuration: '4s' }}>
                    <circle cx="36" cy="46" r="10" stroke="#3d0014" strokeWidth="3" fill="#ffe0e9" />
                    <path d="M36 46 m -6, 0 a 6,6 0 1,0 12,0 a 6,6 0 1,0 -12,0" stroke="#3d0014" strokeWidth="2.5" fill="none" />
                    <circle cx="68" cy="48" r="10" stroke="#3d0014" strokeWidth="3" fill="#ffe0e9" />
                    <path d="M68 48 m -6, 0 a 6,6 0 1,0 12,0 a 6,6 0 1,0 -12,0" stroke="#3d0014" strokeWidth="2.5" fill="none" />
                  </svg>
                </div>
              )}

              {expression === 'sparkle' && (
                <div className="absolute inset-0 pointer-events-none">
                  {/* Star eyes */}
                  <svg viewBox="0 0 100 80" className="w-full h-full absolute inset-0">
                    <polygon points="36,36 39,45 48,45 41,50 43,59 36,54 29,59 31,50 24,45 33,45" fill="#ffec3d" stroke="#d48806" strokeWidth="1" />
                    <polygon points="68,38 71,47 80,47 73,52 75,61 68,56 61,61 63,52 56,47 65,47" fill="#ffec3d" stroke="#d48806" strokeWidth="1" />
                    {/* Big happy open mouth */}
                    <path d="M44 58 Q53 70 62 58 Z" fill="#b80036" stroke="#3d0014" strokeWidth="2" />
                    <path d="M47 62 Q53 68 59 62" fill="#ff6b8b" />
                  </svg>
                </div>
              )}
            </div>

            {/* Funny Poke Count Badge */}
            {pokeCount > 0 && (
              <span className="absolute -top-1 -right-1 px-1.5 py-0.5 rounded-full text-[9px] font-black bg-pink-500 text-white shadow-md border border-white/30 animate-pulse">
                {pokeCount}x
              </span>
            )}
          </div>
        </div>
      )}
    </aside>
  );
}
