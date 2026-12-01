import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'motion/react';
import {
  Plus,
  Trash2,
  Lock,
  Unlock,
  Copy,
  Download,
  Palette,
  FolderHeart,
  RefreshCw,
  SlidersHorizontal,
  ChevronRight,
  Eye,
  Paintbrush,
  Sun,
  Moon,
  TrendingUp,
  Blend,
  Zap,
  ArrowRightLeft,
  Shuffle,
  Code2,
} from 'lucide-react';
import chroma from 'chroma-js';
import { downloadPaletteAsPng, formatCssVariables } from '../lib/colorUtils';

class SeededRandom {
  private seed: number;
  constructor(seedStr: string) {
    let hash = 0;
    for (let i = 0; i < seedStr.length; i++) {
      hash = seedStr.charCodeAt(i) + ((hash << 5) - hash);
    }
    this.seed = Math.abs(hash);
  }

  next(): number {
    const x = Math.sin(this.seed++) * 10000;
    return x - Math.floor(x);
  }

  nextInt(min: number, max: number): number {
    return Math.floor(this.next() * (max - min)) + min;
  }

  nextColor(hueMin = 0, hueMax = 360, satMin = 40, satMax = 95, lightMin = 30, lightMax = 80): string {
    const h = this.nextInt(hueMin, hueMax);
    const s = this.nextInt(satMin, satMax);
    const l = this.nextInt(lightMin, lightMax);
    return chroma.hsl(h, s / 100, l / 100).hex().toUpperCase();
  }
}

const useDailyFeed = (feedIteration: number) => {
  return useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    const seed = feedIteration === 0 ? todayStr : `${todayStr}-iter-${feedIteration}`;
    const rng = new SeededRandom(seed);

    const adjs = ['Lunar', 'Solar', 'Velvet', 'Cyber', 'Alpine', 'Kyoto', 'Sahara', 'Nordic', 'Fjord', 'Cosmic', 'Vintage', 'Muted', 'Electric', 'Rustic', 'Oasis', 'Saffron', 'Boreal', 'Neon'];
    const nouns = ['Mist', 'Breeze', 'Glow', 'Horizon', 'Dusk', 'Orchid', 'Forest', 'Oasis', 'Shadow', 'Petal', 'Sands', 'Wave', 'Pulse', 'Aura', 'Ocean', 'Mirage', 'Spire', 'Summit'];

    const getDailyName = (r: SeededRandom) => {
      const a = adjs[r.nextInt(0, adjs.length)];
      const n = nouns[r.nextInt(0, nouns.length)];
      return `${a} ${n}`;
    };

    const colors = [
      { name: getDailyName(rng) + ' Glow', hex: rng.nextColor(320, 360, 80, 100, 45, 60) },
      { name: getDailyName(rng) + ' Garden', hex: rng.nextColor(80, 140, 25, 50, 35, 55) },
      { name: getDailyName(rng) + ' Mint', hex: rng.nextColor(140, 185, 70, 100, 50, 70) },
      { name: getDailyName(rng) + ' Sorbet', hex: rng.nextColor(10, 40, 75, 95, 60, 75) },
      { name: getDailyName(rng) + ' Night', hex: rng.nextColor(210, 250, 60, 90, 15, 35) },
      { name: getDailyName(rng) + ' Field', hex: rng.nextColor(260, 300, 50, 80, 50, 70) },
      { name: getDailyName(rng) + ' Rise', hex: rng.nextColor(40, 65, 80, 100, 50, 70) },
      { name: getDailyName(rng) + ' Slate', hex: rng.nextColor(0, 360, 5, 20, 15, 30) },
    ];

    const palettes = Array.from({ length: 4 }).map((_, idx) => {
      const baseHue = rng.nextInt(0, 360);
      const paletteColors: string[] = [];
      const schemeType = rng.nextInt(0, 3);

      if (schemeType === 0) {
        const sat = rng.nextInt(35, 85);
        for (let j = 0; j < 5; j++) {
          const l = 15 + j * 16 + rng.nextInt(-3, 4);
          paletteColors.push(chroma.hsl((baseHue + j * 12) % 360, sat / 100, l / 100).hex().toUpperCase());
        }
      } else if (schemeType === 1) {
        const sat = rng.nextInt(60, 90);
        paletteColors.push(chroma.hsl(baseHue, sat / 100, 0.25).hex().toUpperCase());
        paletteColors.push(chroma.hsl(baseHue, sat / 100, 0.55).hex().toUpperCase());
        paletteColors.push(chroma.hsl((baseHue + 120) % 360, (sat - 15) / 100, 0.65).hex().toUpperCase());
        paletteColors.push(chroma.hsl((baseHue + 240) % 360, sat / 100, 0.45).hex().toUpperCase());
        paletteColors.push(chroma.hsl(baseHue, 0.1, 0.9).hex().toUpperCase());
      } else {
        const sat = rng.nextInt(65, 95);
        const compHue = (baseHue + 180) % 360;
        paletteColors.push(chroma.hsl(baseHue, sat / 100, 0.2).hex().toUpperCase());
        paletteColors.push(chroma.hsl(baseHue, sat / 100, 0.45).hex().toUpperCase());
        paletteColors.push(chroma.hsl(baseHue, (sat - 20) / 100, 0.7).hex().toUpperCase());
        paletteColors.push(chroma.hsl(compHue, sat / 100, 0.5).hex().toUpperCase());
        paletteColors.push(chroma.hsl(compHue, (sat - 20) / 100, 0.8).hex().toUpperCase());
      }

      const descriptions = [
        'Coastal summer ambience',
        'Crisp digital contrast',
        'Balanced evergreen tones',
        'Northern dawn and steel',
      ];

      return {
        name: getDailyName(rng),
        colors: paletteColors,
        desc: descriptions[idx] || 'Harmonized algorithmic palette',
      };
    });

    return { colors, palettes, dateString: todayStr };
  }, [feedIteration]);
};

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
  copyToClipboard: (text: string, label?: string) => void;
  showToast: (message: string) => void;
}

