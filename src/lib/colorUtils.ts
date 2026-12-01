import chroma from 'chroma-js';

export type HarmonyType = 'complementary' | 'analogous' | 'triadic' | 'tetradic' | 'monochromatic';

export const generateHarmony = (color: string, type: HarmonyType): string[] => {
  const base = chroma(color);

  switch (type) {
    case 'complementary':
      return [color, base.set('hsl.h', (base.get('hsl.h') + 180) % 360).hex()];

    case 'analogous':
      return [
        base.set('hsl.h', (base.get('hsl.h') - 30 + 360) % 360).hex(),
        color,
        base.set('hsl.h', (base.get('hsl.h') + 30) % 360).hex(),
      ];

    case 'triadic':
      return [
        color,
        base.set('hsl.h', (base.get('hsl.h') + 120) % 360).hex(),
        base.set('hsl.h', (base.get('hsl.h') + 240) % 360).hex(),
      ];

    case 'tetradic':
      return [
        color,
        base.set('hsl.h', (base.get('hsl.h') + 90) % 360).hex(),
        base.set('hsl.h', (base.get('hsl.h') + 180) % 360).hex(),
        base.set('hsl.h', (base.get('hsl.h') + 270) % 360).hex(),
      ];

    case 'monochromatic':
      return [
        base.brighten(1.5).hex(),
        base.brighten(0.75).hex(),
        color,
        base.darken(0.75).hex(),
        base.darken(1.5).hex(),
      ];

    default:
      return [color];
  }
};

export interface ShadeStep {
  label: string;
  hex: string;
}

export const generateShadesAndTints = (color: string): ShadeStep[] => {
  try {
    const base = chroma(color);
    const lightest = chroma.mix(base, '#ffffff', 0.9, 'lab');
    const darkest = chroma.mix(base, '#050814', 0.84, 'lab');
    const scale = chroma.scale([lightest, base, darkest]).mode('lab').colors(9);
    const labels = ['100', '200', '300', '400', '500', '600', '700', '800', '900'];
    return scale.map((hex, index) => ({
      label: labels[index],
      hex: hex.toUpperCase(),
    }));
  } catch {
    return [];
  }
};

export const formatCssVariables = (colors: string[], prefix = 'color'): string => {
  return `:root {\n${colors.map((c, i) => `  --${prefix}-${i + 1}: ${c.toUpperCase()};`).join('\n')}\n}`;
};

export const downloadColorAsPng = (color: string, filename: string = 'color.png') => {
  const canvas = document.createElement('canvas');
  canvas.width = 4096;
  canvas.height = 2160;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = color;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const link = document.createElement('a');
  link.download = filename;
  link.href = canvas.toDataURL('image/png');
  link.click();
};

export const copyColorImageToClipboard = async (color: string): Promise<boolean> => {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 1200;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    ctx.fillStyle = color;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    return new Promise<boolean>((resolve) => {
      canvas.toBlob(async (blob) => {
        if (!blob) {
          resolve(false);
          return;
        }
        try {
          const item = new ClipboardItem({ [blob.type]: blob });
          await navigator.clipboard.write([item]);
          resolve(true);
        } catch (err) {
          console.error('Clipboard copy failed:', err);
          resolve(false);
        }
      }, 'image/png');
    });
  } catch (error) {
    console.error('Error copying color image:', error);
    return false;
  }
};

export const downloadPaletteAsPng = (colors: string[], filename: string = 'palette.png') => {
  const canvas = document.createElement('canvas');
  const width = 4096;
  const height = 2160;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const stripeWidth = width / colors.length;
  colors.forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.fillRect(i * stripeWidth, 0, stripeWidth, height);
  });

  const link = document.createElement('a');
  link.download = filename;
  link.href = canvas.toDataURL('image/png');
  link.click();
};
