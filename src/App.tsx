import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Download,
  RefreshCw,
  Copy,
  Check,
  Palette,
  Layers,
  Zap,
  Github,
  Sun,
  Moon,
  Waves,
  Image as ImageIcon,
  Hash,
  Settings,
  X,
  Sparkles,
  Sliders,
  Eye,
  Pipette,
  RotateCcw,
  Code2,
  Cookie,
} from 'lucide-react';
import chroma from 'chroma-js';
import {
  generateHarmony,
  generateShadesAndTints,
  formatCssVariables,
  downloadColorAsPng,
  downloadPaletteAsPng,
  copyColorImageToClipboard,
  HarmonyType,
} from './lib/colorUtils';
import {
  AtmosphereSettings,
  loadAtmosphereSettings,
  saveAtmosphereSettings,
  resetAtmosphereSettings,
} from './lib/preferences';
import { PaletteCraft } from './components/PaletteCraft';

// High-performance vanilla hex decoding & relative luminance computation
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
  const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return luminance > 0.5;
};

const SingleStar = React.memo(({ intensityFactor }: { intensityFactor: number }) => {
  const [cycle, setCycle] = useState(0);
  const [coords, setCoords] = useState(() => ({
    left: Math.random() * 100 + '%',
    top: Math.random() * 100 + '%',
    size: Math.random() * 3.5 + 2,
  }));

  const delay = useMemo(() => (cycle === 0 ? Math.random() * 4 : 0), [cycle]);
  const duration = useMemo(() => Math.random() * 3 + 2.2, [cycle]);

  const handleComplete = useCallback(() => {
    setCoords({
      left: Math.random() * 100 + '%',
      top: Math.random() * 100 + '%',
      size: Math.random() * 3.5 + 2,
    });
    setCycle((prev) => prev + 1);
  }, []);

  const peakOpacity = Math.min(0.95, 0.85 * intensityFactor);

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
      initial={{ opacity: 0.1, scale: 0.6 }}
      animate={{
        opacity: [0.1, peakOpacity, 0.1],
        scale: [0.6, 1.25, 0.6],
      }}
      transition={{
        duration,
        delay,
        ease: 'easeInOut',
      }}
      onAnimationComplete={handleComplete}
    />
  );
});

const Glitter = React.memo(({ intensityFactor }: { intensityFactor: number }) => {
  const starIndices = useMemo(() => Array.from({ length: 24 }).map((_, i) => i), []);

  return (
    <motion.div
      key="glitter"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1.2, ease: 'easeInOut' }}
      className="fixed inset-0 pointer-events-none overflow-hidden z-[1] select-none"
    >
      {starIndices.map((i) => (
        <SingleStar key={i} intensityFactor={intensityFactor} />
      ))}
    </motion.div>
  );
});

const BLOB_PRESETS = [
  { size: 520, xPct: 0.02, yPct: 0.04, vx: 34, vy: 22, phase: 0.4, opacity: 0.54 },
  { size: 440, xPct: 0.74, yPct: 0.04, vx: -28, vy: 26, phase: 1.5, opacity: 0.48 },
  { size: 620, xPct: 0.36, yPct: 0.14, vx: 26, vy: -20, phase: 2.7, opacity: 0.42 },
  { size: 480, xPct: 0.04, yPct: 0.56, vx: 30, vy: -26, phase: 3.9, opacity: 0.5 },
  { size: 560, xPct: 0.68, yPct: 0.52, vx: -32, vy: -22, phase: 5.1, opacity: 0.48 },
  { size: 420, xPct: 0.28, yPct: 0.68, vx: 24, vy: 28, phase: 0.9, opacity: 0.46 },
  { size: 490, xPct: 0.80, yPct: 0.28, vx: -25, vy: 30, phase: 4.4, opacity: 0.46 },
];

interface BlobPhysicsState {
  x: number;
  y: number;
  baseVx: number;
  baseVy: number;
  throwVx: number;
  throwVy: number;
  vxSmooth: number;
  vySmooth: number;
  scale: number;
  size: number;
  phase: number;
  opacity: number;
  isDragging: boolean;
  isHovered: boolean;
  pointerId: number | null;
  dragOffsetX: number;
  dragOffsetY: number;
  lastPointerX: number;
  lastPointerY: number;
  lastTime: number;
}

const createInitialBlobStates = (): BlobPhysicsState[] => {
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
  return BLOB_PRESETS.map((b) => ({
    x: Math.round(b.xPct * Math.max(320, vw - b.size * 0.5)),
    y: Math.round(b.yPct * Math.max(320, vh - b.size * 0.5)),
    baseVx: b.vx,
    baseVy: b.vy,
    throwVx: 0,
    throwVy: 0,
    vxSmooth: 0,
    vySmooth: 0,
    scale: 1,
    size: b.size,
    phase: b.phase,
    opacity: b.opacity,
    isDragging: false,
    isHovered: false,
    pointerId: null,
    dragOffsetX: 0,
    dragOffsetY: 0,
    lastPointerX: 0,
    lastPointerY: 0,
    lastTime: 0,
  }));
};