export const PaletteCraft: React.FC<PaletteCraftProps> = ({
  isBgLight,
  activeColor,
  setActiveColor,
  copyToClipboard,
  showToast,
}) => {
  const [feedIteration, setFeedIteration] = useState(0);
  const dailyFeed = useDailyFeed(feedIteration);

  const [draftColors, setDraftColors] = useState<string[]>(['#11FFAA', '#3FEEB6', '#9D4EDD', '#00F0FF', '#FF007F']);
  const [lockedSlots, setLockedSlots] = useState<boolean[]>([false, false, false, false, false]);
  const [workspaceName, setWorkspaceName] = useState(() => generateFunkyName());
  const [activeSlotIndex, setActiveSlotIndex] = useState<number>(0);

  const currentSlotColor = draftColors[activeSlotIndex] || '#11FFAA';
  const [typedHex, setTypedHex] = useState<string>(() => currentSlotColor.replace('#', ''));
  const isHexFocusedRef = React.useRef(false);

  useEffect(() => {
    if (!isHexFocusedRef.current) {
      setTypedHex(currentSlotColor.replace('#', ''));
    }
    if (activeColor.toUpperCase() !== currentSlotColor.toUpperCase()) {
      setActiveColor(currentSlotColor);
    }
  }, [currentSlotColor, activeSlotIndex, activeColor, setActiveColor]);

  const handleTypedHexChange = (rawVal: string) => {
    const cleanVal = rawVal.replace(/[^0-9A-Fa-f]/g, '').slice(0, 6);
    setTypedHex(cleanVal);
    if (cleanVal.length === 6 && chroma.valid('#' + cleanVal)) {
      const hexColor = chroma('#' + cleanVal).hex().toUpperCase();
      setDraftColors((prev) => {
        const next = [...prev];
        next[activeSlotIndex] = hexColor;
        return next;
      });
    }
  };

  const handleTypedHexBlur = () => {
    isHexFocusedRef.current = false;
    if ((typedHex.length === 3 || typedHex.length === 6) && chroma.valid('#' + typedHex)) {
      const hexColor = chroma('#' + typedHex).hex().toUpperCase();
      setDraftColors((prev) => {
        const next = [...prev];
        next[activeSlotIndex] = hexColor;
        return next;
      });
      setTypedHex(hexColor.replace('#', ''));
    } else {
      setTypedHex(currentSlotColor.replace('#', ''));
    }
  };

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
      setDraftColors((prev) => {
        const next = [...prev];
        next[activeSlotIndex] = newHex;
        return next;
      });
    } catch (_) {}
  };

  const [savedPalettes, setSavedPalettes] = useState<{ id: string; name: string; colors: string[] }[]>(() => {
    try {
      const persisted = localStorage.getItem('colorCraft_paletteLibrary');
      if (persisted) return JSON.parse(persisted);
    } catch (_) {}
    return [
      { id: 'lib1', name: 'Aurora Borealis', colors: ['#050C9C', '#3572EF', '#3ABEF9', '#A7E6FF', '#11FFAA'] },
      { id: 'lib2', name: 'Retro Citrus', colors: ['#E76F51', '#F4A261', '#E9C46A', '#2A9D8F', '#264653'] },
      { id: 'lib3', name: 'Cyber Velvet', colors: ['#FF007F', '#9D4EDD', '#5A189A', '#3C096C', '#11FFAA'] },
    ];
  });

  useEffect(() => {
    try {
      localStorage.setItem('colorCraft_paletteLibrary', JSON.stringify(savedPalettes));
    } catch (_) {}
  }, [savedPalettes]);

  const isColorLight = (hex: string): boolean => {
    try {
      return chroma(hex).luminance() > 0.45;
    } catch (_) {
      return false;
    }
  };

  const pullActiveColorIntoSlot = () => {
    setDraftColors((prev) => {
      const next = [...prev];
      next[activeSlotIndex] = activeColor.toUpperCase();
      return next;
    });
    showToast(`Applied ${activeColor.toUpperCase()} to Slot ${activeSlotIndex + 1}`);
  };

  const shuffleUnlockedSlots = () => {
    setDraftColors((prev) =>
      prev.map((curr, idx) => (lockedSlots[idx] ? curr : chroma.random().hex().toUpperCase()))
    );
    showToast('Shuffled unlocked slots');
  };

  const applySmartGradientFill = () => {
    try {
      const start = draftColors[0];
      const end = draftColors[4];
      const intermediateScale = chroma.scale([start, end]).mode('lch').colors(5);

      setDraftColors((prev) =>
        prev.map((curr, idx) => (lockedSlots[idx] ? curr : intermediateScale[idx].toUpperCase()))
      );
      showToast('Generated LCH gradient between Slot 1 and Slot 5');
    } catch (_) {
      showToast('Unable to interpolate gradient for these color bounds');
    }
  };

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
        colorsSet = [
          rootColor.set('hsl.l', 0.18).hex(),
          rootColor.set('hsl.l', 0.38).hex(),
          draftColors[activeSlotIndex],
          rootColor.set('hsl.l', 0.72).hex(),
          rootColor.set('hsl.l', 0.88).hex(),
        ];
      }

      setDraftColors((prev) =>
        prev.map((curr, idx) => (lockedSlots[idx] ? curr : colorsSet[idx].toUpperCase()))
      );
      showToast(`Applied ${type.replace('-', ' ')} harmony`);
    } catch (_) {}
  };

  const modifyBrighness = (amount: number) => {
    setDraftColors((prev) =>
      prev.map((c, idx) => {
        if (lockedSlots[idx]) return c;
        const colorObj = chroma(c);
        return amount > 0
          ? colorObj.brighten(amount).hex().toUpperCase()
          : colorObj.darken(-amount).hex().toUpperCase();
      })
    );
  };

  const modifySaturation = (amount: number) => {
    setDraftColors((prev) =>
      prev.map((c, idx) => {
        if (lockedSlots[idx]) return c;
        const colorObj = chroma(c);
        return amount > 0
          ? colorObj.saturate(amount).hex().toUpperCase()
          : colorObj.desaturate(-amount).hex().toUpperCase();
      })
    );
  };

  const applyInvert = () => {
    setDraftColors((prev) =>
      prev.map((c, idx) => {
        if (lockedSlots[idx]) return c;
        const [r, g, b] = chroma(c).rgb();
        return chroma([255 - r, 255 - g, 255 - b]).hex().toUpperCase();
      })
    );
    showToast('Inverted unlocked colors');
  };

  const saveWorkspaceToLibrary = () => {
    const finalName = workspaceName.trim() || generateFunkyName();
    const item = {
      id: `lib-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: finalName,
      colors: [...draftColors],
    };

    setSavedPalettes((prev) => [item, ...prev]);
    setWorkspaceName(generateFunkyName());
    showToast(`Saved "${finalName}" to cabinet`);
  };

  const deletePaletteFromLibrary = (id: string) => {
    setSavedPalettes((prev) => prev.filter((p) => p.id !== id));
    showToast('Removed palette from cabinet');
  };

  const loadPaletteToWorkspace = (colors: string[], name?: string) => {
    setDraftColors([...colors]);
    setLockedSlots([false, false, false, false, false]);
    if (name) {
      setWorkspaceName(name);
    }
    showToast(`Loaded "${name || 'palette'}" into workspace`);
  };

  const copyWholePalette = (colors: string[]) => {
    copyToClipboard(colors.join(', ').toUpperCase(), 'Copied palette HEX list');
  };

  // Contrast calculations for active slot
  let contrastWhite = 4.5;
  let contrastDark = 4.5;
  let currentContrast = 4.5;
  const currentBgColor = isBgLight ? '#FFFFFF' : '#020617';
  try {
    contrastWhite = chroma.contrast(currentSlotColor, '#FFFFFF');
    contrastDark = chroma.contrast(currentSlotColor, '#020617');
    currentContrast = chroma.contrast(currentSlotColor, currentBgColor);
  } catch (_) {}

  const surfaceClass = isBgLight
    ? 'iced-surface text-slate-900 pointer-events-auto'
    : 'iced-surface text-slate-100 pointer-events-auto';

  const controlClass = isBgLight
    ? 'iced-control text-slate-700 hover:bg-white/80'
    : 'iced-control text-slate-200 hover:bg-white/10';

  const dividerClass = isBgLight ? 'border-slate-900/10' : 'border-white/10';
  const mutedTextClass = isBgLight ? 'text-slate-600' : 'text-slate-400';

  return (
    <div id="palette-craft-root" className="space-y-8 pointer-events-none">
      {/* Studio Header Bar */}
      <div className={`rounded-3xl px-6 py-5 flex flex-col md:flex-row md:items-center justify-between gap-4 ${surfaceClass}`}>
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">PaletteCraft Studio</h2>
          <p className={`text-sm mt-0.5 ${mutedTextClass}`}>
            Build 5-color systems with slot locking, perceptual LCH gradients, and WCAG contrast verification.
          </p>
        </div>

        <div className={`flex items-center gap-2 text-xs font-mono tabular-nums shrink-0 ${mutedTextClass}`}>
          <span>Daily Seed</span>
          <span aria-hidden="true">·</span>
          <span>{dailyFeed.dateString}{feedIteration > 0 ? ` (#${feedIteration})` : ''}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start pointer-events-none">
        {/* LEFT COLUMN: Slot Inspector & Contrast Checker (lg:col-span-4) */}
        <section className={`lg:col-span-4 rounded-3xl p-6 space-y-6 ${surfaceClass}`}>
          <div className={`flex justify-between items-center pb-4 border-b ${dividerClass}`}>
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <Paintbrush className="w-4 h-4 text-indigo-500" />
              Slot Inspector
            </h3>
            <span className={`text-xs font-mono tabular-nums ${mutedTextClass}`}>
              Slot {activeSlotIndex + 1} of 5
            </span>
          </div>

          {/* Swatch Picker */}
          <div className="space-y-4">
            <div
              className={`w-full h-40 rounded-2xl overflow-hidden relative cursor-pointer group/swatch border transition-transform duration-200 hover:scale-[1.01] ${
                isBgLight ? 'border-black/10' : 'border-white/15'
              }`}
              style={{ backgroundColor: currentSlotColor }}
            >
              <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center z-10 pointer-events-none">
                <motion.span
                  key={currentSlotColor}
                  initial={{ scale: 0.96, opacity: 0.7 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.15 }}
                  className={`text-2xl font-bold tracking-tight font-mono tabular-nums ${
                    isColorLight(currentSlotColor) ? 'text-slate-950' : 'text-white'
                  }`}
                >
                  {currentSlotColor}
                </motion.span>
                <span
                  className={`text-xs font-medium mt-1 ${
                    isColorLight(currentSlotColor) ? 'text-slate-900/75' : 'text-white/80'
                  }`}
                >
                  Click to pick color
                </span>
              </div>

              <input
                type="color"
                value={currentSlotColor}
                onChange={(e) => {
                  const newColor = e.target.value.toUpperCase();
                  setDraftColors((prev) => {
                    const next = [...prev];
                    next[activeSlotIndex] = newColor;
                    return next;
                  });
                  setActiveColor(newColor);
                }}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                aria-label="Choose color for active slot"
              />
            </div>

            {/* HEX Input + Randomize Slot */}
            <div className="flex gap-2 items-center">
              <div className="relative flex-1">
                <span className={`absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-mono font-semibold z-10 ${mutedTextClass}`}>
                  #
                </span>
                <input
                  type="text"
                  maxLength={7}
                  value={typedHex}
                  onChange={(e) => handleTypedHexChange(e.target.value)}
                  onFocus={() => {
                    isHexFocusedRef.current = true;
                  }}
                  onBlur={handleTypedHexBlur}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.currentTarget.blur();
                    }
                  }}
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  placeholder="6366F1"
                  aria-label="Active slot hex value"
                  className={`iced-control pl-7 pr-3 py-2.5 rounded-xl text-sm font-mono font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-indigo-500 w-full uppercase ${
                    isBgLight ? 'text-slate-900' : 'text-white'
                  }`}
                />
              </div>
              <button
                onClick={() => {
                  const generated = chroma.random().hex().toUpperCase();
                  setDraftColors((prev) => {
                    const next = [...prev];
                    next[activeSlotIndex] = generated;
                    return next;
                  });
                  setActiveColor(generated);
                }}
                className={`${controlClass} p-2.5 rounded-xl transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500`}
                title="Randomize active slot"
                aria-label="Randomize active slot"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

            {/* HSL Sliders */}
            <div className="space-y-4 pt-1">
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className={`font-medium ${mutedTextClass}`}>Hue</span>
                  <span className="font-mono font-semibold tabular-nums text-indigo-500">{hslValues.h}°</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={360}
                  value={hslValues.h}
                  onChange={(e) => updateHslValue('h', parseInt(e.target.value, 10))}
                  aria-label="Hue"
                  className="w-full studio-slider cursor-pointer"
                  style={{
                    backgroundImage: 'linear-gradient(to right, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)',
                  }}
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className={`font-medium ${mutedTextClass}`}>Saturation</span>
                  <span className="font-mono font-semibold tabular-nums text-emerald-500">{hslValues.s}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={hslValues.s}
                  onChange={(e) => updateHslValue('s', parseInt(e.target.value, 10))}
                  aria-label="Saturation"
                  className="w-full studio-slider cursor-pointer"
                  style={{
                    backgroundImage: `linear-gradient(to right, #808080, ${chroma.hsl(hslValues.h, 1, 0.5).hex()})`,
                  }}
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className={`font-medium ${mutedTextClass}`}>Lightness</span>
                  <span className="font-mono font-semibold tabular-nums text-indigo-400">{hslValues.l}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={hslValues.l}
                  onChange={(e) => updateHslValue('l', parseInt(e.target.value, 10))}
                  aria-label="Lightness"
                  className="w-full studio-slider cursor-pointer"
                  style={{
                    backgroundImage: `linear-gradient(to right, #000000, ${chroma.hsl(hslValues.h, hslValues.s / 100, 0.5).hex()}, #ffffff)`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* Real-time WCAG Contrast Ratio Checker */}
          <div className={`pt-5 border-t ${dividerClass} space-y-4`}>
            <div className="flex justify-between items-center">
              <span className="text-xs font-semibold flex items-center gap-1.5">
                <Eye className="w-4 h-4 text-indigo-500" />
                Contrast Checker
              </span>
              <span className={`text-[11px] font-mono ${mutedTextClass}`}>WCAG 2.1</span>
            </div>

            <div className="flex items-center gap-3">
              <div className="iced-control px-3 py-2.5 rounded-xl flex flex-col justify-center items-center font-mono w-24">
                <span className={`text-[10px] font-medium ${mutedTextClass}`}>Ratio</span>
                <span className="text-lg font-bold tabular-nums text-indigo-500">{currentContrast.toFixed(2)}:1</span>
              </div>

              <div className="flex-1 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className={mutedTextClass}>Normal text</span>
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
                  <span className={mutedTextClass}>Large & UI</span>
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

            {/* Side-by-side Live Light & Dark Previews */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3 rounded-xl border bg-white border-slate-200 flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
                  <span>Light</span>
                  <span>#FFF</span>
                </div>
                <p className="text-[11px] font-medium leading-snug" style={{ color: currentSlotColor }}>
                  The quick brown fox jumps...
                </p>
                <p className="text-xs font-bold tracking-tight" style={{ color: currentSlotColor }}>
                  Aa Preview
                </p>
              </div>

              <div className="p-3 rounded-xl border bg-slate-950 border-white/10 flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                  <span>Dark</span>
                  <span>#0206</span>
                </div>
                <p className="text-[11px] font-medium leading-snug" style={{ color: currentSlotColor }}>
                  The quick brown fox jumps...
                </p>
                <p className="text-xs font-bold tracking-tight" style={{ color: currentSlotColor }}>
                  Aa Preview
                </p>
              </div>
            </div>

            {/* Side-by-side Numeric Ratios */}
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="iced-control px-3 py-2 rounded-xl flex items-center justify-between">
                <span className={`font-mono text-[11px] ${mutedTextClass}`}>#FFF</span>
                <span className={`font-mono font-semibold tabular-nums ${contrastWhite >= 4.5 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                  {contrastWhite.toFixed(1)}:1 {contrastWhite >= 7.0 ? 'AAA' : contrastWhite >= 4.5 ? 'AA' : 'Fail'}
                </span>
              </div>

              <div className="iced-control px-3 py-2 rounded-xl flex items-center justify-between">
                <span className={`font-mono text-[11px] ${mutedTextClass}`}>#0206</span>
                <span className={`font-mono font-semibold tabular-nums ${contrastDark >= 4.5 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                  {contrastDark.toFixed(1)}:1 {contrastDark >= 7.0 ? 'AAA' : contrastDark >= 4.5 ? 'AA' : 'Fail'}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* MIDDLE COLUMN: Active Slots, Harmonizers & Inspiration Feed (lg:col-span-5) */}
        <div className="lg:col-span-5 space-y-6 pointer-events-none">
          <section className={`rounded-3xl p-6 space-y-6 ${surfaceClass}`}>
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-semibold flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-indigo-500" />
                Active Palette
              </h3>
              <button
                onClick={shuffleUnlockedSlots}
                className={`${controlClass} px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500`}
              >
                <Shuffle className="w-3.5 h-3.5 text-indigo-500" />
                Shuffle Unlocked
              </button>
            </div>

            {/* 5 Interactive Color Slots */}
            <div className="grid grid-cols-5 gap-2.5 h-36">
              {draftColors.map((color, idx) => {
                const isLight = isColorLight(color);
                const isActive = activeSlotIndex === idx;
                const isLocked = lockedSlots[idx];
                return (
                  <div
                    key={idx}
                    onClick={() => setActiveSlotIndex(idx)}
                    onDoubleClick={() => copyToClipboard(color)}
                    className={`relative rounded-2xl overflow-hidden cursor-pointer select-none transition-all duration-200 flex flex-col justify-between p-2.5 border ${
                      isActive
                        ? 'ring-2 ring-indigo-500 ring-offset-2 dark:ring-offset-slate-950 scale-[1.02] z-10 border-indigo-500'
                        : 'border-black/10 dark:border-white/10 hover:scale-[1.01]'
                    }`}
                    style={{ backgroundColor: color }}
                    title="Click to inspect · Double-click to copy"
                  >
                    <div className="flex justify-between items-center w-full z-10">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setLockedSlots((prev) => {
                            const next = [...prev];
                            next[idx] = !next[idx];
                            return next;
                          });
                        }}
                        className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                          isLight
                            ? 'bg-black/10 hover:bg-black/20 text-slate-900'
                            : 'bg-white/15 hover:bg-white/25 text-white'
                        }`}
                        title={isLocked ? 'Unlock slot' : 'Lock slot'}
                        aria-label={isLocked ? `Unlock slot ${idx + 1}` : `Lock slot ${idx + 1}`}
                      >
                        {isLocked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3 opacity-70" />}
                      </button>

                      <span className={`text-[11px] font-mono font-bold ${isLight ? 'text-black/45' : 'text-white/50'}`}>
                        {idx + 1}
                      </span>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        copyToClipboard(color);
                      }}
                      className={`font-mono text-[10px] font-semibold tracking-tight block text-center uppercase py-1 px-1 rounded-md w-full truncate transition-colors cursor-pointer ${
                        isLight
                          ? 'bg-black/10 hover:bg-black/20 text-slate-950'
                          : 'bg-black/25 hover:bg-black/40 text-white'
                      }`}
                      title={`Copy ${color}`}
                    >
                      {color}
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Workspace Harmonies & Modifiers */}
            <div className={`space-y-3 pt-4 border-t ${dividerClass}`}>
              <span className={`text-xs font-semibold block ${mutedTextClass}`}>
                Harmony & Tone Tools
              </span>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => applyHarmonize('analogous')}
                  className={`${controlClass} px-3 py-2 rounded-xl text-xs font-medium transition-colors text-left flex items-center gap-2 cursor-pointer whitespace-nowrap`}
                >
                  <Blend className="w-3.5 h-3.5 text-indigo-500 shrink-0" /> Analogous Fill
                </button>

                <button
                  onClick={() => applyHarmonize('triadic')}
                  className={`${controlClass} px-3 py-2 rounded-xl text-xs font-medium transition-colors text-left flex items-center gap-2 cursor-pointer whitespace-nowrap`}
                >
                  <Palette className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> Triadic Spread
                </button>

                <button
                  onClick={() => applyHarmonize('split-complementary')}
                  className={`${controlClass} px-3 py-2 rounded-xl text-xs font-medium transition-colors text-left flex items-center gap-2 cursor-pointer whitespace-nowrap`}
                >
                  <Zap className="w-3.5 h-3.5 text-amber-500 shrink-0" /> Split Complement
                </button>

                <button
                  onClick={() => applyHarmonize('monochrome')}
                  className={`${controlClass} px-3 py-2 rounded-xl text-xs font-medium transition-colors text-left flex items-center gap-2 cursor-pointer whitespace-nowrap`}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-sky-500 shrink-0" /> Monochrome
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={applySmartGradientFill}
                  className="px-3 py-2 rounded-xl bg-indigo-600/15 hover:bg-indigo-600/25 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Blend className="w-3.5 h-3.5 shrink-0" /> LCH Gradient (1–5)
                </button>

                <button
                  onClick={applyInvert}
                  className={`${controlClass} px-3 py-2 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap`}
                >
                  <ArrowRightLeft className="w-3.5 h-3.5 text-purple-500 shrink-0" /> Invert Colors
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => modifyBrighness(0.5)}
                  className={`${controlClass} px-2.5 py-2 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap`}
                >
                  <Sun className="w-3.5 h-3.5 text-amber-500 shrink-0" /> Lighten
                </button>

                <button
                  onClick={() => modifyBrighness(-0.5)}
                  className={`${controlClass} px-2.5 py-2 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap`}
                >
                  <Moon className="w-3.5 h-3.5 text-blue-500 shrink-0" /> Darken
                </button>

                <button
                  onClick={() => modifySaturation(0.6)}
                  className={`${controlClass} px-2.5 py-2 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap`}
                >
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> Saturate
                </button>
              </div>
            </div>

            {/* Save & Export Controls */}
            <div className={`border-t ${dividerClass} pt-4 space-y-3`}>
              <div className="flex gap-2 items-center">
                <input
                  type="text"
                  value={workspaceName}
                  onChange={(e) => setWorkspaceName(e.target.value)}
                  placeholder="Palette name..."
                  aria-label="Palette name"
                  className={`iced-control px-3.5 py-2 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 flex-1 ${
                    isBgLight ? 'text-slate-900' : 'text-white'
                  }`}
                />
                <button
                  onClick={() => setWorkspaceName(generateFunkyName())}
                  className={`${controlClass} p-2.5 rounded-xl transition-colors cursor-pointer`}
                  title="Generate random name"
                  aria-label="Generate random palette name"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  onClick={pullActiveColorIntoSlot}
                  className={`${controlClass} px-3 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap`}
                  title={`Apply main color ${activeColor} to Slot ${activeSlotIndex + 1}`}
                >
                  <Plus className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                  Apply Base
                </button>

                <button
                  onClick={saveWorkspaceToLibrary}
                  className="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <FolderHeart className="w-3.5 h-3.5 shrink-0" /> Save
                </button>

                <button
                  onClick={() => copyToClipboard(formatCssVariables(draftColors), 'Copied CSS variables')}
                  className={`${controlClass} px-3 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap`}
                >
                  <Code2 className="w-3.5 h-3.5 text-indigo-500 shrink-0" /> CSS
                </button>

                <button
                  onClick={() => {
                    const name = workspaceName.trim() || 'crafted-palette';
                    downloadPaletteAsPng(draftColors, `${name.replace(/\s+/g, '-')}.png`);
                    showToast('Exported palette PNG');
                  }}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer border whitespace-nowrap ${
                    isBgLight
                      ? 'bg-emerald-500/10 text-emerald-700 border-emerald-500/20 hover:bg-emerald-500/20'
                      : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20'
                  }`}
                >
                  <Download className="w-3.5 h-3.5 shrink-0" /> PNG
                </button>
              </div>
            </div>
          </section>

          {/* Daily Inspiration Feed */}
          <section className={`rounded-3xl p-6 space-y-6 ${surfaceClass}`}>
            <div className={`flex items-center justify-between pb-3 border-b ${dividerClass}`}>
              <h3 className="text-sm font-semibold">Daily Inspiration</h3>
              <button
                onClick={() => {
                  setFeedIteration((prev) => prev + 1);
                  showToast('Refreshed algorithmic feed');
                }}
                className={`${controlClass} px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0`}
              >
                <RefreshCw className="w-3 h-3" />
                Regenerate
              </button>
            </div>

            {/* Daily Single Shades */}
            <div className="space-y-3">
              <span className={`text-xs font-medium block ${mutedTextClass}`}>
                Curated Shades
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                {dailyFeed.colors.map((c, i) => (
                  <button
                    key={`${c.hex}-${i}`}
                    onClick={() => {
                      setActiveColor(c.hex);
                      setDraftColors((prev) => {
                        const next = [...prev];
                        next[activeSlotIndex] = c.hex;
                        return next;
                      });
                      showToast(`Loaded ${c.hex} into Slot ${activeSlotIndex + 1}`);
                    }}
                    className={`iced-control group text-left p-2.5 rounded-xl transition-colors cursor-pointer flex items-center gap-2.5 ${
                      isBgLight ? 'hover:bg-white/80' : 'hover:bg-white/[0.09]'
                    }`}
                  >
                    <div
                      className="w-7 h-7 rounded-lg border border-black/10 dark:border-white/10 shrink-0"
                      style={{ backgroundColor: c.hex }}
                    />
                    <div className="min-w-0 flex-1">
                      <span className="block text-xs font-semibold truncate">{c.name}</span>
                      <span className={`block text-[11px] font-mono tabular-nums ${mutedTextClass}`}>{c.hex}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Daily Palette Seeds */}
            <div className={`space-y-3 pt-4 border-t ${dividerClass}`}>
              <span className={`text-xs font-medium block ${mutedTextClass}`}>
                Seed Palettes
              </span>
              <div className="space-y-3">
                {dailyFeed.palettes.slice(0, 3).map((p, idx) => (
                  <div
                    key={`${p.name}-${idx}`}
                    className="iced-control p-3.5 rounded-2xl flex flex-col gap-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-xs font-semibold block truncate">{p.name}</span>
                        <span className={`text-[11px] block truncate ${mutedTextClass}`}>{p.desc}</span>
                      </div>
                      <button
                        onClick={() => copyWholePalette(p.colors)}
                        className={`text-xs font-medium px-2.5 py-1 rounded-lg transition-colors cursor-pointer shrink-0 ${
                          isBgLight ? 'hover:bg-slate-200 text-slate-600' : 'hover:bg-white/10 text-slate-300'
                        }`}
                      >
                        Copy HEX
                      </button>
                    </div>

                    <div className="flex w-full h-8 rounded-lg overflow-hidden border border-black/10 dark:border-white/10">
                      {p.colors.map((c, i) => (
                        <button
                          key={i}
                          onClick={() => {
                            setActiveColor(c);
                            setDraftColors((prev) => {
                              const next = [...prev];
                              next[i] = c;
                              return next;
                            });
                            showToast(`Loaded ${c} into Slot ${i + 1}`);
                          }}
                          className="flex-1 h-full cursor-pointer relative group/item"
                          style={{ backgroundColor: c }}
                          title={`Load ${c} into Slot ${i + 1}`}
                          aria-label={`Load ${c} into Slot ${i + 1}`}
                        />
                      ))}
                    </div>

                    <div className="flex justify-between items-center text-xs">
                      <button
                        onClick={() => {
                          downloadPaletteAsPng(p.colors, `daily-${p.name.replace(/\s+/g, '-')}.png`);
                          showToast('Exported palette PNG');
                        }}
                        className={`flex items-center gap-1.5 font-medium transition-colors cursor-pointer ${mutedTextClass} hover:text-indigo-500`}
                      >
                        <Download className="w-3.5 h-3.5" /> PNG
                      </button>

                      <button
                        onClick={() => loadPaletteToWorkspace(p.colors, p.name)}
                        className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 font-semibold flex items-center gap-0.5 transition-colors cursor-pointer"
                      >
                        Load Studio <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN: Saved Cabinet (lg:col-span-3) */}
        <section className={`lg:col-span-3 rounded-3xl p-6 min-h-[420px] flex flex-col justify-between ${surfaceClass}`}>
          <div className="space-y-4 flex-1">
            <div className={`flex items-center justify-between pb-3 border-b ${dividerClass}`}>
              <h3 className="text-sm font-semibold flex items-center gap-2">
                <FolderHeart className="w-4 h-4 text-rose-500" />
                Saved Cabinet
              </h3>
              <span className={`text-xs font-mono tabular-nums ${mutedTextClass}`}>
                {savedPalettes.length}
              </span>
            </div>

            {savedPalettes.length === 0 ? (
              <div className="py-12 text-center flex flex-col items-center justify-center">
                <Palette className={`w-9 h-9 mb-2.5 ${mutedTextClass}`} />
                <span className="text-sm font-semibold block">No saved palettes yet</span>
                <p className={`text-xs mt-1 max-w-[190px] leading-relaxed ${mutedTextClass}`}>
                  Click Save in the workspace to keep palettes in your browser.
                </p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[620px] overflow-y-auto pr-1">
                {savedPalettes.map((p, idx) => (
                  <div
                    key={`${p.id}-${idx}`}
                    className="iced-control p-3.5 rounded-2xl flex flex-col gap-2.5 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold truncate">{p.name}</span>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => copyWholePalette(p.colors)}
                          className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                            isBgLight ? 'hover:bg-slate-200 text-slate-500' : 'hover:bg-white/10 text-slate-400 hover:text-white'
                          }`}
                          title="Copy palette HEX codes"
                          aria-label={`Copy ${p.name} hex codes`}
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            downloadPaletteAsPng(p.colors, `library-${p.name.replace(/\s+/g, '-')}.png`);
                            showToast('Exported palette PNG');
                          }}
                          className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                            isBgLight ? 'hover:bg-slate-200 text-slate-500' : 'hover:bg-white/10 text-slate-400 hover:text-white'
                          }`}
                          title="Export PNG"
                          aria-label={`Export ${p.name} as PNG`}
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => deletePaletteFromLibrary(p.id)}
                          className="p-1.5 rounded-lg hover:bg-rose-500/10 text-rose-500 transition-colors cursor-pointer"
                          title="Delete palette"
                          aria-label={`Delete ${p.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="flex w-full h-7 rounded-lg overflow-hidden border border-black/10 dark:border-white/10">
                      {p.colors.map((color, colorIdx) => (
                        <button
                          key={colorIdx}
                          onClick={() => {
                            setActiveColor(color);
                            showToast(`Selected ${color}`);
                          }}
                          className="flex-1 h-full cursor-pointer"
                          style={{ backgroundColor: color }}
                          title={`Select ${color}`}
                          aria-label={`Select ${color}`}
                        />
                      ))}
                    </div>

                    <div className="flex items-center justify-between text-xs pt-0.5">
                      <span className={`font-mono text-[11px] truncate max-w-[110px] ${mutedTextClass}`}>
                        {p.colors[0]}…
                      </span>

                      <button
                        onClick={() => loadPaletteToWorkspace(p.colors, p.name)}
                        className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 font-semibold flex items-center gap-0.5 shrink-0 cursor-pointer"
                      >
                        Load <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <p className={`mt-5 pt-4 border-t ${dividerClass} text-xs leading-relaxed ${mutedTextClass}`}>
            Double-click any active slot to copy its HEX value directly to your clipboard.
          </p>
        </section>
      </div>
    </div>
  );
};
