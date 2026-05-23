import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Download, 
  RefreshCw, 
  Copy, 
  Check, 
  Palette, 
  Layers, 
  Zap,
  ChevronRight,
  Github,
  Twitter,
  Sun,
  Moon,
  Waves,
  Image,
  Hash,
  Settings,
  X,
  Sparkles,
  Sliders,
  Eye
} from 'lucide-react';
import chroma from 'chroma-js';
import { 
  generateHarmony, 
  downloadColorAsPng, 
  downloadPaletteAsPng, 
  copyColorImageToClipboard,
  HarmonyType 
} from './lib/colorUtils';
import { PaletteCraft } from './components/PaletteCraft';

// High-performance vanilla hex decoding & relative luminance computation
// Bypasses heavy chroma-js parser instantiation on rapid mouse/drag events to eliminate micro-stutters
const fastHexToRgb = (hex: string): [number, number, number] => {
  const clean = hex.replace('#', '');
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return [isNaN(r) ? 17 : r, isNaN(g) ? 255 : g, isNaN(b) ? 170 : b];
  }
  const num = parseInt(clean, 16);
  if (isNaN(num) || clean.length !== 6) {
    return [17, 255, 170];
  }
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
};

const fastIsColorLight = (hex: string): boolean => {
  const [r, g, b] = fastHexToRgb(hex);
  // standard relative luminance coefficients for sRGB (rec. 709)
  const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return luminance > 0.5;
};

// Extremely optimized, high-performance sRGB multiplier for real-time background color adjustments
const fastDarkenColor = (hex: string, factor = 0.77): string => {
  const [r, g, b] = fastHexToRgb(hex);
  const dr = Math.round(r * factor);
  const dg = Math.round(g * factor);
  const db = Math.round(b * factor);
  const toHex = (c: number) => {
    const s = Math.max(0, Math.min(255, c)).toString(16);
    return s.length === 1 ? '0' + s : s;
  };
  return `#${toHex(dr)}${toHex(dg)}${toHex(db)}`;
};

const SingleStar = React.memo(() => {
  const [cycle, setCycle] = useState(0);
  const [coords, setCoords] = useState(() => ({
    left: Math.random() * 100 + '%',
    top: Math.random() * 100 + '%',
    size: Math.random() * 4 + 2, // 2px to 6px
  }));

  // Initial animation has a random delay, subsequent ones loop back instantly in their new home
  const delay = useMemo(() => (cycle === 0 ? Math.random() * 5 : 0), [cycle]);
  const duration = useMemo(() => Math.random() * 3 + 2, [cycle]); // 2s to 5s

  const handleComplete = useCallback(() => {
    setCoords({
      left: Math.random() * 100 + '%',
      top: Math.random() * 100 + '%',
      size: Math.random() * 4 + 2,
    });
    setCycle((prev) => prev + 1);
  }, []);

  return (
    <motion.div
      key={cycle}
      className="absolute rounded-full pointer-events-none"
      style={{
        width: `${coords.size}px`,
        height: `${coords.size}px`,
        left: coords.left,
        top: coords.top,
        backgroundColor: 'var(--selected-color, currentColor)',
        willChange: 'transform, opacity',
      }}
      initial={{ opacity: 0.15, scale: 0.6 }}
      animate={{
        opacity: [0.15, 0.8, 0.15],
        scale: [0.6, 1.3, 0.6],
      }}
      transition={{
        duration: duration,
        delay: delay,
        ease: "easeInOut",
      }}
      onAnimationComplete={handleComplete}
    />
  );
});

const Glitter = React.memo(() => {
  const starIndices = useMemo(() => Array.from({ length: 25 }).map((_, i) => i), []);

  return (
    <motion.div
      key="glitter"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1.5, ease: "easeInOut" }}
      className="absolute inset-0 pointer-events-none overflow-hidden z-[1] select-none"
    >
      {starIndices.map((i) => (
        <SingleStar key={i} />
      ))}
    </motion.div>
  );
});

const FloatingBlobs = React.memo(({ isBgLight }: { isBgLight: boolean }) => {
  const targetOpacity = isBgLight ? 0.7 : 0.5;
  return (
    <motion.div
      key="floating-blobs"
      initial={{ opacity: 0 }}
      animate={{ opacity: targetOpacity }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1.8, ease: "easeInOut" }}
      className="absolute inset-0 pointer-events-none overflow-hidden z-0 select-none"
    >
      <style>{`
        @keyframes blobs-flow {
          0% {
            transform: translate(-30vw, -30vh) scale(0.6);
            opacity: 0;
          }
          15% {
            opacity: var(--blob-max-opacity, 0.4);
          }
          85% {
            opacity: var(--blob-max-opacity, 0.4);
          }
          100% {
            transform: translate(110vw, 110vh) scale(1.4);
            opacity: 0;
          }
        }
        .river-blob {
          position: absolute;
          border-radius: 50%;
          animation: blobs-flow linear infinite;
          will-change: transform, opacity;
          background-color: var(--blob-color, rgba(255,255,255,0.25));
          filter: blur(65px);
        }
      `}</style>
      {[
        { size: 250, delay: '0s', duration: '14s', top: '10%', left: '-5%', opacity: 0.35 },
        { size: 180, delay: '2.5s', duration: '11s', top: '-10%', left: '20%', opacity: 0.25 },
        { size: 300, delay: '5s', duration: '18s', top: '5%', left: '40%', opacity: 0.3 },
        { size: 220, delay: '7s', duration: '13s', top: '-15%', left: '5%', opacity: 0.4 },
        { size: 280, delay: '9s', duration: '16s', top: '25%', left: '-15%', opacity: 0.25 },
        { size: 190, delay: '11.5s', duration: '12s', top: '-5%', left: '30%', opacity: 0.35 },
        { size: 320, delay: '13.5s', duration: '20s', top: '15%', left: '10%', opacity: 0.2 },
        { size: 240, delay: '16s', duration: '15s', top: '-20%', left: '50%', opacity: 0.3 },
      ].map((b, i) => (
        <div
          key={i}
          className="river-blob"
          style={{
            width: `${b.size}px`,
            height: `${b.size}px`,
            left: b.left,
            top: b.top,
            animationDelay: b.delay,
            animationDuration: b.duration,
            '--blob-max-opacity': b.opacity,
          } as React.CSSProperties}
        />
      ))}
    </motion.div>
  );
});

