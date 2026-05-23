import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Trash2, 
  Lock, 
  Unlock, 
  Copy, 
  Check, 
  Download, 
  Sparkles, 
  Palette, 
  FolderHeart, 
  RefreshCw, 
  SlidersHorizontal, 
  Share2, 
  ChevronRight,
  Eye,
  Sliders,
  Paintbrush,
  Sun,
  Moon,
  TrendingUp,
  RotateCcw,
  Blend,
  Zap,
  ArrowRightLeft,
  Minimize2,
  Maximize2
} from 'lucide-react';
import chroma from 'chroma-js';
import { downloadPaletteAsPng } from '../lib/colorUtils';

// Simple deterministic pseudo-random number generator using a seed string (e.g., date string "YYYY-MM-DD")
// This ensures the daily colors and palettes are completely identical for all visits within the same calendar day,
// but change predictably, organically and dynamically with every new date.
class SeededRandom {
  private seed: number;
  constructor(seedStr: string) {
    let hash = 0;
    for (let i = 0; i < seedStr.length; i++) {
      hash = seedStr.charCodeAt(i) + ((hash << 5) - hash);
    }
    this.seed = Math.abs(hash);
  }

  // Next float between 0 and 1
  next(): number {
    const x = Math.sin(this.seed++) * 10000;
    return x - Math.floor(x);
  }

  // Next integer in range
  nextInt(min: number, max: number): number {
    return Math.floor(this.next() * (max - min)) + min;
  }

  // Generates a beautiful random HSL color
  nextColor(hueMin = 0, hueMax = 360, satMin = 40, satMax = 95, lightMin = 30, lightMax = 80): string {
    const h = this.nextInt(hueMin, hueMax);
    const s = this.nextInt(satMin, satMax);
    const l = this.nextInt(lightMin, lightMax);
    return chroma.hsl(h, s / 100, l / 100).hex().toUpperCase();
  }
}

// Generate the daily feed algorithmically based on current UTC Date
const useDailyFeed = (feedIteration: number) => {
  return useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0]; // "YYYY-MM-DD"
    const seed = feedIteration === 0 ? todayStr : `${todayStr}-iter-${feedIteration}`;
    const rng = new SeededRandom(seed);

    // Dynamic adjectives and nouns for naming daily items
    const adjs = ['Lunar', 'Solar', 'Velvet', 'Cyber', 'Alpine', 'Kyoto', 'Sahara', 'Nordic', 'Fjord', 'Cosmic', 'Vintage', 'Muted', 'Electric', 'Rustic', 'Oasis', 'Saffron', 'Boreal', 'Neon'];
    const nouns = ['Mist', 'Breeze', 'Glow', 'Horizon', 'Dusk', 'Orchid', 'Forest', 'Oasis', 'Shadow', 'Petal', 'Sands', 'Wave', 'Pulse', 'Aura', 'Ocean', 'Mirage', 'Spire', 'Summit'];

    const getDailyName = (r: SeededRandom) => {
      const a = adjs[r.nextInt(0, adjs.length)];
      const n = nouns[r.nextInt(0, nouns.length)];
      return `${a} ${n}`;
    };

    // 1. Generate exactly 9 beautiful curated colors with specific structural distributions
    const colors = [
      { name: getDailyName(rng) + ' Glow', hex: rng.nextColor(320, 360, 80, 100, 45, 60), desc: 'Algorithmic neon pulse' },
      { name: getDailyName(rng) + ' Garden', hex: rng.nextColor(80, 140, 25, 50, 35, 55), desc: 'Daily organic forest' },
      { name: getDailyName(rng) + ' Mint', hex: rng.nextColor(140, 185, 70, 105, 50, 70), desc: 'Cooling ambient mint' },
      { name: getDailyName(rng) + ' Sorbet', hex: rng.nextColor(10, 40, 75, 95, 60, 75), desc: 'Warm velvet afternoon' },
      { name: getDailyName(rng) + ' Night', hex: rng.nextColor(210, 250, 60, 90, 15, 35), desc: 'Deep cosmic ink' },
      { name: getDailyName(rng) + ' Field', hex: rng.nextColor(260, 300, 50, 80, 50, 70), desc: 'Vintage synth lavender' },
      { name: getDailyName(rng) + ' Rise', hex: rng.nextColor(40, 65, 80, 100, 50, 70), desc: 'Morning dynamic light' },
      { name: getDailyName(rng) + ' Slate', hex: rng.nextColor(0, 360, 5, 20, 15, 30), desc: 'Polished modern rock' },
      { name: getDailyName(rng) + ' Flare', hex: rng.nextColor(65, 80, 85, 100, 45, 60), desc: 'High-contrast electricity' },
    ];

    // 2. Generate exactly 6 beautifully harmonized theme palettes
    const palettes = Array.from({ length: 6 }).map((_, idx) => {
      const baseHue = rng.nextInt(0, 360);
      const paletteColors: string[] = [];
      const schemeType = rng.nextInt(0, 3); // 0 = Monochromatic/Analogous scale, 1 = Triadic, 2 = Complementary spill

      if (schemeType === 0) {
        // Soft gradient step scale
        const sat = rng.nextInt(35, 85);
        for (let j = 0; j < 5; j++) {
          const l = 15 + j * 16 + rng.nextInt(-3, 4);
          paletteColors.push(chroma.hsl((baseHue + j * 12) % 360, sat / 100, l / 100).hex().toUpperCase());
        }
      } else if (schemeType === 1) {
        // Diverse triadic distribution
        const sat = rng.nextInt(60, 90);
        paletteColors.push(chroma.hsl(baseHue, sat / 100, 0.25).hex().toUpperCase());
        paletteColors.push(chroma.hsl(baseHue, sat / 100, 0.55).hex().toUpperCase());
        paletteColors.push(chroma.hsl((baseHue + 120) % 360, (sat - 15) / 100, 0.65).hex().toUpperCase());
        paletteColors.push(chroma.hsl((baseHue + 240) % 360, sat / 100, 0.45).hex().toUpperCase());
        paletteColors.push(chroma.hsl(baseHue, 0.1, 0.9).hex().toUpperCase());
      } else {
        // High-contrast complementary scheme
        const sat = rng.nextInt(65, 95);
        const compHue = (baseHue + 180) % 360;
        paletteColors.push(chroma.hsl(baseHue, sat / 100, 0.2).hex().toUpperCase());
        paletteColors.push(chroma.hsl(baseHue, sat / 100, 0.45).hex().toUpperCase());
        paletteColors.push(chroma.hsl(baseHue, (sat - 20) / 100, 0.7).hex().toUpperCase());
        paletteColors.push(chroma.hsl(compHue, sat / 100, 0.5).hex().toUpperCase());
        paletteColors.push(chroma.hsl(compHue, (sat - 20) / 100, 0.8).hex().toUpperCase());
      }

      const descriptions = [
        'Hazy coastal summer ambience',
        'Vibrant electrified digital landscape',
        'Soothing balanced evergreen retreat',
        'Crisp northern dawn and mountain steel',
        'Warm roasted espresso and sweet milk',
        'Lush desert twilight wildflower'
      ];

      return {
        name: getDailyName(rng),
        colors: paletteColors,
        desc: descriptions[idx] || 'Harmonized algorithmic color matrix'
      };
    });

    return { colors, palettes, dateString: todayStr };
  }, [feedIteration]);
};

