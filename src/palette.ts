export const PALETTE_KEYS = [
  'accent-light',
  'accent-dark',
  'background-light',
  'background-dark',
] as const;

export type PaletteKey = (typeof PALETTE_KEYS)[number];
export type Palette = Record<PaletteKey, string>;
export type Rgb = [number, number, number];
export type Hsl = [number, number, number];

const HUE_BINS = 36;
const MIN_ACCENT_WEIGHT = 0.02;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export function rgbToHsl([r, g, b]: Rgb): Hsl {
  const [rn, gn, bn] = [r / 255, g / 255, b / 255];
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  const chroma = max - min;
  if (chroma === 0) return [0, 0, l];
  const s = chroma / (1 - Math.abs(2 * l - 1));
  let h: number;
  if (max === rn) h = ((gn - bn) / chroma) % 6;
  else if (max === gn) h = (bn - rn) / chroma + 2;
  else h = (rn - gn) / chroma + 4;
  return [(h * 60 + 360) % 360, s, l];
}

export function hslToHex([h, s, l]: Hsl): string {
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const channel = l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(channel * 255).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

export function hexToRgb(value: unknown): Rgb | null {
  if (typeof value !== 'string') return null;
  const match = /^#?([0-9a-f]{6})$/i.exec(value.trim());
  if (!match) return null;
  const n = parseInt(match[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function hexToHsl(value: unknown): Hsl | null {
  const rgb = hexToRgb(value);
  return rgb && rgbToHsl(rgb);
}

export function paletteFromPixels(rgba: Uint8ClampedArray): Palette {
  const total: Rgb = [0, 0, 0];
  const bins = Array.from({ length: HUE_BINS }, () => ({ weight: 0, hue: 0, sat: 0 }));
  let pixels = 0;

  for (let i = 0; i < rgba.length; i += 4) {
    const rgb: Rgb = [rgba[i], rgba[i + 1], rgba[i + 2]];
    total[0] += rgb[0];
    total[1] += rgb[1];
    total[2] += rgb[2];
    pixels++;

    const [h, s, l] = rgbToHsl(rgb);
    const weight = s * (1 - Math.abs(2 * l - 1));
    const bin = bins[Math.floor(h / (360 / HUE_BINS)) % HUE_BINS];
    bin.weight += weight;
    bin.hue += h * weight;
    bin.sat += s * weight;
  }

  const average = rgbToHsl(total.map((c) => c / Math.max(pixels, 1)) as Rgb);
  const best = bins.reduce((a, b) => (b.weight > a.weight ? b : a));
  const vivid = best.weight / Math.max(pixels, 1) >= MIN_ACCENT_WEIGHT;
  const accentHue = vivid ? best.hue / best.weight : average[0];
  const accentSat = vivid ? clamp(best.sat / best.weight, 0.5, 0.85) : 0;
  const backgroundSat = Math.min(average[1], 0.3);

  return {
    'accent-light': hslToHex([accentHue, accentSat, 0.45]),
    'accent-dark': hslToHex([accentHue, accentSat, 0.65]),
    'background-light': hslToHex([average[0], backgroundSat, 0.94]),
    'background-dark': hslToHex([average[0], backgroundSat, 0.1]),
  };
}