const FlowingRiver = React.memo(({ color, isBgLight }: { color: string; isBgLight: boolean }) => {
  const targetOpacity = isBgLight ? 0.45 : 0.30;
  return (
    <motion.div
      key="flowing-river"
      initial={{ opacity: 0 }}
      animate={{ opacity: targetOpacity }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1.8, ease: "easeInOut" }}
      className="absolute inset-0 pointer-events-none overflow-hidden select-none z-0"
      style={{ '--river-color': color } as React.CSSProperties}
    >
      <motion.div
        className="absolute w-[200%] h-[200%] -top-1/2 -left-1/2"
        style={{
          background: `linear-gradient(45deg, transparent 25%, var(--river-color) 45%, var(--river-color) 55%, transparent 75%)`,
          filter: 'blur(95px)',
          willChange: 'transform'
        }}
        animate={{
          x: ['-12%', '12%'],
          y: ['-6%', '6%'],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          repeatType: "mirror",
          ease: "linear",
        }}
      />
    </motion.div>
  );
});

// Memoized Subcomponents to completely eliminate color picker lag and guarantee readability
const AtmosphereSwitch = React.memo(({
  label,
  description,
  icon: Icon,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  icon: React.ComponentType<any>;
  checked: boolean;
  onChange: () => void;
}) => {
  return (
    <div className="flex items-center justify-between gap-4 p-4 rounded-2xl hover:bg-black/5 dark:hover:bg-white/5 transition-all">
      <div className="flex gap-3">
        <div className="p-2 rounded-xl shrink-0 h-10 w-10 flex items-center justify-center bg-indigo-500/10 text-indigo-500">
          <Icon className="w-5 h-5" />
        </div>
        <div className="space-y-0.5">
          <span className="text-sm font-bold block">{label}</span>
          <span className="text-xs text-slate-500 dark:text-slate-400 block leading-tight">{description}</span>
        </div>
      </div>
      <button
        onClick={onChange}
        className={`w-11 h-6 rounded-full p-1 transition-colors relative flex items-center shrink-0 cursor-pointer ${checked ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-800'}`}
      >
        <motion.div
          className="w-4 h-4 rounded-full bg-white shadow-md pointer-events-none"
          layout
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          style={{ x: checked ? 20 : 0 }}
        />
      </button>
    </div>
  );
});