const FloatingBlobs = React.memo(
  ({
    isBgLight,
    intensityFactor,
    resetNonce,
  }: {
    isBgLight: boolean;
    intensityFactor: number;
    resetNonce: number;
  }) => {
    const targetOpacity = (isBgLight ? 0.72 : 0.62) * intensityFactor;
    const statesRef = useRef<BlobPhysicsState[]>(createInitialBlobStates());
    const elRefs = useRef<(HTMLDivElement | null)[]>([]);

    useEffect(() => {
      statesRef.current = createInitialBlobStates();
      statesRef.current.forEach((b, i) => {
        const el = elRefs.current[i];
        if (el) {
          el.style.transform = `translate3d(${b.x.toFixed(2)}px, ${b.y.toFixed(2)}px, 0) scale(${b.scale.toFixed(4)})`;
        }
      });
    }, [resetNonce]);

    useEffect(() => {
      let rafId = 0;
      let prevTime = performance.now();
      const startTime = prevTime;
      const reducedMotionQuery =
        typeof window !== 'undefined' && window.matchMedia
          ? window.matchMedia('(prefers-reduced-motion: reduce)')
          : null;

      const tick = (now: number) => {
        const dt = Math.min(0.05, Math.max(0.001, (now - prevTime) / 1000));
        prevTime = now;
        const elapsed = (now - startTime) / 1000;
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const reduceMotion = reducedMotionQuery?.matches ?? false;

        const blobs = statesRef.current;
        for (let i = 0; i < blobs.length; i++) {
          const b = blobs[i];
          const el = elRefs.current[i];
          if (!el) continue;

          if (!b.isDragging) {
            if (!reduceMotion) {
              const decay = Math.exp(-3.0 * dt);
              b.throwVx *= decay;
              b.throwVy *= decay;
              if (Math.abs(b.throwVx) < 0.25) b.throwVx = 0;
              if (Math.abs(b.throwVy) < 0.25) b.throwVy = 0;

              const steerX = Math.cos(elapsed * 0.38 + b.phase) * 10;
              const steerY = Math.sin(elapsed * 0.31 + b.phase * 1.25) * 10;

              b.x += (b.baseVx + b.throwVx + steerX) * dt;
              b.y += (b.baseVy + b.throwVy + steerY) * dt;

              // Seamless wrap-around across viewport edges so blobs keep floating continuously
              if (b.x > vw + b.size * 0.15) b.x = -b.size * 0.9;
              else if (b.x < -b.size * 0.95) b.x = vw + b.size * 0.1;

              if (b.y > vh + b.size * 0.15) b.y = -b.size * 0.9;
              else if (b.y < -b.size * 0.95) b.y = vh + b.size * 0.1;
            }
          }

          const targetScale = b.isDragging
            ? 1.15
            : b.isHovered
              ? 1.07
              : reduceMotion
                ? 1
                : 1 + Math.sin(elapsed * 0.65 + b.phase) * 0.05;

          b.scale += (targetScale - b.scale) * Math.min(1, dt * 10);
          el.style.transform = `translate3d(${b.x.toFixed(2)}px, ${b.y.toFixed(2)}px, 0) scale(${b.scale.toFixed(4)})`;
        }

        rafId = requestAnimationFrame(tick);
      };

      rafId = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(rafId);
    }, []);

    const handlePointerDown = (index: number, e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      const b = statesRef.current[index];
      if (!b) return;
      e.preventDefault();
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture failures on unsupported environments
      }
      b.isDragging = true;
      b.pointerId = e.pointerId;
      b.dragOffsetX = e.clientX - b.x;
      b.dragOffsetY = e.clientY - b.y;
      b.lastPointerX = e.clientX;
      b.lastPointerY = e.clientY;
      b.lastTime = performance.now();
      b.throwVx = 0;
      b.throwVy = 0;
      b.vxSmooth = 0;
      b.vySmooth = 0;
    };

    const handlePointerMove = (index: number, e: React.PointerEvent<HTMLDivElement>) => {
      const b = statesRef.current[index];
      if (!b || !b.isDragging || b.pointerId !== e.pointerId) return;

      const now = performance.now();
      const dtMs = Math.max(4, now - b.lastTime);
      const instVx = ((e.clientX - b.lastPointerX) / dtMs) * 1000;
      const instVy = ((e.clientY - b.lastPointerY) / dtMs) * 1000;

      b.vxSmooth = b.vxSmooth * 0.55 + instVx * 0.45;
      b.vySmooth = b.vySmooth * 0.55 + instVy * 0.45;

      b.x = e.clientX - b.dragOffsetX;
      b.y = e.clientY - b.dragOffsetY;
      b.lastPointerX = e.clientX;
      b.lastPointerY = e.clientY;
      b.lastTime = now;

      const el = elRefs.current[index];
      if (el) {
        el.style.transform = `translate3d(${b.x.toFixed(2)}px, ${b.y.toFixed(2)}px, 0) scale(${b.scale.toFixed(4)})`;
      }
    };

    const handlePointerEnd = (index: number, e: React.PointerEvent<HTMLDivElement>) => {
      const b = statesRef.current[index];
      if (!b || !b.isDragging || b.pointerId !== e.pointerId) return;

      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore release errors
      }

      const staleMs = performance.now() - b.lastTime;
      if (staleMs < 80) {
        b.throwVx = Math.max(-900, Math.min(900, b.vxSmooth));
        b.throwVy = Math.max(-900, Math.min(900, b.vySmooth));
      } else {
        b.throwVx = 0;
        b.throwVy = 0;
      }

      b.isDragging = false;
      b.pointerId = null;
    };

    return (
      <motion.div
        key="floating-blobs"
        initial={{ opacity: 0 }}
        animate={{ opacity: targetOpacity }}
        exit={{ opacity: 0 }}
        transition={{ duration: 1.2, ease: 'easeInOut' }}
        className="fixed inset-0 pointer-events-none overflow-hidden z-[2] select-none"
      >
        {BLOB_PRESETS.map((preset, i) => (
          <div
            key={i}
            ref={(el) => {
              elRefs.current[i] = el;
            }}
            onPointerDown={(e) => handlePointerDown(i, e)}
            onPointerMove={(e) => handlePointerMove(i, e)}
            onPointerUp={(e) => handlePointerEnd(i, e)}
            onPointerCancel={(e) => handlePointerEnd(i, e)}
            onPointerEnter={() => {
              const b = statesRef.current[i];
              if (b) b.isHovered = true;
            }}
            onPointerLeave={() => {
              const b = statesRef.current[i];
              if (b) b.isHovered = false;
            }}
            className="absolute top-0 left-0 rounded-full pointer-events-auto cursor-grab active:cursor-grabbing touch-none"
            style={{
              width: `${preset.size}px`,
              height: `${preset.size}px`,
              willChange: 'transform',
            }}
            title="Grab and drag floating blob"
          >
            <div
              className="w-full h-full rounded-full pointer-events-none"
              style={{
                background:
                  'radial-gradient(circle, var(--blob-color, #6366f1) 0%, color-mix(in srgb, var(--blob-color, #6366f1) 50%, transparent) 52%, transparent 76%)',
                filter: 'blur(48px)',
                opacity: preset.opacity,
              }}
            />
          </div>
        ))}
      </motion.div>
    );
  }
);

const FlowingRiver = React.memo(
  ({ color, isBgLight, intensityFactor }: { color: string; isBgLight: boolean; intensityFactor: number }) => {
    const targetOpacity = (isBgLight ? 0.42 : 0.28) * intensityFactor;
    return (
      <motion.div
        key="flowing-river"
        initial={{ opacity: 0 }}
        animate={{ opacity: targetOpacity }}
        exit={{ opacity: 0 }}
        transition={{ duration: 1.5, ease: 'easeInOut' }}
        className="fixed inset-0 pointer-events-none overflow-hidden select-none z-0"
        style={{ '--river-color': color } as React.CSSProperties}
      >
        <motion.div
          className="absolute w-[200%] h-[200%] -top-1/2 -left-1/2"
          style={{
            background: `linear-gradient(45deg, transparent 25%, var(--river-color) 45%, var(--river-color) 55%, transparent 75%)`,
            filter: 'blur(95px)',
            willChange: 'transform',
          }}
          animate={{
            x: ['-12%', '12%'],
            y: ['-6%', '6%'],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            repeatType: 'mirror',
            ease: 'linear',
          }}
        />
      </motion.div>
    );
  }
);

const AtmosphereSwitch = React.memo(
  ({
    label,
    description,
    icon: Icon,
    checked,
    onChange,
    isBgLight,
  }: {
    label: string;
    description: string;
    icon: React.ComponentType<{ className?: string }>;
    checked: boolean;
    onChange: () => void;
    isBgLight: boolean;
  }) => {
    return (
      <div
        className={`flex items-center justify-between gap-4 p-3.5 rounded-2xl transition-colors ${
          isBgLight ? 'hover:bg-slate-100/80' : 'hover:bg-white/[0.04]'
        }`}
      >
        <div className="flex items-start gap-3">
          <div
            className={`p-2 rounded-xl shrink-0 h-9 w-9 flex items-center justify-center ${
              checked
                ? 'bg-indigo-500/15 text-indigo-500'
                : isBgLight
                  ? 'bg-slate-100 text-slate-500'
                  : 'bg-white/5 text-slate-400'
            }`}
          >
            <Icon className="w-4 h-4" />
          </div>
          <div className="space-y-0.5">
            <span className="text-sm font-semibold block">{label}</span>
            <span className={`text-xs block leading-snug ${isBgLight ? 'text-slate-500' : 'text-slate-400'}`}>
              {description}
            </span>
          </div>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={checked}
          aria-label={`Toggle ${label}`}
          onClick={onChange}
          className={`w-11 h-6 rounded-full p-1 transition-colors relative flex items-center shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
            checked ? 'bg-indigo-600' : isBgLight ? 'bg-slate-300' : 'bg-slate-800'
          }`}
        >
          <motion.div
            className="w-4 h-4 rounded-full bg-white shadow-sm pointer-events-none"
            layout
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
            style={{ x: checked ? 20 : 0 }}
          />
        </button>
      </div>
    );
  }
);