// Name utilities
const ADJECTIVES = ['Silent', 'Cosmic', 'Warm', 'Electric', 'Rustic', 'Cyber', 'Neon', 'Muted', 'Sunkissed', 'Pastel', 'Vintage', 'Frozen', 'Velvet', 'Earthy', 'Radiant', 'Satin', 'Lunar', 'Solar', 'Coastal', 'Obsidian', 'Lush', 'Aero', 'Prismatic', 'Nordic'];
const NOUNS = ['Sage', 'Horizon', 'Dusk', 'Orchid', 'Forest', 'Oasis', 'Ocean', 'Mirage', 'Breeze', 'Meadow', 'Sand', 'Petal', 'Mist', 'Glow', 'Wave', 'Pulse', 'Haven', 'Dream', 'Flame', 'Crush', 'Twilight', 'Steel', 'Aura', 'Bloom'];

const generateFunkyName = (): string => {
  const adj = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
  const noun = NOUNS[Math.floor(Math.random() * NOUNS.length)];
  return `${adj} ${noun}`;
};

interface PaletteCraftProps {
  isBgLight: boolean;
  activeColor: string;
  setActiveColor: (color: string) => void;
  copyToClipboard: (text: string) => void;
}

export const PaletteCraft: React.FC<PaletteCraftProps> = ({
  isBgLight,
  activeColor,
  setActiveColor,
  copyToClipboard
}) => {
  const [feedIteration, setFeedIteration] = useState(0);
  const dailyFeed = useDailyFeed(feedIteration);

  // Active Draft Colors Workspace
  const [draftColors, setDraftColors] = useState<string[]>(['#11FFAA', '#3FEEB6', '#9D4EDD', '#00F0FF', '#FF007F']);
  const [lockedSlots, setLockedSlots] = useState<boolean[]>([false, false, false, false, false]);
  const [workspaceName, setWorkspaceName] = useState('');
  const [activeSlotIndex, setActiveSlotIndex] = useState<number>(0);

  const currentSlotColor = draftColors[activeSlotIndex] || '#11FFAA';

  // Synchronized HEX string state for the left manual text input
  const [typedHex, setTypedHex] = useState<string>(currentSlotColor);

  useEffect(() => {
    setTypedHex(currentSlotColor);
    // Only notify parent when the values are different to avoid infinite state update loops
    if (activeColor !== currentSlotColor) {
      setActiveColor(currentSlotColor);
    }
  }, [currentSlotColor, activeSlotIndex, activeColor, setActiveColor]);

  const handleTypedHexChange = (val: string) => {
    setTypedHex(val);
    let cleanVal = val.trim();
    if (!cleanVal.startsWith('#')) {
      cleanVal = '#' + cleanVal;
    }
    if (chroma.valid(cleanVal)) {
      const hexColor = chroma(cleanVal).hex().toUpperCase();
      setDraftColors(prev => {
        const next = [...prev];
        next[activeSlotIndex] = hexColor;
        return next;
      });
    }
  };

  // Get HSL representation of current slot color
  const hslValues = useMemo(() => {
    try {
      const colorObj = chroma(currentSlotColor);
      const [h, s, l] = colorObj.hsl();
      return {
        h: isNaN(h) ? 0 : Math.round(h),
        s: Math.round(s * 100),
        l: Math.round(l * 100),
      };
    } catch (_) {
      return { h: 180, s: 75, l: 50 };
    }
  }, [currentSlotColor]);

  const updateHslValue = (channel: 'h' | 's' | 'l', value: number) => {
    try {
      const nextH = channel === 'h' ? value : hslValues.h;
      const nextS = channel === 's' ? value / 100 : hslValues.s / 100;
      const nextL = channel === 'l' ? value / 100 : hslValues.l / 100;

      const newHex = chroma.hsl(nextH, nextS, nextL).hex().toUpperCase();
      setDraftColors(prev => {
        const next = [...prev];
        next[activeSlotIndex] = newHex;
        return next;
      });
    } catch (_) {}
  };

  // Load Saved Library (persistent via LocalStorage)
  const [savedPalettes, setSavedPalettes] = useState<{ id: string; name: string; colors: string[] }[]>(() => {
    try {
      const persisted = localStorage.getItem('colorCraft_paletteLibrary');
      if (persisted) return JSON.parse(persisted);
    } catch (_) {}
    return [
      { id: 'lib1', name: 'Aurora Borealis', colors: ['#050C9C', '#3572EF', '#3ABEF9', '#A7E6FF', '#11FFAA'] },
      { id: 'lib2', name: 'Retro Citrus', colors: ['#E76F51', '#F4A261', '#E9C46A', '#2A9D8F', '#264653'] },
      { id: 'lib3', name: 'Cyber Velvet', colors: ['#FF007F', '#9D4EDD', '#5A189A', '#3C096C', '#11FFAA'] }
    ];
  });

  // Roll first title
  useEffect(() => {
    if (!workspaceName) {
      setWorkspaceName(generateFunkyName());
    }
  }, []);

  // Save to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem('colorCraft_paletteLibrary', JSON.stringify(savedPalettes));
    } catch (_) {}
  }, [savedPalettes]);

  // Read color brightness helper
  const isColorLight = (hex: string): boolean => {
    try {
      return chroma(hex).luminance() > 0.45;
    } catch (_) {
      return false;
    }
  };

  // Helper: Pull current main picker color into active slot
  const pullActiveColorIntoSlot = () => {
    setDraftColors(prev => {
      const next = [...prev];
      next[activeSlotIndex] = activeColor;
      return next;
    });
    copyToClipboard(`✓ Loaded picker color ${activeColor} into Slot ${activeSlotIndex + 1}`);
  };

  // Workspace tools: Smart Gradient Fill 
  // Fills slots 2, 3, 4 linearly using a high-fidelity LCH interpolator between Slot 1 and Slot 5
  const applySmartGradientFill = () => {
    try {
      const start = draftColors[0];
      const end = draftColors[4];
      const intermediateScale = chroma.scale([start, end]).mode('lch').colors(5);
      
      setDraftColors(prev => {
        return prev.map((curr, idx) => {
          if (lockedSlots[idx]) return curr;
          return intermediateScale[idx].toUpperCase();
        });
      });
      copyToClipboard('✓ Generated smart LCH gradient transition');
    } catch (err) {
      copyToClipboard('⚠️ High precision calculation error. Try other color bounds.');
    }
  };

  // Workspace tools: Smart Harmonies
  // Projects active slot color into beautiful geometric HSL relationships across unlocked slots
  const applyHarmonize = (type: 'analogous' | 'triadic' | 'split-complementary' | 'monochrome') => {
    try {
      const rootColor = chroma(draftColors[activeSlotIndex]);
      const hStr = rootColor.get('hsl.h');
      const sVal = rootColor.get('hsl.s');
      const lVal = rootColor.get('hsl.l');

      let colorsSet: string[] = [];

      if (type === 'analogous') {
        colorsSet = [
          rootColor.set('hsl.h', (hStr - 40 + 360) % 360).hex(),
          rootColor.set('hsl.h', (hStr - 20 + 360) % 360).hex(),
          draftColors[activeSlotIndex],
          rootColor.set('hsl.h', (hStr + 20) % 360).hex(),
          rootColor.set('hsl.h', (hStr + 40) % 360).hex(),
        ];
      } else if (type === 'triadic') {
        colorsSet = [
          rootColor.set('hsl.h', (hStr + 120) % 360).set('hsl.l', Math.max(0.2, lVal - 0.15)).hex(),
          rootColor.set('hsl.h', (hStr + 120) % 360).hex(),
          draftColors[activeSlotIndex],
          rootColor.set('hsl.h', (hStr + 240) % 360).hex(),
          rootColor.set('hsl.h', (hStr + 240) % 360).set('hsl.l', Math.min(0.9, lVal + 0.15)).hex(),
        ];
      } else if (type === 'split-complementary') {
        const comp = (hStr + 180) % 360;
        colorsSet = [
          rootColor.set('hsl.h', (comp - 30 + 360) % 360).hex(),
          rootColor.set('hsl.h', (comp + 30) % 360).hex(),
          draftColors[activeSlotIndex],
          rootColor.set('hsl.s', Math.max(0.1, sVal - 0.3)).hex(),
          rootColor.set('hsl.l', Math.max(0.1, lVal - 0.25)).hex(),
        ];
      } else {
        // Monochrome Step Value Gradient
        colorsSet = [
          rootColor.set('hsl.l', 0.18).hex(),
          rootColor.set('hsl.l', 0.38).hex(),
          draftColors[activeSlotIndex],
          rootColor.set('hsl.l', 0.72).hex(),
          rootColor.set('hsl.l', 0.88).hex(),
        ];
      }

      setDraftColors(prev => {
        return prev.map((curr, idx) => {
          if (lockedSlots[idx]) return curr;
          return colorsSet[idx].toUpperCase();
        });
      });
      copyToClipboard(`✓ Crafted smart ${type} workspace harmony`);
    } catch (_) {}
  };

  // Global modifiers: Lighten or Darken entire draft
  const modifyBrighness = (amount: number) => {
    setDraftColors(prev => {
      return prev.map((c, idx) => {
        if (lockedSlots[idx]) return c;
        const colorObj = chroma(c);
        return amount > 0 ? colorObj.brighten(amount).hex().toUpperCase() : colorObj.darken(-amount).hex().toUpperCase();
      });
    });
  };

  // Global modifiers: Saturate or Desaturate entire draft
  const modifySaturation = (amount: number) => {
    setDraftColors(prev => {
      return prev.map((c, idx) => {
        if (lockedSlots[idx]) return c;
        const colorObj = chroma(c);
        return amount > 0 ? colorObj.saturate(amount).hex().toUpperCase() : colorObj.desaturate(-amount).hex().toUpperCase();
      });
    });
  };

  // Global logic: Invert color draft
  const applyInvert = () => {
    setDraftColors(prev => {
      return prev.map((c, idx) => {
        if (lockedSlots[idx]) return c;
        const [r, g, b] = chroma(c).rgb();
        return chroma([255 - r, 255 - g, 255 - b]).hex().toUpperCase();
      });
    });
    copyToClipboard('✓ Inverted color draft colors');
  };

  // Save current active workspace to list
  const saveWorkspaceToLibrary = () => {
    const finalName = workspaceName.trim() || generateFunkyName();
    const item = {
      id: 'lib-' + Date.now(),
      name: finalName,
      colors: [...draftColors],
    };

    setSavedPalettes(prev => [item, ...prev]);
    setWorkspaceName(generateFunkyName());
    copyToClipboard(`✓ Named and added "${finalName}" to library!`);
  };

  // Delete from library
  const deletePaletteFromLibrary = (id: string) => {
    setSavedPalettes(prev => prev.filter(p => p.id !== id));
  };

  // Load to draft helper
  const loadPaletteToWorkspace = (colors: string[], name?: string) => {
    setDraftColors([...colors]);
    setLockedSlots([false, false, false, false, false]);
    if (name) {
      setWorkspaceName('Draft: ' + name);
    }
    copyToClipboard('✓ Loaded into interactive workspace');
  };

  // Copy whole hex list
  const copyWholePalette = (colors: string[]) => {
    copyToClipboard(colors.join(', ').toUpperCase());
  };

  return (
    <div id="palette-craft-root" className={`rounded-[2.5rem] p-6 md:p-8 space-y-8 transition-colors duration-300 ${isBgLight ? 'bg-white/95 border border-black/10 shadow-lg text-slate-900' : 'bg-slate-950/80 border border-white/10 shadow-xl text-white'}`}>
      
      {/* Dynamic Studio Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-black/5 dark:border-white/5 pb-6">
        <div>
          <span className="text-indigo-500 font-bold uppercase tracking-widest text-xs flex items-center gap-1.5 mb-1">
            <Sliders className="w-4 h-4 animate-spin-slow text-indigo-400" />
            Palette Studio
          </span>
          <h2 className="text-2xl font-black tracking-tight">PaletteCraft Studio</h2>
          <p className={`text-xs mt-1 ${isBgLight ? 'text-slate-500 font-medium' : 'text-slate-400'}`}>
            A full-stack color chemistry workshop. Sculpt beautiful arrays using smart micro-utilities, daily feeds, and local history storage.
          </p>
        </div>

        {/* Info badge */}
        <div className={`px-4 py-2 rounded-xl text-[11px] font-mono shrink-0 flex items-center gap-2 border select-none ${isBgLight ? 'bg-slate-100 border-black/5 text-slate-600' : 'bg-white/5 border-white/5 text-slate-300'}`}>
          <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
          Algorithmic feed updated daily
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: Slot Inspector & Sliders (lg:col-span-4) */}
        <div className="lg:col-span-4 space-y-6">
          <div className={`p-6 rounded-[2rem] border ${isBgLight ? 'bg-slate-50 border-black/5' : 'bg-black/40 border-white/5'}`}>
            <div className="flex justify-between items-center mb-4 border-b border-black/5 dark:border-white/5 pb-3">
              <span className="text-xs font-bold uppercase tracking-widest text-indigo-500 flex items-center gap-1.5">
                <Paintbrush className="w-4 h-4 text-indigo-500" />
                Slot Inspector
              </span>
              <span className={`text-[10px] uppercase font-mono tracking-wider px-2.5 py-1 rounded-full font-black ${
                isBgLight ? 'bg-slate-200 text-slate-700' : 'bg-white/10 text-slate-300'
              }`}>
                Slot #{activeSlotIndex + 1}
              </span>
            </div>

            {/* LARGE COLOR BOX SWATCH */}
            <div className="space-y-4">
              <motion.div 
                className="w-full h-40 rounded-3xl shadow-xl overflow-hidden relative cursor-pointer group/swatch hover:scale-[1.02] active:scale-98 transition-all border border-black/10 dark:border-white/10"
                style={{ backgroundColor: currentSlotColor }}
              >
                {/* Subtle dark color overlay */}
                <div className="absolute inset-x-0 bottom-0 top-1/2 bg-gradient-to-t from-black/50 to-transparent opacity-90" />
                
                {/* Content displayed inside the box */}
                <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center z-10 pointer-events-none">
                  <motion.span 
                    key={currentSlotColor}
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className={`text-2xl md:text-3xl font-black tracking-tight mb-1 select-none font-mono ${isColorLight(currentSlotColor) ? 'text-black' : 'text-white'}`}
                  >
                    {currentSlotColor}
                  </motion.span>
                  <span className={`text-[9.5px] font-bold tracking-widest uppercase opacity-80 ${isColorLight(currentSlotColor) ? 'text-black/80' : 'text-white/85'}`}>
                    Tap to Choose Color
                  </span>
                </div>

                {/* Invisible Input Color Picker Overlay */}
                <input 
                  type="color" 
                  value={currentSlotColor}
                  onChange={(e) => {
                    const newColor = e.target.value.toUpperCase();
                    setDraftColors(prev => {
                      const next = [...prev];
                      next[activeSlotIndex] = newColor;
                      return next;
                    });
                    setActiveColor(newColor);
                  }}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                  title="Choose from custom picker"
                />
              </motion.div>

              {/* Manual HEX override and Random button */}
              <div className="flex gap-2 items-center">
                <div className="relative flex-1">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-mono opacity-50 font-bold">#</span>
                  <input
                    type="text"
                    maxLength={7}
                    value={typedHex.replace('#', '')}
                    onChange={(e) => handleTypedHexChange(e.target.value)}
                    placeholder="HEX Code"
                    className={`pl-7 pr-3 py-2.5 rounded-xl text-xs font-mono font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/50 w-full uppercase ${
                      isBgLight 
                        ? 'bg-white border border-black/10 text-slate-800 focus:border-indigo-500' 
                        : 'bg-black/30 border border-white/10 text-white focus:border-indigo-500'
                    }`}
                  />
                </div>
                <button
                  onClick={() => {
                    // Generate a beautiful, completely random color for target spot
                    const generated = chroma.random().hex().toUpperCase();
                    setDraftColors(prev => {
                      const next = [...prev];
                      next[activeSlotIndex] = generated;
                      return next;
                    });
                    setActiveColor(generated);
                  }}
                  className={`p-2.5 rounded-xl border hover:bg-indigo-600/10 hover:text-indigo-500 active:scale-95 transition-all cursor-pointer ${
                    isBgLight ? 'bg-white border-black/10 text-slate-700' : 'bg-white/5 border-white/10 text-slate-350'
                  }`}
                  title="Randomize current slot"
                >
                  <RefreshCw className="w-4 h-4 animate-spin-slow" />
                </button>
              </div>

              {/* ADVANCED RANGE SLIDERS */}
              <div className="space-y-4 pt-2">
                {/* Hue Slider */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-[10px] font-bold">
                    <span className="opacity-60 uppercase font-mono text-slate-400">Hue</span>
                    <span className="font-mono text-indigo-500">{hslValues.h}°</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={360}
                    value={hslValues.h}
                    onChange={(e) => updateHslValue('h', parseInt(e.target.value))}
                    className="w-full h-2 rounded-lg appearance-none cursor-pointer outline-none shadow-inner accent-indigo-600 focus:accent-indigo-550"
                    style={{ 
                      backgroundImage: 'linear-gradient(to right, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)' 
                    }}
                  />
                </div>

                {/* Saturation Slider */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-[10px] font-bold">
                    <span className="opacity-60 uppercase font-mono text-slate-400">Saturation</span>
                    <span className="font-mono text-emerald-500">{hslValues.s}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={hslValues.s}
                    onChange={(e) => updateHslValue('s', parseInt(e.target.value))}
                    className="w-full h-2 rounded-lg appearance-none cursor-pointer outline-none shadow-inner accent-indigo-600 focus:accent-indigo-550"
                    style={{ 
                      backgroundImage: `linear-gradient(to right, #808080, ${chroma.hsl(hslValues.h, 1, 0.5).hex()})` 
                    }}
                  />
                </div>

                {/* Lightness Slider */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-[10px] font-bold">
                    <span className="opacity-60 uppercase font-mono text-slate-400">Lightness</span>
                    <span className="font-mono text-indigo-400">{hslValues.l}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={hslValues.l}
                    onChange={(e) => updateHslValue('l', parseInt(e.target.value))}
                    className="w-full h-2 rounded-lg appearance-none cursor-pointer outline-none shadow-inner accent-indigo-600 focus:accent-indigo-550"
                    style={{ 
                      backgroundImage: `linear-gradient(to right, #000000, ${chroma.hsl(hslValues.h, hslValues.s / 100, 0.5).hex()}, #ffffff)` 
                    }}
                  />
                </div>

                {/* REAL-TIME WCAG CONTRAST RATIO CHECKER */}
                {(() => {
                  let contrastWhite = 4.5;
                  let contrastDark = 4.5;
                  let currentContrast = 4.5;
                  const currentBgColor = isBgLight ? '#FFFFFF' : '#020617';
                  try {
                    contrastWhite = chroma.contrast(currentSlotColor, '#FFFFFF');
                    contrastDark = chroma.contrast(currentSlotColor, '#020617');
                    currentContrast = chroma.contrast(currentSlotColor, currentBgColor);
                  } catch (e) {
                    // Fallback
                  }

                  return (
                    <div className={`mt-5 pt-5 border-t ${isBgLight ? 'border-black/5' : 'border-white/5'} space-y-3.5`}>
                      <div className="flex justify-between items-center">
                        <span className="text-[10.5px] font-bold uppercase tracking-widest text-indigo-500 flex items-center gap-1.5">
                          <Eye className="w-3.5 h-3.5" />
                          Contrast Checker
                        </span>
                        <span className="text-[9.5px] font-mono font-bold opacity-50 px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-400">
                          WCAG 2.1 Standard
                        </span>
                      </div>

                      {/* Main Ratio & Standard Metrics */}
                      <div className="flex items-center gap-3">
                        <div className={`px-3 py-2.5 rounded-2xl flex flex-col justify-center items-center font-mono w-24 border ${
                          isBgLight ? 'bg-white border-black/5' : 'bg-black/30 border-white/5'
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
                              #FFF vs {currentSlotColor}
                            </span>
                          </div>

                          <div className="space-y-0.5">
                            <p 
                              className="text-[10px] sm:text-[11px] font-medium leading-relaxed font-sans"
                              style={{ color: currentSlotColor }}
                            >
                              The quick brown fox jumps over...
                            </p>
                            <p 
                              className="text-xs font-black tracking-tight font-sans"
                              style={{ color: currentSlotColor }}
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
                              #0206 vs {currentSlotColor}
                            </span>
                          </div>

                          <div className="space-y-0.5">
                            <p 
                              className="text-[10px] sm:text-[11px] font-medium leading-relaxed font-sans"
                              style={{ color: currentSlotColor }}
                            >
                              The quick brown fox jumps over...
                            </p>
                            <p 
                              className="text-xs font-black tracking-tight font-sans"
                              style={{ color: currentSlotColor }}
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
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>
        </div>

        {/* MIDDLE COLUMN: Color Chemistry Workspace & Inspiration Feeds (lg:col-span-5) */}
        <div className="lg:col-span-5 space-y-6">
          <div className={`p-6 rounded-[2rem] border ${isBgLight ? 'bg-slate-50 border-black/5 shadow-inner' : 'bg-black/40 border-white/5 shadow-inner'}`}>
            <div className="flex justify-between items-center mb-4">
              <span className="text-xs font-bold uppercase tracking-widest text-indigo-500 flex items-center gap-1.5">
                <SlidersHorizontal className="w-4 h-4" />
                Active Slots
              </span>
              <span className="text-[10px] uppercase font-mono tracking-wider opacity-60">
                Active Slot: #{activeSlotIndex + 1}
              </span>
            </div>

            {/* Interactive Workspace color card slots */}
            <div className="grid grid-cols-5 gap-2.5 h-32 mb-6">
              {draftColors.map((color, idx) => {
                const isLight = isColorLight(color);
                const isActive = activeSlotIndex === idx;
                const isLocked = lockedSlots[idx];
                return (
                  <div
                    key={idx}
                    onClick={() => setActiveSlotIndex(idx)}
                    className={`relative rounded-2xl overflow-hidden cursor-pointer select-none transition-all duration-300 flex flex-col justify-between p-2.5 border ${
                      isActive 
                        ? 'ring-4 ring-indigo-500 scale-[1.03] shadow-lg z-10 border-indigo-500' 
                        : 'border-transparent shadow-sm hover:scale-[1.01]'
                    }`}
                    style={{ backgroundColor: color }}
                  >
                    {/* Top actions/locks inside individual slots */}
                    <div className="flex justify-between items-center w-full z-10">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setLockedSlots(prev => {
                            const next = [...prev];
                            next[idx] = !next[idx];
                            return next;
                          });
                        }}
                        className={`p-1 rounded-md backdrop-blur-md transition-all active:scale-90 cursor-pointer ${
                          isLight 
                            ? 'bg-black/5 hover:bg-black/15 text-black' 
                            : 'bg-white/10 hover:bg-white/25 text-white'
                        }`}
                        title={isLocked ? 'Unlock slot color' : 'Lock slot color'}
                      >
                        {isLocked ? <Lock className="w-2.5 h-2.5 text-red-500" /> : <Unlock className="w-2.5 h-2.5 opacity-50" />}
                      </button>

                      <span className={`text-[9px] font-black ${isLight ? 'text-black/30' : 'text-white/30'}`}>
                        {idx + 1}
                      </span>
                    </div>

                    {/* Bottom slot labels */}
                    <div className="z-10 w-full">
                      <span 
                        onClick={(e) => {
                          e.stopPropagation();
                          copyToClipboard(color);
                        }}
                        className={`font-mono text-[9px] font-black tracking-tighter block text-center hover:scale-102 transition-transform uppercase py-0.5 rounded-md max-w-full truncate ${
                          isLight 
                            ? 'bg-black/10 text-black' 
                            : 'bg-white/15 text-white'
                        }`}
                        title="Copy color"
                      >
                        {color}
                      </span>
                    </div>

                    {/* Active slot indicator ring element */}
                    {isActive && (
                      <div className="absolute inset-0 border-[2px] border-white/20 rounded-2xl pointer-events-none" />
                    )}
                  </div>
                );
              })}
            </div>

            {/* Micro-Studio Smart Tools */}
            <div className="space-y-4">
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 block">
                Workspace Tools & Harmonizers
              </span>

              <div className="grid grid-cols-2 gap-2">
                {/* Harmonies */}
                <button
                  onClick={() => applyHarmonize('analogous')}
                  className={`px-3 py-1.5 rounded-xl text-[10px] font-bold transition-all text-left flex items-center gap-1.5 hover:scale-[1.02] active:scale-95 cursor-pointer border ${
                    isBgLight ? 'bg-white border-black/5 hover:bg-slate-100 text-slate-800' : 'bg-white/5 border-white/5 hover:bg-white/10 text-white'
                  }`}
                  title="Make beautiful flowing analogous colors outward from active slot"
                >
                  <Blend className="w-3.5 h-3.5 text-indigo-500" /> Analogous Fill
                </button>

                <button
                  onClick={() => applyHarmonize('triadic')}
                  className={`px-3 py-1.5 rounded-xl text-[10px] font-bold transition-all text-left flex items-center gap-1.5 hover:scale-[1.02] active:scale-95 cursor-pointer border ${
                    isBgLight ? 'bg-white border-black/5 hover:bg-slate-100 text-slate-800' : 'bg-white/5 border-white/5 hover:bg-white/10 text-white'
                  }`}
                  title="Create mathematically vibrant geometric spacing across slots"
                >
                  <Palette className="w-3.5 h-3.5 text-emerald-500" /> Triadic Spill
                </button>

                <button
                  onClick={() => applyHarmonize('split-complementary')}
                  className={`px-3 py-1.5 rounded-xl text-[10px] font-bold transition-all text-left flex items-center gap-1.5 hover:scale-[1.02] active:scale-95 cursor-pointer border ${
                    isBgLight ? 'bg-white border-black/5 hover:bg-slate-100 text-slate-800' : 'bg-white/5 border-white/5 hover:bg-white/10 text-white'
                  }`}
                  title="Generate high contrast eye safe balance colors"
                >
                  <Zap className="w-3.5 h-3.5 text-orange-500" /> Discord Balance
                </button>

                <button
                  onClick={() => applyHarmonize('monochrome')}
                  className={`px-3 py-1.5 rounded-xl text-[10px] font-bold transition-all text-left flex items-center gap-1.5 hover:scale-[1.02] active:scale-95 cursor-pointer border ${
                    isBgLight ? 'bg-white border-black/5 hover:bg-slate-100 text-slate-800' : 'bg-white/5 border-white/5 hover:bg-white/10 text-white'
                  }`}
                  title="Craft high fidelity dark-to-light scale in active hue"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-amber-500" /> Monochrome
                </button>
              </div>

              {/* Advanced Math modifiers row */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  onClick={applySmartGradientFill}
                  className="px-2 py-1.5 rounded-lg bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-600 dark:text-indigo-400 text-[10px] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer hover:scale-102"
                  title="Fill intermediate color coordinates (Slots 2,3,4) perfectly between Slot 1 and Slot 5"
                >
                  <Blend className="w-3 h-3" /> Gradient Fill
                </button>

                <button
                  onClick={applyInvert}
                  className={`px-2 py-1.5 rounded-lg border text-[10px] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    isBgLight ? 'bg-white border-black/5 hover:bg-slate-100 text-slate-700' : 'bg-white/5 border-white/5 hover:bg-white/10 text-white'
                  }`}
                  title="Invert hex values mathematically"
                >
                  <ArrowRightLeft className="w-3 h-3 text-purple-400" /> Invert Colors
                </button>
              </div>

              {/* Color tuner modifiers row */}
              <div className="grid grid-cols-3 gap-1.5 pt-1">
                <button
                  onClick={() => modifyBrighness(0.5)}
                  className={`px-2 py-1 rounded-lg border text-[9px] font-bold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                    isBgLight ? 'bg-white border-black/5 hover:bg-slate-100 text-slate-700' : 'bg-white/5 border-white/5 hover:bg-white/10 text-white'
                  }`}
                >
                  <Sun className="w-3 h-3 text-amber-500" /> Lighten
                </button>

                <button
                  onClick={() => modifyBrighness(-0.5)}
                  className={`px-2 py-1 rounded-lg border text-[9px] font-bold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                    isBgLight ? 'bg-white border-black/5 hover:bg-slate-100 text-slate-700' : 'bg-white/5 border-white/5 hover:bg-white/10 text-white'
                  }`}
                >
                  <Moon className="w-3 h-3 text-blue-500" /> Darken
                </button>

                <button
                  onClick={() => modifySaturation(0.6)}
                  className={`px-2 py-1 rounded-lg border text-[9px] font-bold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                    isBgLight ? 'bg-white border-black/5 hover:bg-slate-100 text-slate-700' : 'bg-white/5 border-white/5 hover:bg-white/10 text-white'
                  }`}
                >
                  <TrendingUp className="w-3 h-3 text-emerald-500" /> Saturate
                </button>
              </div>
            </div>

            {/* Save Studio controls row */}
            <div className="border-t border-black/5 dark:border-white/5 mt-5 pt-4 flex flex-col gap-3">
              <div className="flex gap-2 items-center w-full">
                <input
                  type="text"
                  value={workspaceName}
                  onChange={(e) => setWorkspaceName(e.target.value)}
                  placeholder="Draft artwork title..."
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/50 flex-1 ${
                    isBgLight 
                      ? 'bg-white border border-black/10 text-slate-800' 
                      : 'bg-black/30 border border-white/10 text-white'
                  }`}
                />
                <button
                  onClick={() => setWorkspaceName(generateFunkyName())}
                  className={`p-2 rounded-xl border opacity-70 hover:opacity-100 transition-opacity cursor-pointer ${
                    isBgLight ? 'bg-white border-black/10' : 'bg-white/5 border-white/10'
                  }`}
                  title="Random dynamic draft name"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 w-full">
                <button
                  onClick={pullActiveColorIntoSlot}
                  className={`px-2.5 py-2 rounded-xl text-[10px] font-bold transition-all flex items-center justify-center gap-1.5 flex-1 cursor-pointer ${
                    isBgLight 
                      ? 'bg-slate-200 text-slate-700 hover:bg-slate-300' 
                      : 'bg-white/5 border border-white/10 hover:bg-white/10 text-white'
                  }`}
                  title={`Locks main picker color ${activeColor} into Slot index ${activeSlotIndex + 1}`}
                >
                  <Plus className="w-3.5 h-3.5 text-indigo-500" />
                  Apply Parent Color
                </button>

                <button
                  onClick={saveWorkspaceToLibrary}
                  className="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-550 text-white text-[10.5px] font-bold transition-all flex items-center justify-center gap-1.5 flex-1 shadow-lg shadow-indigo-600/15 cursor-pointer active:scale-95"
                >
                  <FolderHeart className="w-3.5 h-3.5" /> Save Artwork
                </button>

                <button
                  onClick={() => {
                    const name = workspaceName.trim() || 'crafted-palette';
                    downloadPaletteAsPng(draftColors, `${name.replace(/\s+/g, '-')}.png`);
                    copyToClipboard('✓ Exported crafted palette to PNG image!');
                  }}
                  className={`px-3 py-2 rounded-xl text-[10.5px] font-bold transition-all flex items-center justify-center gap-1.5 flex-1 cursor-pointer border ${
                    isBgLight 
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200/50 hover:bg-emerald-100' 
                      : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/10 hover:text-emerald-300'
                  }`}
                  title="Export current workspace palette to PNG image"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-500" /> Export PNG
                </button>
              </div>
            </div>
          </div>

          {/* Daily Generated Color & Theme Feeds Section */}
          <div className="space-y-6 pt-2">
            <div className="flex items-center justify-between border-b pb-2 border-black/5 dark:border-white/5">
              <h3 className="text-xs font-extrabold uppercase tracking-widest text-indigo-500 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse" />
                Inspiration Feed
              </h3>
              <div className="flex items-center gap-2">
                <span className="text-[10px] opacity-50 font-mono scale-95 shrink-0">Seed: {dailyFeed.dateString}{feedIteration > 0 ? ` #${feedIteration}` : ''}</span>
                <button
                  onClick={() => {
                    setFeedIteration(prev => prev + 1);
                    copyToClipboard('✓ Rolled fresh algorithmic feed seed values!');
                  }}
                  className={`px-2 py-0.5 rounded-md opacity-70 hover:opacity-100 hover:scale-105 active:scale-95 transition-all flex items-center gap-1 text-[9px] font-bold cursor-pointer border shrink-0 ${
                    isBgLight ? 'bg-white border-black/10 text-slate-700' : 'bg-white/5 border-white/10 text-slate-300'
                  }`}
                  title="Generate a brand new algorithmic iteration on demand"
                >
                  <RefreshCw className="w-2.5 h-2.5" />
                  Regen Feed
                </button>
              </div>
            </div>

            {/* Curated Daily single colors block */}
            <div className="space-y-3">
              <span className="text-[10px] font-bold tracking-wider uppercase text-slate-400 dark:text-slate-500 block">
                Algorithmic Shades of the Day
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                {dailyFeed.colors.map((c, i) => (
                  <button
                    key={`${c.hex}-${i}`}
                    onClick={() => {
                      setActiveColor(c.hex);
                      // Instantly drop color in active slot
                      setDraftColors(prev => {
                        const next = [...prev];
                        next[activeSlotIndex] = c.hex;
                        return next;
                      });
                      copyToClipboard(`✓ Loaded daily shade ${c.hex} into Workspace Slot ${activeSlotIndex + 1}`);
                    }}
                    className={`group text-left p-2.5 rounded-2xl border transition-all hover:scale-[1.02] active:scale-95 cursor-pointer ${
                      isBgLight 
                        ? 'bg-slate-50/50 border-black/5 hover:bg-white hover:shadow-md' 
                        : 'bg-black/30 border-white/5 hover:bg-black/50 hover:border-white/10'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div 
                        className="w-7 h-7 rounded-lg border border-black/10 shadow-inner group-hover:scale-105 transition-transform duration-300 shrink-0"
                        style={{ backgroundColor: c.hex }}
                      />
                      <div className="min-w-0 flex-1">
                        <span className="block text-xs font-bold truncate leading-tight">{c.name}</span>
                        <span className="block text-[9px] font-mono text-slate-500 dark:text-slate-400 uppercase leading-none mt-1">{c.hex}</span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Curated Daily multi unit palettes block */}
            <div className="space-y-3 pt-2">
              <span className="text-[10px] font-bold tracking-wider uppercase text-slate-400 dark:text-slate-500 block">
                Daily Algorithmic Palette Seeds
              </span>
              <div className="space-y-3">
                {dailyFeed.palettes.slice(0, 3).map((p, idx) => (
                  <div
                    key={`${p.name}-${idx}-${p.colors.join('-')}`}
                    className={`p-4 rounded-2xl border flex flex-col justify-between gap-3 transition-all ${
                      isBgLight
                        ? 'bg-slate-50/50 border-black/5 hover:shadow-md hover:bg-white'
                        : 'bg-black/30 border-white/5 hover:border-white/15'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold block leading-none">{p.name}</span>
                        <button
                          onClick={() => copyWholePalette(p.colors)}
                          className={`text-[9px] font-bold px-1.5 py-0.5 rounded transition-all uppercase tracking-wider cursor-pointer ${
                            isBgLight ? 'hover:bg-black/5 text-slate-600' : 'hover:bg-white/5 text-white/50 hover:text-white'
                          }`}
                        >
                          Codes
                        </button>
                      </div>
                      <span className="block text-[9px] text-slate-500 dark:text-slate-400 mt-0.5 leading-tight">{p.desc}</span>
                    </div>

                    {/* horizontal palette pill layout */}
                    <div className="flex w-full h-8 rounded-lg overflow-hidden border border-black/10 dark:border-white/5 select-none shrink-0 transition-transform active:scale-98">
                      {p.colors.map((c, i) => (
                        <div
                          key={i}
                          onClick={() => {
                            setActiveColor(c);
                            // Set on draft array directly safely
                            setDraftColors(prev => {
                              const next = [...prev];
                              next[i] = c;
                              return next;
                            });
                          }}
                          className="flex-1 h-full cursor-pointer relative group/item"
                          style={{ backgroundColor: c }}
                          title={`Click to pick hex ${c}`}
                        >
                          <div className={`absolute inset-0 flex items-center justify-center opacity-0 group-hover/item:opacity-100 transition-opacity bg-black/15 text-[8px] font-bold ${
                            isColorLight(c) ? 'text-black' : 'text-white'
                          }`}>
                            L{i+1}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex justify-between items-center text-[9px] font-bold">
                      <button
                        onClick={() => downloadPaletteAsPng(p.colors, `daily-${p.name.replace(/\s+/g, '-')}.png`)}
                        className={`flex items-center gap-1 opacity-60 hover:opacity-100 transition-opacity cursor-pointer ${
                          isBgLight ? 'text-slate-700' : 'text-white'
                        }`}
                      >
                        <Download className="w-3 h-3" /> PNG Image
                      </button>
                      
                      <button
                        onClick={() => loadPaletteToWorkspace(p.colors, p.name)}
                        className="text-indigo-600 dark:text-indigo-400 font-bold flex items-center transition-all cursor-pointer"
                      >
                        Load Studio <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Saving Library Cabinet (lg:col-span-3) */}
        <div className="lg:col-span-3 space-y-6">
          <div className={`p-6 rounded-[2rem] border min-h-[400px] flex flex-col justify-between ${isBgLight ? 'bg-slate-50/70 border-black/5 hover:shadow-md' : 'bg-black/20 border-white/5'}`}>
            <div className="space-y-4 flex-1">
              <span className="text-xs font-bold uppercase tracking-widest text-indigo-500 flex items-center gap-1.5 border-b border-black/5 dark:border-white/5 pb-3">
                <FolderHeart className="w-4 h-4 text-rose-500 animate-pulse" />
                Cabinet ({savedPalettes.length})
              </span>

              {savedPalettes.length === 0 ? (
                <div className="py-12 text-center opacity-50 flex flex-col items-center justify-center">
                  <Palette className="w-10 h-10 mb-2 text-slate-400" />
                  <span className="text-xs font-bold block">Art Library is Empty</span>
                  <p className="text-[10px] text-slate-500 mt-1 max-w-[150px] mx-auto text-center leading-normal">Click "Save Artwork" to freeze your workspace colors safely.</p>
                </div>
              ) : (
                <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
                  {savedPalettes.map((p, idx) => (
                    <div
                      key={`${p.id}-${idx}`}
                      className={`p-3 rounded-2xl border flex flex-col gap-2.5 transition-all hover:scale-[1.01] ${
                        isBgLight
                          ? 'bg-white border-black/5 shadow-sm'
                          : 'bg-black/30 border-white/5 hover:border-white/10'
                      }`}
                    >
                      {/* Name and Top controls */}
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-extrabold truncate pr-2 leading-none">{p.name}</span>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            onClick={() => copyWholePalette(p.colors)}
                            className={`p-1 rounded transition-colors cursor-pointer ${
                              isBgLight ? 'hover:bg-slate-200 text-slate-500' : 'hover:bg-white/5 text-white/50 hover:text-white'
                            }`}
                            title="Copy colors list"
                          >
                            <Copy className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => downloadPaletteAsPng(p.colors, `library-${p.name.replace(/\s+/g, '-')}.png`)}
                            className={`p-1 rounded transition-colors cursor-pointer ${
                              isBgLight ? 'hover:bg-slate-200 text-slate-500' : 'hover:bg-white/5 text-white/50 hover:text-white'
                            }`}
                            title="Export beautiful PNG"
                          >
                            <Download className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => deletePaletteFromLibrary(p.id)}
                            className="p-1 rounded hover:bg-red-500/10 text-red-500 transition-colors cursor-pointer"
                            title="Delete artwork forever"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      {/* Colors row */}
                      <div className="flex w-full h-7 rounded-lg overflow-hidden border border-black/5 dark:border-white/5 select-none shrink-0 shadow-sm">
                        {p.colors.map((color, idx) => (
                          <div
                            key={idx}
                            onClick={() => {
                              setActiveColor(color);
                            }}
                            className="flex-1 h-full cursor-pointer relative group/savedItem"
                            style={{ backgroundColor: color }}
                            title={`Pick color ${color}`}
                          >
                            <div className={`absolute inset-0 flex items-center justify-center opacity-0 group-hover/savedItem:opacity-100 transition-opacity bg-black/15 text-[8px] font-bold ${
                              isColorLight(color) ? 'text-black' : 'text-white'
                            }`}>
                              Pick
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Footer Actions */}
                      <div className="flex items-center justify-between text-[9px] font-bold opacity-60">
                        <span className="font-mono text-slate-500 dark:text-slate-450 uppercase tracking-tighter truncate max-w-[100px]">
                          {p.colors.join(' ')}
                        </span>
                        
                        <button
                          onClick={() => loadPaletteToWorkspace(p.colors, p.name)}
                          className="text-indigo-600 dark:text-indigo-400 font-bold transition-all flex items-center shrink-0 cursor-pointer"
                        >
                          Load Studio <ChevronRight className="w-3 h-3 animate-pulse" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Quick backup tip */}
            <div className={`mt-4 pt-3.5 border-t border-black/5 dark:border-white/5 text-[10px] leading-tight flex items-start gap-1 p-2 rounded-xl ${
              isBgLight ? 'bg-indigo-50/50 text-indigo-700' : 'bg-indigo-950/20 text-indigo-300'
            }`}>
              <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-pulse shrink-0 mt-0.5" />
              <span>
                <strong>Studio Tip:</strong> Double-click slot coordinates to capture or shift the layout instantly.
              </span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