const Header = React.memo(({
  isDarkMode,
  setIsDarkMode,
  isBgLight,
  showSettings,
  setShowSettings,
  selectedColor,
  currentMode,
  setCurrentMode,
}: {
  isDarkMode: boolean;
  setIsDarkMode: (val: boolean) => void;
  isBgLight: boolean;
  showSettings: boolean;
  setShowSettings: (val: boolean) => void;
  selectedColor: string;
  currentMode: 'colorcraft' | 'palettecraft';
  setCurrentMode: (val: 'colorcraft' | 'palettecraft') => void;
}) => {
  const textRgb = useMemo(() => {
    try {
      return fastHexToRgb(selectedColor);
    } catch (_) {
      return [17, 255, 170];
    }
  }, [selectedColor]);

  return (
    <header className={`border-b backdrop-blur-md sticky top-0 z-50 transition-colors duration-300 ${isBgLight ? 'border-black/10 bg-white/80 text-slate-900' : 'border-white/10 bg-black/40 text-white'}`}>
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setCurrentMode('colorcraft')}
            className="flex items-center gap-2.5 text-left group cursor-pointer"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform shrink-0">
              <Palette className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-extrabold tracking-tight relative cursor-pointer select-none flex items-center">
              {/* Glowing Atmosphere Blur Layer (Behind) */}
              <span 
                className="absolute inset-0 block font-black select-none pointer-events-none blur-[10px] transition-all duration-500"
                style={{
                  color: selectedColor,
                  opacity: currentMode === 'colorcraft' ? (isBgLight ? 0.45 : 0.75) : 0,
                  transform: 'scale(1.02)',
                }}
              >
                ColorCraft
              </span>
              
              {/* Main Interactive Animated Text (In front) */}
              <motion.span 
                className="relative z-10 bg-clip-text text-transparent block font-black transition-all duration-300"
                style={{ 
                  backgroundImage: currentMode === 'colorcraft'
                    ? `linear-gradient(45deg, ${isBgLight ? '#1e293b' : '#ffffff'} 15%, ${selectedColor} 40%, ${selectedColor} 60%, ${isBgLight ? '#1e293b' : '#ffffff'} 85%)`
                    : 'none',
                  color: currentMode === 'colorcraft' ? undefined : (isBgLight ? '#64748b' : '#94a3b8'),
                  backgroundSize: '250% 100%',
                }}
                animate={currentMode === 'colorcraft' ? {
                  backgroundPosition: ['100% 0%', '0% 0%'],
                } : {}}
                transition={{
                  duration: 8,
                  repeat: Infinity,
                  repeatType: "mirror",
                  ease: "linear"
                }}
              >
                ColorCraft
              </motion.span>
            </h1>
          </button>

          {/* Sleek divider bar */}
          <div className={`h-5 w-px ${isBgLight ? 'bg-black/15' : 'bg-white/15'}`} />

          {/* Interactive Bookmark / Switcher for PaletteCraft */}
          <button
            onClick={() => setCurrentMode('palettecraft')}
            className="relative font-bold text-sm tracking-tight select-none cursor-pointer flex items-center group/tab ml-1"
          >
            <span 
              className="absolute inset-x-0 inset-y-1 block font-extrabold select-none pointer-events-none blur-[8px] transition-all duration-500"
              style={{
                color: selectedColor,
                opacity: currentMode === 'palettecraft' ? (isBgLight ? 0.4 : 0.7) : 0,
                transform: 'scale(1.02)',
              }}
            >
              PaletteCraft
            </span>
            <span 
              className={`relative z-10 font-black tracking-tight text-lg py-1 transition-all duration-300 ${
                currentMode === 'palettecraft'
                  ? 'text-indigo-600 dark:text-indigo-400 font-extrabold'
                  : (isBgLight ? 'text-slate-400 hover:text-slate-800' : 'text-slate-500 hover:text-slate-300')
              }`}
            >
              PaletteCraft
            </span>
          </button>
        </div>
        <div className="flex items-center gap-3">
          {/* Theme Toggle */}
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className={`p-2 rounded-xl transition-all active:scale-95 cursor-pointer ${isBgLight ? 'hover:bg-black/5 text-slate-600 hover:text-slate-900' : 'hover:bg-white/5 text-white/70 hover:text-white'}`}
            title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>

          {/* Atmosphere Settings Trigger */}
          <button
            onClick={() => setShowSettings(!showSettings)}
            className={`p-2 rounded-xl transition-all active:scale-95 flex items-center gap-2 cursor-pointer ${showSettings ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : (isBgLight ? 'hover:bg-black/5 text-slate-600 hover:text-slate-900' : 'hover:bg-white/5 text-white/70 hover:text-white')}`}
            title="Toggle Atmosphere Settings"
          >
            <motion.div
              animate={{ rotate: showSettings ? 90 : 0 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15 }}
            >
              <Settings className="w-5 h-5" />
            </motion.div>
            <span className="text-[10px] font-bold hidden sm:inline uppercase tracking-widest">
              Atmosphere
            </span>
          </button>

          <div className={`w-px h-6 mx-1 ${isBgLight ? 'bg-black/10' : 'bg-white/10'}`} />

          <a 
            href="https://github.com/VicRoger27/ColorCraft" 
            target="_blank" 
            rel="noopener noreferrer"
            className={`p-2 rounded-full transition-colors ${isBgLight ? 'hover:bg-black/5 text-slate-600 hover:text-slate-900' : 'hover:bg-white/5 text-white/70 hover:text-white'}`}
          >
            <Github className="w-5 h-5" />
          </a>
        </div>
      </div>
    </header>
  );
});

const CustomHexSection = React.memo(({
  customHex,
  handleHexInputChange,
  isBgLight
}: {
  customHex: string;
  handleHexInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  isBgLight: boolean;
}) => {
  const isValid = chroma.valid('#' + customHex);
  return (
    <section className={`rounded-3xl p-6 space-y-4 transition-colors duration-300 ${isBgLight ? 'bg-white/95 border border-black/10 shadow-lg text-slate-900' : 'bg-slate-950/80 border border-white/10 shadow-xl text-white'}`}>
      <h3 className={`text-sm font-semibold flex items-center gap-2 ${isBgLight ? 'text-slate-900' : 'text-white'}`}>
        <Hash className="w-4 h-4 text-indigo-500" /> Enter Custom Hex
      </h3>
      <div className="relative group">
        <span className={`absolute left-4 top-1/2 -translate-y-1/2 font-mono font-bold text-sm ${isBgLight ? 'text-slate-400' : 'text-white/40'}`}>
          #
        </span>
        <input
          type="text"
          placeholder="6366F1"
          value={customHex.toUpperCase()}
          onChange={handleHexInputChange}
          maxLength={6}
          className={`w-full pl-8 pr-12 py-3 rounded-xl font-mono text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all ${
            isBgLight 
              ? 'bg-slate-100 border-black/10 text-slate-800 placeholder-slate-400 shadow-inner' 
              : 'bg-black/40 border-white/10 text-white placeholder-white/20 shadow-inner'
          }`}
        />
        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center">
          <div 
            className="w-5 h-5 rounded-full border border-black/10 shadow-sm transition-all duration-300"
            style={{ backgroundColor: isValid ? '#' + customHex : 'transparent' }}
          />
        </div>
      </div>
      {customHex.length > 0 && !isValid && (
        <p className="text-xs font-semibold text-red-500">Please enter a valid hex code (e.g. FFF or 6366F1)</p>
      )}
    </section>
  );
});