const BrandLogo = ({ className = 'w-8 h-8' }: { className?: string }) => {
  const gradId = React.useId();
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#6366f1" />
          <stop offset="100%" stopColor="#9333ea" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill={`url(#${gradId})`} />
      <path
        d="M16 7C11.03 7 7 11.03 7 16s4.03 9 9 9c.83 0 1.5-.67 1.5-1.5 0-.39-.15-.74-.39-1.01-.23-.26-.38-.61-.38-.99 0-.83.67-1.5 1.5-1.5h1.77c2.21 0 4-1.79 4-4 0-4.97-4.03-9-9-9z"
        fill="white"
      />
      <circle cx="12" cy="15" r="1.2" fill={`url(#${gradId})`} />
      <circle cx="14" cy="11" r="1.2" fill={`url(#${gradId})`} />
      <circle cx="18" cy="11" r="1.2" fill={`url(#${gradId})`} />
      <circle cx="20" cy="15" r="1.2" fill={`url(#${gradId})`} />
    </svg>
  );
};

const Header = React.memo(
  ({
    isDarkMode,
    toggleDarkMode,
    isBgLight,
    showSettings,
    setShowSettings,
    currentMode,
    setCurrentMode,
    activeLayerCount,
  }: {
    isDarkMode: boolean;
    toggleDarkMode: () => void;
    isBgLight: boolean;
    showSettings: boolean;
    setShowSettings: (val: boolean) => void;
    currentMode: 'colorcraft' | 'palettecraft';
    setCurrentMode: (val: 'colorcraft' | 'palettecraft') => void;
    activeLayerCount: number;
  }) => {
    return (
      <header
        className={`iced-header sticky top-0 z-50 transition-colors duration-300 pointer-events-auto ${
          isBgLight ? 'text-slate-900' : 'text-white'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            onClick={() => setCurrentMode('colorcraft')}
            className="flex items-center gap-2.5 text-left group cursor-pointer shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-lg"
          >
            <BrandLogo className="w-8 h-8 shadow-sm transition-transform duration-200 group-hover:scale-105 shrink-0" />
            <span className="text-lg font-extrabold tracking-tight whitespace-nowrap">
              ColorCraft
            </span>
          </button>

          {/* Zone 2: Clean Studio Mode Switcher */}
          <nav
            aria-label="Workspace modes"
            className="iced-control flex items-center p-1 rounded-xl"
          >
            <button
              onClick={() => setCurrentMode('colorcraft')}
              className={`px-3 sm:px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                currentMode === 'colorcraft'
                  ? isBgLight
                    ? 'bg-white/90 text-slate-900 shadow-sm'
                    : 'bg-white/12 text-white'
                  : isBgLight
                    ? 'text-slate-600 hover:text-slate-900'
                    : 'text-slate-400 hover:text-white'
              }`}
            >
              Color Picker
            </button>
            <button
              onClick={() => setCurrentMode('palettecraft')}
              className={`px-3 sm:px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                currentMode === 'palettecraft'
                  ? isBgLight
                    ? 'bg-white/90 text-slate-900 shadow-sm'
                    : 'bg-white/12 text-white'
                  : isBgLight
                    ? 'text-slate-600 hover:text-slate-900'
                    : 'text-slate-400 hover:text-white'
              }`}
            >
              PaletteCraft
            </button>
          </nav>

          {/* Zone 3: Primary Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={toggleDarkMode}
              className={`p-2 rounded-xl transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                isBgLight
                  ? 'hover:bg-slate-900/5 text-slate-600 hover:text-slate-900'
                  : 'hover:bg-white/10 text-slate-300 hover:text-white'
              }`}
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              onClick={() => setShowSettings(!showSettings)}
              className={`px-3 py-2 rounded-xl transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                showSettings
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : isBgLight
                    ? 'iced-control text-slate-700 hover:bg-white/80'
                    : 'iced-control text-slate-200 hover:bg-white/10'
              }`}
              title="Atmosphere Settings"
            >
              <Settings className="w-4 h-4" />
              <span className="hidden sm:inline">Atmosphere</span>
              {activeLayerCount > 0 && (
                <span
                  className={`font-mono text-[11px] tabular-nums ${
                    showSettings ? 'text-indigo-100' : isBgLight ? 'text-slate-400' : 'text-slate-400'
                  }`}
                >
                  {activeLayerCount}
                </span>
              )}
            </button>

            <a
              href="https://github.com/VicRoger27/ColorCraft"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="ColorCraft on GitHub"
              className={`p-2 rounded-xl transition-colors hidden sm:inline-flex focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                isBgLight
                  ? 'hover:bg-slate-100 text-slate-600 hover:text-slate-900'
                  : 'hover:bg-white/10 text-slate-300 hover:text-white'
              }`}
            >
              <Github className="w-4 h-4" />
            </a>
          </div>
        </div>
      </header>
    );
  }
);

const CustomHexSection = React.memo(
  ({
    customHex,
    handleHexInputChange,
    handleHexFocus,
    handleHexBlur,
    handleHexKeyDown,
    isBgLight,
  }: {
    customHex: string;
    handleHexInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    handleHexFocus: () => void;
    handleHexBlur: () => void;
    handleHexKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
    isBgLight: boolean;
  }) => {
    const isValid = (customHex.length === 3 || customHex.length === 6) && chroma.valid('#' + customHex);
    return (
      <section
        className={`iced-surface rounded-3xl p-6 space-y-3 transition-colors duration-300 pointer-events-auto ${
          isBgLight ? 'text-slate-900' : 'text-white'
        }`}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold flex items-center gap-2">
            <Hash className="w-4 h-4 text-indigo-500" /> Custom HEX Input
          </h3>
          <span className={`text-xs font-mono ${isBgLight ? 'text-slate-500' : 'text-slate-400'}`}>
            3 or 6 digits
          </span>
        </div>

        <div className="relative">
          <span
            className={`absolute left-4 top-1/2 -translate-y-1/2 font-mono font-semibold text-sm z-10 ${
              isBgLight ? 'text-slate-500' : 'text-slate-400'
            }`}
          >
            #
          </span>
          <input
            type="text"
            placeholder="6366F1"
            value={customHex}
            onChange={handleHexInputChange}
            onFocus={handleHexFocus}
            onBlur={handleHexBlur}
            onKeyDown={handleHexKeyDown}
            maxLength={7}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            aria-label="Custom HEX color code"
            className={`iced-control w-full pl-8 pr-12 py-3 rounded-xl font-mono text-sm font-semibold uppercase tabular-nums focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors ${
              isBgLight
                ? 'text-slate-900 placeholder-slate-400'
                : 'text-white placeholder-slate-500'
            }`}
          />
          <div className="absolute right-3.5 top-1/2 -translate-y-1/2 flex items-center">
            <div
              className="w-5 h-5 rounded-full border border-black/15 dark:border-white/20 transition-colors"
              style={{ backgroundColor: isValid ? '#' + customHex : 'transparent' }}
            />
          </div>
        </div>

        {customHex.length > 0 && !isValid && (
          <p className="text-xs font-medium text-rose-500">
            Enter a valid HEX code (e.g. FFF or 6366F1)
          </p>
        )}
      </section>
    );
  }
);

const ContrastCheckerSection = React.memo(
  ({ selectedColor, isBgLight }: { selectedColor: string; isBgLight: boolean }) => {
    let contrastWhite = 4.5;
    let contrastDark = 4.5;
    let currentContrast = 4.5;
    const currentBgColor = isBgLight ? '#FFFFFF' : '#020617';
    try {
      contrastWhite = chroma.contrast(selectedColor, '#FFFFFF');
      contrastDark = chroma.contrast(selectedColor, '#020617');
      currentContrast = chroma.contrast(selectedColor, currentBgColor);
    } catch (_) {}

    const mutedText = isBgLight ? 'text-slate-500' : 'text-slate-400';

    return (
      <section
        className={`iced-surface rounded-3xl p-6 space-y-4 transition-colors duration-300 pointer-events-auto ${
          isBgLight ? 'text-slate-900' : 'text-white'
        }`}
      >
        <div className="flex justify-between items-center">
          <h3 className="text-sm font-semibold flex items-center gap-2">
            <Eye className="w-4 h-4 text-indigo-500" /> Contrast Checker
          </h3>
          <span className={`text-xs font-mono ${mutedText}`}>WCAG 2.1</span>
        </div>

        {/* Main Ratio & Standard Metrics */}
        <div className="flex items-center gap-3">
          <div className="iced-control px-3 py-2.5 rounded-xl flex flex-col justify-center items-center font-mono w-24">
            <span className={`text-[10px] font-medium ${mutedText}`}>Ratio</span>
            <span className="text-lg font-bold tabular-nums text-indigo-500">
              {currentContrast.toFixed(2)}:1
            </span>
          </div>

          <div className="flex-1 space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className={mutedText}>Normal Text</span>
              <span
                className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
                  currentContrast >= 7.0
                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                    : currentContrast >= 4.5
                      ? 'bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20'
                      : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20'
                }`}
              >
                {currentContrast >= 7.0 ? 'AAA Pass' : currentContrast >= 4.5 ? 'AA Pass' : 'Fail'}
              </span>
            </div>

            <div className="flex justify-between items-center text-xs">
              <span className={mutedText}>Large Text & UI</span>
              <span
                className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
                  currentContrast >= 4.5
                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                    : currentContrast >= 3.0
                      ? 'bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20'
                      : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20'
                }`}
              >
                {currentContrast >= 4.5 ? 'AAA Pass' : currentContrast >= 3.0 ? 'AA Pass' : 'Fail'}
              </span>
            </div>
          </div>
        </div>

        {/* Side-by-side Live Light & Dark Preview Cards */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="p-3 rounded-xl border flex flex-col gap-1.5 bg-white border-slate-200">
            <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
              <span>Light Preview</span>
              <span>#FFF</span>
            </div>
            <div className="space-y-0.5">
              <p className="text-[11px] font-medium leading-snug" style={{ color: selectedColor }}>
                The quick brown fox jumps...
              </p>
              <p className="text-xs font-bold tracking-tight" style={{ color: selectedColor }}>
                Aa Preview
              </p>
            </div>
          </div>

          <div className="p-3 rounded-xl border flex flex-col gap-1.5 bg-slate-950 border-white/10">
            <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
              <span>Dark Preview</span>
              <span>#0206</span>
            </div>
            <div className="space-y-0.5">
              <p className="text-[11px] font-medium leading-snug" style={{ color: selectedColor }}>
                The quick brown fox jumps...
              </p>
              <p className="text-xs font-bold tracking-tight" style={{ color: selectedColor }}>
                Aa Preview
              </p>
            </div>
          </div>
        </div>

        {/* Side-by-side Numeric Indicators */}
        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <div className="iced-control px-3 py-2 rounded-xl flex items-center justify-between">
            <span className={`font-mono text-[11px] ${mutedText}`}>On Light</span>
            <span
              className={`font-mono font-semibold tabular-nums ${
                contrastWhite >= 4.5
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {contrastWhite.toFixed(1)}:1 {contrastWhite >= 7.0 ? 'AAA' : contrastWhite >= 4.5 ? 'AA' : 'Fail'}
            </span>
          </div>

          <div className="iced-control px-3 py-2 rounded-xl flex items-center justify-between">
            <span className={`font-mono text-[11px] ${mutedText}`}>On Dark</span>
            <span
              className={`font-mono font-semibold tabular-nums ${
                contrastDark >= 4.5
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {contrastDark.toFixed(1)}:1 {contrastDark >= 7.0 ? 'AAA' : contrastDark >= 4.5 ? 'AA' : 'Fail'}
            </span>
          </div>
        </div>
      </section>
    );
  }
);

const ColorValuesSection = React.memo(
  ({
    selectedColor,
    isBgLight,
    copyToClipboard,
  }: {
    selectedColor: string;
    isBgLight: boolean;
    copyToClipboard: (text: string, label?: string) => void;
  }) => {
    const values = useMemo(() => {
      try {
        const c = chroma(selectedColor);
        const [r, g, b] = c.rgb();
        const [h, s, l] = c.hsl();
        const [okL, okC, okH] = c.oklch();
        return {
          hex: c.hex().toUpperCase(),
          rgb: `rgb(${r}, ${g}, ${b})`,
          hsl: `hsl(${isNaN(h) ? 0 : Math.round(h)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`,
          oklch: `oklch(${(okL * 100).toFixed(1)}% ${okC.toFixed(3)} ${isNaN(okH) ? 0 : Math.round(okH)})`,
        };
      } catch (_) {
        return {
          hex: selectedColor.toUpperCase(),
          rgb: 'rgb(17, 255, 170)',
          hsl: 'hsl(159, 100%, 53%)',
          oklch: 'oklch(87.8% 0.193 159)',
        };
      }
    }, [selectedColor]);

    const rows = [
      { label: 'HEX', value: values.hex },
      { label: 'RGB', value: values.rgb },
      { label: 'HSL', value: values.hsl },
      { label: 'OKLCH', value: values.oklch },
    ];

    return (
      <section
        className={`iced-surface rounded-3xl p-6 space-y-4 transition-colors duration-300 pointer-events-auto ${
          isBgLight ? 'text-slate-900' : 'text-white'
        }`}
      >
        <h3 className="text-sm font-semibold flex items-center gap-2">
          <Layers className="w-4 h-4 text-indigo-500" /> Color Formats
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {rows.map((row) => (
            <button
              key={row.label}
              onClick={() => copyToClipboard(row.value, `Copied ${row.label}: ${row.value}`)}
              className={`iced-control group text-left px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                isBgLight ? 'hover:bg-white/80' : 'hover:bg-white/[0.09]'
              }`}
              title={`Copy ${row.label}`}
            >
              <div className="min-w-0">
                <span className={`text-[10px] font-semibold block ${isBgLight ? 'text-slate-400' : 'text-slate-500'}`}>
                  {row.label}
                </span>
                <span className="font-mono text-xs sm:text-sm font-medium tabular-nums truncate block">
                  {row.value}
                </span>
              </div>
              <Copy
                className={`w-3.5 h-3.5 shrink-0 opacity-40 group-hover:opacity-100 transition-opacity ${
                  isBgLight ? 'text-slate-600' : 'text-slate-300'
                }`}
              />
            </button>
          ))}
        </div>
      </section>
    );
  }
);

const ShadesAndTintsPanel = React.memo(
  ({
    selectedColor,
    isBgLight,
    setSelectedColor,
    copyToClipboard,
  }: {
    selectedColor: string;
    isBgLight: boolean;
    setSelectedColor: (color: string) => void;
    copyToClipboard: (text: string, label?: string) => void;
  }) => {
    const steps = useMemo(() => generateShadesAndTints(selectedColor), [selectedColor]);

    return (
      <section
        className={`iced-surface rounded-3xl p-6 space-y-4 transition-colors duration-300 pointer-events-auto ${
          isBgLight ? 'text-slate-900' : 'text-white'
        }`}
      >
        <div className="flex items-center justify-between gap-4">
          <h3 className="text-sm font-semibold">Tonal Scale (100–900)</h3>
          <button
            onClick={() =>
              copyToClipboard(
                formatCssVariables(
                  steps.map((s) => s.hex),
                  'shade'
                ),
                'Copied tonal scale CSS variables'
              )
            }
            className={`text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              isBgLight ? 'text-indigo-600 hover:text-indigo-700' : 'text-indigo-400 hover:text-indigo-300'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" /> Copy CSS Scale
          </button>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-9 gap-2">
          {steps.map((step) => {
            const isLight = fastIsColorLight(step.hex);
            return (
              <div key={step.label} className="group space-y-1.5">
                <button
                  onClick={() => setSelectedColor(step.hex)}
                  onDoubleClick={() => copyToClipboard(step.hex)}
                  className="w-full h-14 rounded-xl border border-black/10 dark:border-white/10 transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer flex items-end justify-center p-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                  style={{ backgroundColor: step.hex }}
                  title={`Apply ${step.hex} (double-click to copy)`}
                >
                  <span
                    className={`text-[10px] font-mono font-bold tabular-nums opacity-75 group-hover:opacity-100 ${
                      isLight ? 'text-slate-900' : 'text-white'
                    }`}
                  >
                    {step.label}
                  </span>
                </button>
                <button
                  onClick={() => copyToClipboard(step.hex)}
                  className={`w-full text-center font-mono text-[10px] tabular-nums truncate block cursor-pointer transition-colors ${
                    isBgLight ? 'text-slate-500 hover:text-slate-900' : 'text-slate-400 hover:text-white'
                  }`}
                  title={`Copy ${step.hex}`}
                >
                  {step.hex}
                </button>
              </div>
            );
          })}
        </div>
      </section>
    );
  }
);