const ContrastCheckerSection = React.memo(({
  selectedColor,
  isBgLight
}: {
  selectedColor: string;
  isBgLight: boolean;
}) => {
  let contrastWhite = 4.5;
  let contrastDark = 4.5;
  let currentContrast = 4.5;
  const currentBgColor = isBgLight ? '#FFFFFF' : '#020617';
  try {
    contrastWhite = chroma.contrast(selectedColor, '#FFFFFF');
    contrastDark = chroma.contrast(selectedColor, '#020617');
    currentContrast = chroma.contrast(selectedColor, currentBgColor);
  } catch (e) {
    // Fallback
  }

  return (
    <section className={`rounded-3xl p-6 space-y-4 transition-colors duration-300 ${isBgLight ? 'bg-white/95 border border-black/10 shadow-lg text-slate-900' : 'bg-slate-950/80 border border-white/10 shadow-xl text-white'}`}>
      <div className="flex justify-between items-center">
        <h3 className={`text-sm font-semibold flex items-center gap-2 ${isBgLight ? 'text-slate-900' : 'text-white'}`}>
          <Eye className="w-4 h-4 text-indigo-500" /> Contrast Checker
        </h3>
        <span className="text-[9.5px] font-mono font-bold opacity-50 px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-400">
          WCAG 2.1 Standard
        </span>
      </div>

      {/* Main Ratio & Standard Metrics */}
      <div className="flex items-center gap-3">
        <div className={`px-3 py-2.5 rounded-2xl flex flex-col justify-center items-center font-mono w-24 border ${
          isBgLight ? 'bg-slate-100 border-black/5' : 'bg-black/30 border-white/5'
        }`}>
          <span className="text-[8.5px] uppercase font-bold tracking-wider opacity-50">Ratio</span>
          <span className="text-lg font-black text-indigo-500">{currentContrast.toFixed(2)}:1</span>
        </div>

        <div className="flex-1 space-y-1.5">
          <div className="flex justify-between items-center text-xs">
            <span className="font-medium opacity-70">Normal (Small Text)</span>
            <span className={`px-2 py-0.5 rounded-md text-[9px] font-black tracking-wider uppercase border ${
              currentContrast >= 7.0 
                ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' 
                : currentContrast >= 4.5 
                  ? 'bg-teal-500/10 text-teal-500 border-teal-500/20' 
                  : 'bg-rose-500/10 text-rose-500 border-rose-500/20'
            }`}>
              {currentContrast >= 7.0 ? 'AAA Pass' : currentContrast >= 4.5 ? 'AA Pass' : 'Fail'}
            </span>
          </div>
          
          <div className="flex justify-between items-center text-xs">
            <span className="font-medium opacity-70">Large Text & UI Element</span>
            <span className={`px-2 py-0.5 rounded-md text-[9px] font-black tracking-wider uppercase border ${
              currentContrast >= 4.5 
                ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' 
                : currentContrast >= 3.0 
                  ? 'bg-teal-500/10 text-teal-500 border-teal-500/20' 
                  : 'bg-rose-500/10 text-rose-500 border-rose-500/20'
            }`}>
              {currentContrast >= 4.5 ? 'AAA Pass' : currentContrast >= 3.0 ? 'AA Pass' : 'Fail'}
            </span>
          </div>
        </div>
      </div>

      {/* Side-by-side Live text render preview cards */}
      <div className="grid grid-cols-2 gap-2">
        {/* Light Mode Preview */}
        <div 
          className="p-3 rounded-2xl border flex flex-col gap-1.5 transition-all bg-white border-black/10 shadow-sm"
        >
          <div className="flex items-center justify-between opacity-50 font-semibold text-[8px] text-slate-500">
            <span className="uppercase tracking-widest font-mono">
              Light Preview
            </span>
            <span className="font-mono">
              #FFF vs {selectedColor}
            </span>
          </div>

          <div className="space-y-0.5">
            <p 
              className="text-[10px] sm:text-[11px] font-medium leading-relaxed font-sans"
              style={{ color: selectedColor }}
            >
              The quick brown fox jumps over...
            </p>
            <p 
              className="text-xs font-black tracking-tight font-sans"
              style={{ color: selectedColor }}
            >
              Aa PREVIEW
            </p>
          </div>
        </div>

        {/* Dark Mode Preview */}
        <div 
          className="p-3 rounded-2xl border flex flex-col gap-1.5 transition-all bg-slate-950 border-white/5 shadow-sm"
        >
          <div className="flex items-center justify-between opacity-40 font-semibold text-[8px] text-white">
            <span className="uppercase tracking-widest font-mono">
              Dark Preview
            </span>
            <span className="font-mono">
              #0206 vs {selectedColor}
            </span>
          </div>

          <div className="space-y-0.5">
            <p 
              className="text-[10px] sm:text-[11px] font-medium leading-relaxed font-sans"
              style={{ color: selectedColor }}
            >
              The quick brown fox jumps over...
            </p>
            <p 
              className="text-xs font-black tracking-tight font-sans"
              style={{ color: selectedColor }}
            >
              Aa PREVIEW
            </p>
          </div>
        </div>
      </div>

      {/* Side-by-side Dark and Light environment indicators */}
      <div className="grid grid-cols-2 gap-2 text-[9px] font-semibold">
        <div className={`p-2 rounded-xl border flex flex-col items-center justify-center gap-0.5 ${
          isBgLight ? 'bg-black/[0.02] border-black/5' : 'bg-white/[0.02] border-white/5'
        }`}>
          <span className="opacity-45 uppercase font-mono tracking-wider">On Light (#FFF)</span>
          <span className={`font-mono font-black ${contrastWhite >= 4.5 ? 'text-emerald-500 dark:text-emerald-400' : 'text-rose-500 dark:text-rose-400'}`}>
            {contrastWhite.toFixed(1)}:1 — {contrastWhite >= 4.5 ? (contrastWhite >= 7.0 ? 'AAA' : 'AA') : 'Fail'}
          </span>
        </div>

        <div className={`p-2 rounded-xl border flex flex-col items-center justify-center gap-0.5 ${
          isBgLight ? 'bg-black/[0.02] border-black/5' : 'bg-white/[0.02] border-white/5'
        }`}>
          <span className="opacity-45 uppercase font-mono tracking-wider">On Dark (#0206)</span>
          <span className={`font-mono font-black ${contrastDark >= 4.5 ? 'text-emerald-500 dark:text-emerald-400' : 'text-rose-500 dark:text-rose-400'}`}>
            {contrastDark.toFixed(1)}:1 — {contrastDark >= 4.5 ? (contrastDark >= 7.0 ? 'AAA' : 'AA') : 'Fail'}
          </span>
        </div>
      </div>
    </section>
  );
});

const ColorValuesSection = React.memo(({
  selectedColor,
  isBgLight
}: {
  selectedColor: string;
  isBgLight: boolean;
}) => {
  const rgbString = useMemo(() => {
    try {
      return chroma(selectedColor).rgb().join(', ');
    } catch (_) {
      return '';
    }
  }, [selectedColor]);

  const hslString = useMemo(() => {
    try {
      return chroma(selectedColor).hsl().map(v => isNaN(v) ? 0 : Math.round(v)).join(', ');
    } catch (_) {
      return '';
    }
  }, [selectedColor]);

  return (
    <section className={`rounded-3xl p-6 space-y-6 transition-colors duration-300 ${isBgLight ? 'bg-white/95 border border-black/10 shadow-lg text-slate-900' : 'bg-slate-950/80 border border-white/10 shadow-xl text-white'}`}>
      <h3 className={`text-sm font-semibold flex items-center gap-2 ${isBgLight ? 'text-slate-900' : 'text-white'}`}>
        <Layers className="w-4 h-4 text-indigo-500" /> Color Values
      </h3>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <span className={`text-[10px] uppercase font-bold ${isBgLight ? 'text-slate-400' : 'text-white/40'}`}>RGB</span>
          <div className={`px-3 py-2 rounded-lg font-mono text-sm border transition-colors ${isBgLight ? 'bg-slate-100 border-black/10 text-slate-700' : 'bg-black/40 border-white/5 text-white/80'}`}>
            {rgbString}
          </div>
        </div>
        <div className="space-y-1">
          <span className={`text-[10px] uppercase font-bold ${isBgLight ? 'text-slate-400' : 'text-white/40'}`}>HSL</span>
          <div className={`px-3 py-2 rounded-lg font-mono text-sm border transition-colors ${isBgLight ? 'bg-slate-100 border-black/10 text-slate-700' : 'bg-black/40 border-white/5 text-white/80'}`}>
            {hslString}
          </div>
        </div>
      </div>
    </section>
  );
});

const HarmonyGeneratorPanel = React.memo(({
  palette,
  harmonyType,
  setHarmonyType,
  isBgLight,
  setSelectedColor,
  copyToClipboard
}: {
  palette: string[];
  harmonyType: HarmonyType;
  setHarmonyType: (type: HarmonyType) => void;
  isBgLight: boolean;
  setSelectedColor: (color: string) => void;
  copyToClipboard: (color: string) => void;
}) => {
  return (
    <section className={`rounded-[2.5rem] p-6 md:p-8 space-y-6 transition-colors duration-300 ${isBgLight ? 'bg-white/95 border border-black/10 shadow-lg text-slate-900' : 'bg-slate-950/80 border border-white/10 shadow-xl text-white'}`}>
      <div className="flex items-center justify-between">
        <h2 className={`text-sm font-medium uppercase tracking-widest flex items-center gap-2 ${isBgLight ? 'text-slate-500' : 'text-white/60'}`}>
          <Palette className="w-4 h-4 text-indigo-500" /> Harmony Generator
        </h2>
        <button 
          onClick={() => downloadPaletteAsPng(palette, `palette-${harmonyType}.png`)}
          className={`text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer ${isBgLight ? 'text-indigo-600 hover:text-indigo-700' : 'text-indigo-400 hover:text-indigo-300'}`}
        >
          Export Palette <Download className="w-3 h-3" />
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {(['analogous', 'complementary', 'triadic', 'tetradic', 'monochromatic'] as HarmonyType[]).map((type) => (
          <button
            key={type}
            onClick={() => setHarmonyType(type)}
            className={`px-4 py-2 rounded-xl text-xs font-bold capitalize transition-all cursor-pointer ${
              harmonyType === type 
                ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20' 
                : (isBgLight ? 'bg-slate-100 text-slate-600 hover:bg-slate-200' : 'bg-white/5 text-white/60 hover:bg-white/10 hover:text-white')
            }`}
          >
            {type}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <AnimatePresence mode="popLayout">
          {palette.map((color, index) => (
            <motion.div
              key={`${color}-${index}`}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ delay: index * 0.05 }}
              className="group relative"
            >
              <div 
                className="w-full h-48 rounded-2xl shadow-lg transition-transform group-hover:-translate-y-1 cursor-pointer overflow-hidden"
                style={{ backgroundColor: color }}
                onClick={() => setSelectedColor(color)}
              >
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/15 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                  <span className={`text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-black/20 backdrop-blur-md ${chroma(color).luminance() > 0.5 ? 'text-black' : 'text-white'}`}>
                    Apply Base
                  </span>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between px-1">
                <span className={`font-mono text-xs font-bold ${isBgLight ? 'text-slate-600' : 'text-white/60'}`}>{color.toUpperCase()}</span>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    copyToClipboard(color);
                  }}
                  className={`p-1.5 rounded-lg transition-colors cursor-pointer ${isBgLight ? 'hover:bg-slate-100 text-slate-400 hover:text-slate-900' : 'hover:bg-white/10 text-white/40 hover:text-white'}`}
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </section>
  );
});




export default function App() {
  const [selectedColor, setSelectedColor] = useState('#11FFAA');
  const [pickerColor, setPickerColor] = useState('#11FFAA');
  const [copied, setCopied] = useState(false);
  const [copiedImage, setCopiedImage] = useState(false);
  const [harmonyType, setHarmonyType] = useState<HarmonyType>('analogous');
  const [palette, setPalette] = useState<string[]>([]);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [currentMode, setCurrentMode] = useState<'colorcraft' | 'palettecraft'>('colorcraft');
  const [showRiver, setShowRiver] = useState(false);
  const [showRiverWarning, setShowRiverWarning] = useState(false);
  const [showBlobs, setShowBlobs] = useState(false);
  const [showBlobsWarning, setShowBlobsWarning] = useState(false);
  const [showStars, setShowStars] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [hasAcceptedRiverWarning, setHasAcceptedRiverWarning] = useState(() => {
    try {
      return localStorage.getItem('hasAcceptedRiverWarning') === 'true';
    } catch (_) {
      return false;
    }
  });
  const [hasAcceptedBlobsWarning, setHasAcceptedBlobsWarning] = useState(() => {
    try {
      return localStorage.getItem('hasAcceptedBlobsWarning') === 'true';
    } catch (_) {
      return false;
    }
  });
  const [customHex, setCustomHex] = useState(selectedColor.replace('#', ''));

  // Sync picker color and custom hex input when selected color changes (e.g. from randomizer or palette click)
  useEffect(() => {
    setPickerColor(selectedColor);
    setCustomHex(selectedColor.replace('#', ''));
  }, [selectedColor]);

  const updatePalette = useCallback(() => {
    setPalette(generateHarmony(selectedColor, harmonyType));
  }, [selectedColor, harmonyType]);

  useEffect(() => {
    updatePalette();
  }, [updatePalette]);

  const handleColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPickerColor(e.target.value);
  };

  const handleHexInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    // Keep only valid hex characters
    const val = e.target.value.replace(/[^0-9A-Fa-f]/g, '');
    setCustomHex(val);
    
    const normalizedVal = '#' + val;
    if ((val.length === 3 || val.length === 6) && chroma.valid(normalizedVal)) {
      setSelectedColor(normalizedVal);
    }
  }, []);

  const handleColorBlur = () => {
    setSelectedColor(pickerColor);
  };

  const copyToClipboard = useCallback((text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, []);

  const handleCopyImage = async (color: string) => {
    const success = await copyColorImageToClipboard(color);
    if (success) {
      setCopiedImage(true);
      setTimeout(() => setCopiedImage(false), 2000);
    }
  };

  const generateRandomColor = useCallback(() => {
    setSelectedColor(chroma.random().hex());
  }, []);

  const isPickerColorLight = useMemo(() => {
    try {
      return fastIsColorLight(pickerColor);
    } catch (_) {
      return false;
    }
  }, [pickerColor]);

  const isBgLight = !isDarkMode;

  const bgBaseColor = isDarkMode ? '#334155' : '#cbd5e1';

  const bgRgb = useMemo(() => {
    try {
      return fastHexToRgb(bgBaseColor);
    } catch (_) {
      return [17, 255, 170];
    }
  }, [bgBaseColor]);

  return (
    <div 
      className={`min-h-screen font-sans selection:bg-indigo-500/30 relative overflow-hidden transition-colors duration-300 ${isBgLight ? 'text-slate-900 font-medium' : 'text-white'}`}
      style={{ 
        backgroundColor: isDarkMode ? '#0a0a0a' : '#f8fafc',
        transition: 'background-color 1000ms cubic-bezier(0.4, 0, 0.2, 1)',
        '--selected-color': selectedColor,
        '--blob-color': selectedColor,
      } as React.CSSProperties}
    >
      {/* Dynamic Atmospheric Corner Glows (Configured to be beautifully cast in light mode) */}
      <div 
        className="fixed inset-0 pointer-events-none transition-opacity duration-1000"
        style={{
          background: `
            radial-gradient(circle at 0% 0%, rgba(${bgRgb[0]}, ${bgRgb[1]}, ${bgRgb[2]}, ${isDarkMode ? 0.35 : 0.38}) 0%, transparent 60%),
            radial-gradient(circle at 100% 0%, rgba(${bgRgb[0]}, ${bgRgb[1]}, ${bgRgb[2]}, ${isDarkMode ? 0.2 : 0.24}) 0%, transparent 50%),
            radial-gradient(circle at 100% 100%, rgba(${bgRgb[0]}, ${bgRgb[1]}, ${bgRgb[2]}, ${isDarkMode ? 0.3 : 0.34}) 0%, transparent 60%),
            radial-gradient(circle at 0% 100%, rgba(${bgRgb[0]}, ${bgRgb[1]}, ${bgRgb[2]}, ${isDarkMode ? 0.25 : 0.28}) 0%, transparent 50%)
          `
        }}
      />

      {/* Animated Background Effects */}
      <AnimatePresence>
        {showRiver && <FlowingRiver color={selectedColor} isBgLight={isBgLight} />}
        {showBlobs && <FloatingBlobs isBgLight={isBgLight} />}
        {showStars && <Glitter />}
      </AnimatePresence>

      {/* GPU River Warning Modal */}
      <AnimatePresence>
        {showRiverWarning && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className={`max-w-sm w-full p-8 rounded-[2.5rem] border shadow-2xl ${isDarkMode ? 'bg-slate-900 border-white/10' : 'bg-white border-slate-200'}`}
            >
              <div className="w-16 h-16 bg-red-500/10 rounded-2xl flex items-center justify-center mb-6">
                <Waves className="w-8 h-8 text-red-500" />
              </div>
              <h3 className={`text-xl font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>GPU Stress Warning</h3>
              <p className={`text-sm mb-8 ${isDarkMode ? 'text-white/60' : 'text-slate-500'}`}>
                The "Flowing River" effect uses complex shaders that may significantly impact performance on some devices. Do you want to proceed?
              </p>
              <div className="flex gap-3">
                <button 
                  onClick={() => setShowRiverWarning(false)}
                  className={`flex-1 py-3 rounded-2xl font-bold text-sm transition-colors ${isDarkMode ? 'bg-white/5 hover:bg-white/10 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-600'}`}
                >
                  Cancel
                </button>
                <button 
                  onClick={() => {
                    setShowRiver(true);
                    setShowRiverWarning(false);
                    setHasAcceptedRiverWarning(true);
                    try {
                      localStorage.setItem('hasAcceptedRiverWarning', 'true');
                    } catch (_) {}
                  }}
                  className="flex-1 py-3 rounded-2xl bg-indigo-500 hover:bg-indigo-400 text-white font-bold text-sm transition-colors shadow-lg shadow-indigo-500/20"
                >
                  Turn On
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* GPU Blobs Warning Modal */}
      <AnimatePresence>
        {showBlobsWarning && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className={`max-w-sm w-full p-8 rounded-[2.5rem] border shadow-2xl ${isDarkMode ? 'bg-slate-900 border-white/10' : 'bg-white border-slate-200'}`}
            >
              <div className="w-16 h-16 bg-red-500/10 rounded-2xl flex items-center justify-center mb-6">
                <Layers className="w-8 h-8 text-red-500" />
              </div>
              <h3 className={`text-xl font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>GPU Stress Warning</h3>
              <p className={`text-sm mb-8 ${isDarkMode ? 'text-white/60' : 'text-slate-500'}`}>
                The "Floating Blobs" effect can be hardware-intensive on older devices or certain browsers. Do you want to proceed?
              </p>
              <div className="flex gap-3">
                <button 
                  onClick={() => setShowBlobsWarning(false)}
                  className={`flex-1 py-3 rounded-2xl font-bold text-sm transition-colors ${isDarkMode ? 'bg-white/5 hover:bg-white/10 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-600'}`}
                >
                  Cancel
                </button>
                <button 
                  onClick={() => {
                    setShowBlobs(true);
                    setShowBlobsWarning(false);
                    setHasAcceptedBlobsWarning(true);
                    try {
                      localStorage.setItem('hasAcceptedBlobsWarning', 'true');
                    } catch (_) {}
                  }}
                  className="flex-1 py-3 rounded-2xl bg-indigo-500 hover:bg-indigo-400 text-white font-bold text-sm transition-colors shadow-lg shadow-indigo-500/20"
                >
                  Turn On
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative z-10">
        {/* Header (Memoized to prevent unnecessary re-renders) */}
        <Header
          isDarkMode={isDarkMode}
          setIsDarkMode={setIsDarkMode}
          isBgLight={isBgLight}
          showSettings={showSettings}
          setShowSettings={setShowSettings}
          selectedColor={selectedColor}
          currentMode={currentMode}
          setCurrentMode={setCurrentMode}
        />

        {/* Atmosphere Settings Slide Drawer */}
        <AnimatePresence>
          {showSettings && (
            <>
              {/* Backdrop Blur overlay */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowSettings(false)}
                className="fixed inset-0 z-[80] bg-black/45 backdrop-blur-sm cursor-pointer"
              />

              {/* Sidebar drawer panel */}
              <motion.div
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 220 }}
                className={`fixed right-0 top-0 bottom-0 w-full max-w-md z-[90] shadow-2xl border-l flex flex-col transition-colors duration-300 ${
                  isBgLight 
                    ? 'bg-white border-black/10 text-slate-900' 
                    : 'bg-slate-950/95 backdrop-blur-xl border-white/10 text-white'
                }`}
              >
                {/* Header */}
                <div className="p-6 border-b border-black/10 dark:border-white/10 flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold flex items-center gap-2">
                      <Sliders className="w-5 h-5 text-indigo-500" />
                      Atmosphere Settings
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 animate-pulse">
                      Tailor your background & graphics
                    </p>
                  </div>
                  <button
                    onClick={() => setShowSettings(false)}
                    className="p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Options list */}
                <div className="flex-1 overflow-y-auto p-4 space-y-2">
                  <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest px-4 mb-2">
                    Active Layers
                  </p>

                  {/* Stars Toggle */}
                  <AtmosphereSwitch
                    label="Twinkly Stars"
                    description="Gently flickering background particles of your selected color."
                    icon={Sparkles}
                    checked={showStars}
                    onChange={() => setShowStars(!showStars)}
                  />

                  {/* River Toggle */}
                  <AtmosphereSwitch
                    label="Flowing River"
                    description="Hardware-accelerated ambient stream flowing diagonally."
                    icon={Waves}
                    checked={showRiver}
                    onChange={() => {
                      if (!showRiver) {
                        if (hasAcceptedRiverWarning) {
                          setShowRiver(true);
                        } else {
                          setShowRiverWarning(true);
                        }
                      } else {
                        setShowRiver(false);
                      }
                    }}
                  />

                  {/* Blobs Toggle */}
                  <AtmosphereSwitch
                    label="Floating Blobs"
                    description="Atmospheric drifting shapes blending dynamically with the environment."
                    icon={Layers}
                    checked={showBlobs}
                    onChange={() => {
                      if (!showBlobs) {
                        if (hasAcceptedBlobsWarning) {
                          setShowBlobs(true);
                        } else {
                          setShowBlobsWarning(true);
                        }
                      } else {
                        setShowBlobs(false);
                      }
                    }}
                  />


                </div>

                {/* Footer */}
                <div className="p-6 border-t border-black/10 dark:border-white/10 bg-black/[0.01] dark:bg-white/[0.01] flex items-center justify-end text-xs">
                  <button
                    onClick={() => setShowSettings(false)}
                    className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-550 text-white font-bold transition-all cursor-pointer shadow-lg shadow-indigo-600/10 active:scale-95"
                  >
                    Done
                  </button>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        <main className="max-w-7xl mx-auto px-6 py-12">
          <AnimatePresence mode="wait">
            {currentMode === 'colorcraft' ? (
              <motion.div
                key="colorcraft-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="grid lg:grid-cols-12 gap-12"
              >
                {/* Left Column: Picker & Main Color */}
                <div className="lg:col-span-5 space-y-8">
                  <section className="space-y-4">
                    <h2 className={`text-sm font-semibold uppercase tracking-widest flex items-center gap-2 ${isBgLight ? 'text-slate-500' : 'text-white/60'}`}>
                      <Zap className="w-4 h-4 text-indigo-500" /> Main Color
                    </h2>
                    
                    <div className="space-y-4">
                      <motion.div 
                        className="w-full aspect-square rounded-[2rem] shadow-2xl overflow-hidden relative"
                        style={{ backgroundColor: pickerColor }}
                      >
                        <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center z-10 pointer-events-none">
                          <motion.span 
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            key={selectedColor}
                            className={`text-4xl md:text-5xl font-black tracking-tighter mb-4 ${isPickerColorLight ? 'text-black' : 'text-white'}`}
                          >
                            {pickerColor.toUpperCase()}
                          </motion.span>
                          
                          <div className="flex flex-wrap gap-2 justify-center pointer-events-auto">
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                copyToClipboard(pickerColor);
                              }}
                              className={`px-4 py-2 rounded-full flex items-center gap-2 text-sm font-medium transition-all active:scale-95 cursor-pointer ${
                                isPickerColorLight ? 'bg-black/10 hover:bg-black/20 text-black' : 'bg-white/10 hover:bg-white/20 text-white'
                              }`}
                            >
                              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                              {copied ? 'Copied!' : 'Copy HEX'}
                            </button>
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                handleCopyImage(pickerColor);
                              }}
                              className={`px-4 py-2 rounded-full flex items-center gap-2 text-sm font-medium transition-all active:scale-95 cursor-pointer ${
                                isPickerColorLight ? 'bg-black/10 hover:bg-black/20 text-black' : 'bg-white/10 hover:bg-white/20 text-white'
                              }`}
                            >
                              {copiedImage ? <Check className="w-4 h-4" /> : <Image className="w-4 h-4" />}
                              {copiedImage ? 'Copied Image!' : 'Copy Image'}
                            </button>
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                downloadColorAsPng(pickerColor, `color-${pickerColor.replace('#', '')}.png`);
                              }}
                              className={`px-4 py-2 rounded-full flex items-center gap-2 text-sm font-medium transition-all active:scale-95 cursor-pointer ${
                                isPickerColorLight ? 'bg-black/10 hover:bg-black/20 text-black' : 'bg-white/10 hover:bg-white/20 text-white'
                              }`}
                            >
                              <Download className="w-4 h-4" />
                              PNG
                            </button>
                          </div>
                        </div>

                        {/* Hidden Native Picker Overlay */}
                        <input 
                          type="color" 
                          value={pickerColor}
                          onChange={handleColorChange}
                          onBlur={handleColorBlur}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-0"
                        />
                      </motion.div>
                      
                      {/* Flat clean action details underneath, removing overlapping layers */}
                      <div className="flex items-center justify-between px-2">
                        <button 
                          onClick={generateRandomColor}
                          className={`flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-xl transition-colors cursor-pointer ${isBgLight ? 'text-slate-700 hover:bg-black/5 hover:text-indigo-600' : 'text-white/80 hover:bg-white/5 hover:text-indigo-400'}`}
                        >
                          <RefreshCw className="w-3.5 h-3.5 text-indigo-500" /> Randomize
                        </button>
                      </div>
                    </div>
                  </section>

                  {/* Memoized Custom Hex Input Section */}
                  <CustomHexSection
                    customHex={customHex}
                    handleHexInputChange={handleHexInputChange}
                    isBgLight={isBgLight}
                  />

                  {/* Real-time Contrast Ratio Checker */}
                  <ContrastCheckerSection
                    selectedColor={selectedColor}
                    isBgLight={isBgLight}
                  />
                </div>

                {/* Right Column: Harmony & Palette */}
                <div className="lg:col-span-7 space-y-8">
                  {/* Memoized Harmony Panel Component (Zero lag on drag) */}
                  <HarmonyGeneratorPanel
                    palette={palette}
                    harmonyType={harmonyType}
                    setHarmonyType={setHarmonyType}
                    isBgLight={isBgLight}
                    setSelectedColor={setSelectedColor}
                    copyToClipboard={copyToClipboard}
                  />

                  {/* Memoized Color Values Output Section */}
                  <ColorValuesSection
                    selectedColor={selectedColor}
                    isBgLight={isBgLight}
                  />
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="palettecraft-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="w-full"
              >
                <PaletteCraft
                  isBgLight={isBgLight}
                  activeColor={selectedColor}
                  setActiveColor={setSelectedColor}
                  copyToClipboard={copyToClipboard}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <footer className={`max-w-7xl mx-auto px-6 py-12 border-t mt-12 flex flex-col md:flex-row items-center justify-between gap-6 transition-colors duration-300 ${isBgLight ? 'border-black/10' : 'border-white/5'}`}>
          <div className={`flex items-center gap-2 opacity-50 ${isBgLight ? 'text-slate-800 font-semibold' : 'text-white'}`}>
            <Palette className="w-4 h-4 text-indigo-500" />
            <span className="text-xs font-bold tracking-widest uppercase">ColorCraft v2.0</span>
          </div>
          <p className={`text-xs text-center ${isBgLight ? 'text-slate-500 font-medium' : 'text-white/30'}`}>
            Crafted with precision for designers and developers. Export high-quality color assets instantly.
          </p>
        </footer>
      </div>
    </div>
  );
}