const HarmonyGeneratorPanel = React.memo(
  ({
    palette,
    harmonyType,
    setHarmonyType,
    isBgLight,
    setSelectedColor,
    copyToClipboard,
    showToast,
  }: {
    palette: string[];
    harmonyType: HarmonyType;
    setHarmonyType: (type: HarmonyType) => void;
    isBgLight: boolean;
    setSelectedColor: (color: string) => void;
    copyToClipboard: (text: string, label?: string) => void;
    showToast: (msg: string) => void;
  }) => {
    return (
      <section
        className={`iced-surface rounded-3xl p-6 space-y-6 transition-colors duration-300 pointer-events-auto ${
          isBgLight ? 'text-slate-900' : 'text-white'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-semibold flex items-center gap-2">
            <Palette className="w-4 h-4 text-indigo-500" /> Harmony Generator
          </h2>

          <div className="flex items-center gap-3">
            <button
              onClick={() => copyToClipboard(formatCssVariables(palette, harmonyType), 'Copied harmony CSS variables')}
              className={`text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                isBgLight ? 'text-slate-600 hover:text-slate-900' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" /> Copy CSS
            </button>
            <button
              onClick={() => {
                downloadPaletteAsPng(palette, `palette-${harmonyType}.png`);
                showToast('Exported harmony palette PNG');
              }}
              className={`text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                isBgLight ? 'text-indigo-600 hover:text-indigo-700' : 'text-indigo-400 hover:text-indigo-300'
              }`}
            >
              <Download className="w-3.5 h-3.5" /> Export PNG
            </button>
          </div>
        </div>

        <div
          role="group"
          aria-label="Color harmony modes"
          className="iced-control flex flex-wrap items-center gap-1 p-1 rounded-2xl"
        >
          {(['analogous', 'complementary', 'triadic', 'tetradic', 'monochromatic'] as HarmonyType[]).map(
            (type) => (
              <button
                key={type}
                type="button"
                aria-pressed={harmonyType === type}
                onClick={() => setHarmonyType(type)}
                className={`flex-1 min-w-[108px] text-center px-3 py-2 rounded-xl text-xs font-semibold capitalize transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                  harmonyType === type
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : isBgLight
                      ? 'text-slate-700 hover:text-slate-900 hover:bg-white/75'
                      : 'text-slate-300 hover:text-white hover:bg-white/10'
                }`}
              >
                {type}
              </button>
            )
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {palette.map((color, index) => {
            const isSwatchLight = fastIsColorLight(color);
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0.75, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.16, delay: index * 0.02 }}
                className="group relative"
              >
                <button
                  type="button"
                  onClick={() => setSelectedColor(color)}
                  className="w-full h-40 rounded-2xl border border-black/10 dark:border-white/10 transition-transform duration-200 group-hover:-translate-y-1 cursor-pointer overflow-hidden relative block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                  style={{ backgroundColor: color }}
                  aria-label={`Apply ${color} as base color`}
                >
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/15 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                    <span
                      className={`text-xs font-semibold px-3 py-1.5 rounded-lg backdrop-blur-md ${
                        isSwatchLight ? 'bg-white/80 text-slate-950' : 'bg-black/45 text-white'
                      }`}
                    >
                      Apply Base
                    </span>
                  </div>
                </button>
                <div className="mt-2.5 flex items-center justify-between px-1">
                  <span
                    className={`font-mono text-xs font-semibold tabular-nums ${
                      isBgLight ? 'text-slate-700' : 'text-slate-200'
                    }`}
                  >
                    {color.toUpperCase()}
                  </span>
                  <button
                    onClick={() => copyToClipboard(color.toUpperCase())}
                    className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                      isBgLight
                        ? 'hover:bg-slate-100 text-slate-500 hover:text-slate-900'
                        : 'hover:bg-white/10 text-slate-400 hover:text-white'
                    }`}
                    title={`Copy ${color.toUpperCase()}`}
                    aria-label={`Copy ${color.toUpperCase()}`}
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>
    );
  }
);

export default function App() {
  const [atmosphere, setAtmosphere] = useState<AtmosphereSettings>(() => loadAtmosphereSettings());

  const [selectedColor, setSelectedColor] = useState('#11FFAA');
  const [pickerColor, setPickerColor] = useState('#11FFAA');
  const [copied, setCopied] = useState(false);
  const [copiedImage, setCopiedImage] = useState(false);
  const [harmonyType, setHarmonyType] = useState<HarmonyType>('analogous');
  const [palette, setPalette] = useState<string[]>([]);
  const [currentMode, setCurrentMode] = useState<'colorcraft' | 'palettecraft'>('colorcraft');
  const [showRiverWarning, setShowRiverWarning] = useState(false);
  const [showBlobsWarning, setShowBlobsWarning] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [customHex, setCustomHex] = useState('11FFAA');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [blobResetNonce, setBlobResetNonce] = useState(0);
  const toastTimerRef = useRef<number | null>(null);
  const isHexFocusedRef = useRef(false);

  const supportsEyeDropper = typeof window !== 'undefined' && 'EyeDropper' in window;

  // Persist atmosphere settings to cookie + localStorage on every change
  useEffect(() => {
    saveAtmosphereSettings(atmosphere);
  }, [atmosphere]);

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', atmosphere.isDarkMode);
    }
  }, [atmosphere.isDarkMode]);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2200);
  }, []);

  useEffect(() => {
    setPickerColor(selectedColor);
    if (!isHexFocusedRef.current) {
      setCustomHex(selectedColor.replace('#', ''));
    }
  }, [selectedColor]);

  const updatePalette = useCallback(() => {
    setPalette(generateHarmony(selectedColor, harmonyType));
  }, [selectedColor, harmonyType]);

  useEffect(() => {
    updatePalette();
  }, [updatePalette]);

  const handleColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPickerColor(e.target.value.toUpperCase());
  };

  const handleHexInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/[^0-9A-Fa-f]/g, '').slice(0, 6);
    setCustomHex(val);

    // Only auto-apply 6-digit hex live so 3-digit shorthand (e.g. "11f" on the way to "11ffaa") never overwrites typing
    if (val.length === 6 && chroma.valid('#' + val)) {
      setSelectedColor(chroma('#' + val).hex().toUpperCase());
    }
  }, []);

  const handleHexFocus = useCallback(() => {
    isHexFocusedRef.current = true;
  }, []);

  const handleHexBlur = useCallback(() => {
    isHexFocusedRef.current = false;
    if ((customHex.length === 3 || customHex.length === 6) && chroma.valid('#' + customHex)) {
      const normalized = chroma('#' + customHex).hex().toUpperCase();
      setSelectedColor(normalized);
      setCustomHex(normalized.replace('#', ''));
    } else {
      setCustomHex(selectedColor.replace('#', ''));
    }
  }, [customHex, selectedColor]);

  const handleHexKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.currentTarget.blur();
    }
  }, []);

  const handleColorBlur = () => {
    setSelectedColor(pickerColor);
  };

  const copyToClipboard = useCallback(
    (text: string, label?: string) => {
      navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
      showToast(label || `Copied ${text}`);
    },
    [showToast]
  );

  const handleCopyImage = async (color: string) => {
    const success = await copyColorImageToClipboard(color);
    if (success) {
      setCopiedImage(true);
      setTimeout(() => setCopiedImage(false), 1800);
      showToast('Copied 1200×1200 swatch image');
    } else {
      showToast('Clipboard image copy not supported in this browser');
    }
  };

  const handleEyeDropper = async () => {
    try {
      const EyeDropperCtor = (window as unknown as { EyeDropper: new () => { open: () => Promise<{ sRGBHex: string }> } }).EyeDropper;
      const dropper = new EyeDropperCtor();
      const result = await dropper.open();
      if (result?.sRGBHex) {
        const hex = result.sRGBHex.toUpperCase();
        setSelectedColor(hex);
        showToast(`Sampled ${hex}`);
      }
    } catch (_) {
      // User cancelled eyedropper
    }
  };

  const generateRandomColor = useCallback(() => {
    setSelectedColor(chroma.random().hex().toUpperCase());
  }, []);

  const handleResetAtmosphere = () => {
    const defaults = resetAtmosphereSettings();
    setAtmosphere(defaults);
    showToast('Atmosphere settings reset to defaults');
  };

  const isPickerColorLight = useMemo(() => {
    try {
      return fastIsColorLight(pickerColor);
    } catch (_) {
      return false;
    }
  }, [pickerColor]);

  const { isDarkMode, showStars, showRiver, showBlobs, showCornerGlow, intensity, hasAcceptedRiverWarning, hasAcceptedBlobsWarning } =
    atmosphere;

  const isBgLight = !isDarkMode;
  const intensityFactor = intensity / 100;
  const activeLayerCount = [showStars, showCornerGlow, showRiver, showBlobs].filter(Boolean).length;

  const bgBaseColor = isDarkMode ? '#334155' : '#cbd5e1';
  const bgRgb = useMemo(() => fastHexToRgb(bgBaseColor), [bgBaseColor]);

  return (
    <div
      className={`min-h-screen font-sans selection:bg-indigo-500/30 relative overflow-x-hidden transition-colors duration-300 ${
        isBgLight ? 'text-slate-900' : 'text-slate-100'
      }`}
      style={
        {
          backgroundColor: isDarkMode ? '#09090b' : '#f8fafc',
          transition: 'background-color 600ms cubic-bezier(0.4, 0, 0.2, 1)',
          '--selected-color': selectedColor,
          '--blob-color': selectedColor,
        } as React.CSSProperties
      }
    >
      {/* Dynamic Atmospheric Corner Glows */}
      {showCornerGlow && (
        <div
          className="fixed inset-0 pointer-events-none transition-opacity duration-700"
          style={{
            opacity: intensityFactor,
            background: `
              radial-gradient(circle at 0% 0%, rgba(${bgRgb[0]}, ${bgRgb[1]}, ${bgRgb[2]}, ${isDarkMode ? 0.35 : 0.38}) 0%, transparent 60%),
              radial-gradient(circle at 100% 0%, rgba(${bgRgb[0]}, ${bgRgb[1]}, ${bgRgb[2]}, ${isDarkMode ? 0.2 : 0.24}) 0%, transparent 50%),
              radial-gradient(circle at 100% 100%, rgba(${bgRgb[0]}, ${bgRgb[1]}, ${bgRgb[2]}, ${isDarkMode ? 0.3 : 0.34}) 0%, transparent 60%),
              radial-gradient(circle at 0% 100%, rgba(${bgRgb[0]}, ${bgRgb[1]}, ${bgRgb[2]}, ${isDarkMode ? 0.25 : 0.28}) 0%, transparent 50%)
            `,
          }}
        />
      )}

      {/* Animated Background Effects */}
      <AnimatePresence>
        {showRiver && <FlowingRiver key="flowing-river" color={selectedColor} isBgLight={isBgLight} intensityFactor={intensityFactor} />}
        {showBlobs && (
          <FloatingBlobs
            key="floating-blobs"
            isBgLight={isBgLight}
            intensityFactor={intensityFactor}
            resetNonce={blobResetNonce}
          />
        )}
        {showStars && <Glitter key="glitter" intensityFactor={intensityFactor} />}
      </AnimatePresence>

      {/* GPU River Warning Modal */}
      <AnimatePresence>
        {showRiverWarning && (
          <motion.div
            key="river-warning-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/50 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 12 }}
              className={`iced-surface max-w-sm w-full p-7 rounded-3xl ${
                isDarkMode ? 'text-white' : 'text-slate-900'
              }`}
            >
              <div className="w-12 h-12 bg-amber-500/10 rounded-2xl flex items-center justify-center mb-5">
                <Waves className="w-6 h-6 text-amber-500" />
              </div>
              <h3 className="text-lg font-bold mb-2">Enable Flowing River?</h3>
              <p className={`text-sm leading-relaxed mb-6 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                This ambient blur shader uses continuous GPU compositing and may increase battery or graphics load on some devices.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowRiverWarning(false)}
                  className={`flex-1 py-2.5 rounded-xl font-semibold text-sm transition-colors cursor-pointer ${
                    isDarkMode ? 'bg-white/5 hover:bg-white/10 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    setAtmosphere((prev) => ({
                      ...prev,
                      showRiver: true,
                      hasAcceptedRiverWarning: true,
                    }));
                    setShowRiverWarning(false);
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition-colors cursor-pointer"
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
            key="blobs-warning-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/50 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 12 }}
              className={`iced-surface max-w-sm w-full p-7 rounded-3xl ${
                isDarkMode ? 'text-white' : 'text-slate-900'
              }`}
            >
              <div className="w-12 h-12 bg-amber-500/10 rounded-2xl flex items-center justify-center mb-5">
                <Layers className="w-6 h-6 text-amber-500" />
              </div>
              <h3 className="text-lg font-bold mb-2">Enable Floating Blobs?</h3>
              <p className={`text-sm leading-relaxed mb-6 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                Floating Blobs render multiple large blurred layers and can be graphics-intensive on older hardware.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowBlobsWarning(false)}
                  className={`flex-1 py-2.5 rounded-xl font-semibold text-sm transition-colors cursor-pointer ${
                    isDarkMode ? 'bg-white/5 hover:bg-white/10 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    setAtmosphere((prev) => ({
                      ...prev,
                      showBlobs: true,
                      hasAcceptedBlobsWarning: true,
                    }));
                    setShowBlobsWarning(false);
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition-colors cursor-pointer"
                >
                  Turn On
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative z-10 min-h-screen flex flex-col pointer-events-none">
        <Header
          isDarkMode={isDarkMode}
          toggleDarkMode={() => setAtmosphere((prev) => ({ ...prev, isDarkMode: !prev.isDarkMode }))}
          isBgLight={isBgLight}
          showSettings={showSettings}
          setShowSettings={setShowSettings}
          currentMode={currentMode}
          setCurrentMode={setCurrentMode}
          activeLayerCount={activeLayerCount}
        />

        {/* Atmosphere Settings Slide Drawer */}
        <AnimatePresence>
          {showSettings && (
            <motion.div
              key="atmosphere-drawer-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowSettings(false)}
              className="fixed inset-0 z-[80] bg-black/40 backdrop-blur-sm cursor-pointer pointer-events-auto"
            />
          )}
          {showSettings && (
            <motion.aside
              key="atmosphere-drawer-panel"
              aria-label="Atmosphere Settings"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 260 }}
              className={`iced-drawer fixed right-0 top-0 bottom-0 w-full max-w-md z-[90] flex flex-col transition-colors duration-300 pointer-events-auto ${
                isBgLight ? 'text-slate-900' : 'text-white'
              }`}
            >
                <div
                  className={`p-6 border-b flex items-center justify-between ${
                    isBgLight ? 'border-slate-900/10' : 'border-white/10'
                  }`}
                >
                  <div>
                    <h3 className="text-lg font-bold flex items-center gap-2">
                      <Sliders className="w-5 h-5 text-indigo-500" />
                      Atmosphere Settings
                    </h3>
                    <p className={`text-xs mt-0.5 ${isBgLight ? 'text-slate-500' : 'text-slate-400'}`}>
                      Customize workspace lighting, layers, and theme
                    </p>
                  </div>
                  <button
                    onClick={() => setShowSettings(false)}
                    aria-label="Close Atmosphere Settings"
                    className={`p-2 rounded-xl transition-colors cursor-pointer ${
                      isBgLight ? 'hover:bg-slate-100 text-slate-600' : 'hover:bg-white/10 text-slate-300'
                    }`}
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-5 space-y-6">
                  {/* Surface Appearance */}
                  <div className="space-y-2.5">
                    <span className={`text-xs font-semibold block px-1 ${isBgLight ? 'text-slate-500' : 'text-slate-400'}`}>
                      Appearance
                    </span>
                    <div
                      className={`grid grid-cols-2 gap-2 p-1 rounded-2xl border ${
                        isBgLight ? 'bg-slate-100 border-slate-200' : 'bg-white/[0.04] border-white/10'
                      }`}
                    >
                      <button
                        onClick={() => setAtmosphere((prev) => ({ ...prev, isDarkMode: false }))}
                        className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                          !isDarkMode
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <Sun className="w-3.5 h-3.5" /> Light Canvas
                      </button>
                      <button
                        onClick={() => setAtmosphere((prev) => ({ ...prev, isDarkMode: true }))}
                        className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                          isDarkMode
                            ? 'bg-slate-800 text-white shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <Moon className="w-3.5 h-3.5" /> Dark Canvas
                      </button>
                    </div>
                  </div>

                  {/* Active Layers */}
                  <div className="space-y-1">
                    <span className={`text-xs font-semibold block px-1 mb-2 ${isBgLight ? 'text-slate-500' : 'text-slate-400'}`}>
                      Ambient Layers
                    </span>

                    <AtmosphereSwitch
                      label="Twinkly Stars"
                      description="Subtle flickering particles tinted with your active color."
                      icon={Sparkles}
                      checked={showStars}
                      isBgLight={isBgLight}
                      onChange={() => setAtmosphere((prev) => ({ ...prev, showStars: !prev.showStars }))}
                    />

                    <AtmosphereSwitch
                      label="Ambient Corner Glow"
                      description="Soft radial corner lighting framing the workspace."
                      icon={Sun}
                      checked={showCornerGlow}
                      isBgLight={isBgLight}
                      onChange={() => setAtmosphere((prev) => ({ ...prev, showCornerGlow: !prev.showCornerGlow }))}
                    />

                    <AtmosphereSwitch
                      label="Flowing River"
                      description="Diagonal gradient ribbon animated across the background."
                      icon={Waves}
                      checked={showRiver}
                      isBgLight={isBgLight}
                      onChange={() => {
                        if (!showRiver) {
                          if (hasAcceptedRiverWarning) {
                            setAtmosphere((prev) => ({ ...prev, showRiver: true }));
                          } else {
                            setShowRiverWarning(true);
                          }
                        } else {
                          setAtmosphere((prev) => ({ ...prev, showRiver: false }));
                        }
                      }}
                    />

                    <AtmosphereSwitch
                      label="Floating Blobs"
                      description="Interactive ambient blobs — drag them anywhere across the canvas."
                      icon={Layers}
                      checked={showBlobs}
                      isBgLight={isBgLight}
                      onChange={() => {
                        if (!showBlobs) {
                          if (hasAcceptedBlobsWarning) {
                            setAtmosphere((prev) => ({ ...prev, showBlobs: true }));
                          } else {
                            setShowBlobsWarning(true);
                          }
                        } else {
                          setAtmosphere((prev) => ({ ...prev, showBlobs: false }));
                        }
                      }}
                    />

                    {showBlobs && (
                      <div className="px-3.5 pt-1 pb-2 flex items-center justify-between gap-3">
                        <span className={`text-xs ${isBgLight ? 'text-slate-500' : 'text-slate-400'}`}>
                          Grab blobs in canvas margins to reposition
                        </span>
                        <button
                          onClick={() => {
                            setBlobResetNonce((n) => n + 1);
                            showToast('Reset blob positions');
                          }}
                          className={`iced-control px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer shrink-0 transition-colors ${
                            isBgLight ? 'text-slate-700 hover:bg-white/80' : 'text-slate-200 hover:bg-white/10'
                          }`}
                        >
                          Reset Blobs
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Intensity Slider */}
                  <div className="iced-control p-4 rounded-2xl space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold">Effect Intensity</span>
                      <span className="font-mono font-semibold tabular-nums text-indigo-500">
                        {intensity}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={20}
                      max={100}
                      step={5}
                      value={intensity}
                      onChange={(e) =>
                        setAtmosphere((prev) => ({
                          ...prev,
                          intensity: parseInt(e.target.value, 10),
                        }))
                      }
                      aria-label="Atmosphere intensity"
                      className="w-full studio-slider cursor-pointer bg-slate-200 dark:bg-slate-800"
                    />
                    <div className={`flex justify-between text-[11px] ${isBgLight ? 'text-slate-400' : 'text-slate-500'}`}>
                      <span>Subtle</span>
                      <span>Balanced</span>
                      <span>Vivid</span>
                    </div>
                  </div>

                  {/* Cookie / Site Data Info */}
                  <div
                    className={`p-3.5 rounded-2xl border flex items-start gap-2.5 text-xs ${
                      isBgLight
                        ? 'bg-indigo-50/70 border-indigo-200/70 text-indigo-900'
                        : 'bg-indigo-950/30 border-indigo-500/20 text-indigo-200'
                    }`}
                  >
                    <Cookie className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">
                      Your atmosphere layers, intensity, and canvas theme are saved automatically in your browser cookies and site data.
                    </span>
                  </div>
                </div>

                <div
                  className={`p-5 border-t flex items-center justify-between gap-3 ${
                    isBgLight ? 'border-slate-200 bg-slate-50/60' : 'border-white/10 bg-white/[0.02]'
                  }`}
                >
                  <button
                    onClick={handleResetAtmosphere}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      isBgLight
                        ? 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
                        : 'text-slate-400 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset Defaults
                  </button>
                  <button
                    onClick={() => setShowSettings(false)}
                    className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </motion.aside>
          )}
        </AnimatePresence>

        {/* Main Studio Viewport */}
        <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 flex-1 pointer-events-none">
          <AnimatePresence mode="wait">
            {currentMode === 'colorcraft' ? (
              <motion.div
                key="colorcraft-view"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="grid lg:grid-cols-12 gap-8 items-start pointer-events-none"
              >
                {/* Left Column: Main Color Swatch, Custom HEX, Contrast */}
                <div className="lg:col-span-5 space-y-6 pointer-events-none">
                  <section
                    className={`iced-surface rounded-3xl p-6 space-y-5 transition-colors duration-300 pointer-events-auto ${
                      isBgLight ? 'text-slate-900' : 'text-white'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-semibold flex items-center gap-2">
                        <Zap className="w-4 h-4 text-indigo-500" /> Active Color
                      </h2>
                      <div className="flex items-center gap-2">
                        {supportsEyeDropper && (
                          <button
                            onClick={handleEyeDropper}
                            className={`iced-control px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                              isBgLight ? 'text-slate-700 hover:bg-white/80' : 'text-slate-200 hover:bg-white/10'
                            }`}
                            title="Sample color from screen"
                          >
                            <Pipette className="w-3.5 h-3.5 text-indigo-500" /> Pick
                          </button>
                        )}
                        <button
                          onClick={generateRandomColor}
                          className={`iced-control px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                            isBgLight ? 'text-slate-700 hover:bg-white/80' : 'text-slate-200 hover:bg-white/10'
                          }`}
                        >
                          <RefreshCw className="w-3.5 h-3.5 text-indigo-500" /> Randomize
                        </button>
                      </div>
                    </div>

                    {/* Interactive Swatch Canvas */}
                    <div
                      className="w-full aspect-[4/3] rounded-2xl overflow-hidden relative border border-black/10 dark:border-white/15 group cursor-pointer"
                      style={{ backgroundColor: pickerColor }}
                    >
                      <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center z-10 pointer-events-none">
                        <motion.span
                          initial={{ opacity: 0.7, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          key={selectedColor}
                          className={`text-4xl sm:text-5xl font-extrabold tracking-tight font-mono tabular-nums ${
                            isPickerColorLight ? 'text-slate-950' : 'text-white'
                          }`}
                        >
                          {pickerColor.toUpperCase()}
                        </motion.span>
                        <span
                          className={`text-xs font-medium mt-2 ${
                            isPickerColorLight ? 'text-slate-900/70' : 'text-white/75'
                          }`}
                        >
                          Click canvas to open color picker
                        </span>
                      </div>

                      <input
                        type="color"
                        value={pickerColor}
                        onChange={handleColorChange}
                        onBlur={handleColorBlur}
                        aria-label="Pick active color"
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-0"
                      />
                    </div>

                    {/* Crisp Action Toolbar */}
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        onClick={() => copyToClipboard(pickerColor.toUpperCase())}
                        className={`iced-control px-3 py-2.5 rounded-xl flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          isBgLight ? 'text-slate-800 hover:bg-white/80' : 'text-slate-100 hover:bg-white/10'
                        }`}
                      >
                        {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5 text-indigo-500" />}
                        {copied ? 'Copied' : 'Copy HEX'}
                      </button>

                      <button
                        onClick={() => handleCopyImage(pickerColor)}
                        className={`iced-control px-3 py-2.5 rounded-xl flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          isBgLight ? 'text-slate-800 hover:bg-white/80' : 'text-slate-100 hover:bg-white/10'
                        }`}
                      >
                        {copiedImage ? (
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                        ) : (
                          <ImageIcon className="w-3.5 h-3.5 text-indigo-500" />
                        )}
                        {copiedImage ? 'Copied' : 'Copy PNG'}
                      </button>

                      <button
                        onClick={() => {
                          downloadColorAsPng(pickerColor, `color-${pickerColor.replace('#', '')}.png`);
                          showToast('Exported 4K color PNG');
                        }}
                        className="px-3 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Export PNG
                      </button>
                    </div>
                  </section>

                  <CustomHexSection
                    customHex={customHex}
                    handleHexInputChange={handleHexInputChange}
                    handleHexFocus={handleHexFocus}
                    handleHexBlur={handleHexBlur}
                    handleHexKeyDown={handleHexKeyDown}
                    isBgLight={isBgLight}
                  />

                  <ContrastCheckerSection selectedColor={selectedColor} isBgLight={isBgLight} />
                </div>

                {/* Right Column: Harmony, Tonal Scale, Color Formats */}
                <div className="lg:col-span-7 space-y-6 pointer-events-none">
                  <HarmonyGeneratorPanel
                    palette={palette}
                    harmonyType={harmonyType}
                    setHarmonyType={setHarmonyType}
                    isBgLight={isBgLight}
                    setSelectedColor={setSelectedColor}
                    copyToClipboard={copyToClipboard}
                    showToast={showToast}
                  />

                  <ShadesAndTintsPanel
                    selectedColor={selectedColor}
                    isBgLight={isBgLight}
                    setSelectedColor={setSelectedColor}
                    copyToClipboard={copyToClipboard}
                  />

                  <ColorValuesSection
                    selectedColor={selectedColor}
                    isBgLight={isBgLight}
                    copyToClipboard={copyToClipboard}
                  />
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="palettecraft-view"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="w-full pointer-events-none"
              >
                <PaletteCraft
                  isBgLight={isBgLight}
                  activeColor={selectedColor}
                  setActiveColor={setSelectedColor}
                  copyToClipboard={copyToClipboard}
                  showToast={showToast}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <footer
          className={`max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 border-t mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 transition-colors duration-300 pointer-events-auto ${
            isBgLight ? 'border-slate-900/10 text-slate-600' : 'border-white/10 text-slate-400'
          }`}
        >
          <div className="flex items-center gap-2 text-xs font-semibold">
            <BrandLogo className="w-5 h-5 shrink-0" />
            <span>ColorCraft Studio</span>
          </div>
          <p className="text-xs text-center">
            Precision color selection, WCAG contrast checks, and instant PNG or CSS export.
          </p>
        </footer>
      </div>

      {/* Floating Studio Toast */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            key="studio-toast"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.18 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[110] pointer-events-none"
          >
            <div
              className={`px-4 py-2.5 rounded-xl shadow-xl border text-xs font-semibold flex items-center gap-2 whitespace-nowrap ${
                isBgLight
                  ? 'bg-slate-900 text-white border-slate-800'
                  : 'bg-white text-slate-900 border-slate-200'
              }`}
            >
              <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              <span>{toastMessage}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
