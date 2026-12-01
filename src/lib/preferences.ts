export interface AtmosphereSettings {
  isDarkMode: boolean;
  showStars: boolean;
  showRiver: boolean;
  showBlobs: boolean;
  showCornerGlow: boolean;
  intensity: number;
  hasAcceptedRiverWarning: boolean;
  hasAcceptedBlobsWarning: boolean;
}

export const DEFAULT_ATMOSPHERE_SETTINGS: AtmosphereSettings = {
  isDarkMode: true,
  showStars: true,
  showRiver: false,
  showBlobs: false,
  showCornerGlow: true,
  intensity: 80,
  hasAcceptedRiverWarning: false,
  hasAcceptedBlobsWarning: false,
};

const STORAGE_KEY = 'colorcraft_atmosphere';
const COOKIE_NAME = 'colorcraft_atmosphere';
const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365; // 1 year

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = document.cookie.match(new RegExp(`(?:^|; )${escaped}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

function writeCookie(name: string, value: string, maxAgeSeconds: number): void {
  if (typeof document === 'undefined') return;
  const isHttps = typeof window !== 'undefined' && window.location.protocol === 'https:';
  const secureFlag = isHttps ? '; Secure' : '';
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAgeSeconds}; SameSite=Lax${secureFlag}`;
}

function sanitizeSettings(raw: Partial<AtmosphereSettings>): AtmosphereSettings {
  const intensityNum = typeof raw.intensity === 'number' && !Number.isNaN(raw.intensity)
    ? Math.max(20, Math.min(100, Math.round(raw.intensity)))
    : DEFAULT_ATMOSPHERE_SETTINGS.intensity;

  return {
    isDarkMode: typeof raw.isDarkMode === 'boolean' ? raw.isDarkMode : DEFAULT_ATMOSPHERE_SETTINGS.isDarkMode,
    showStars: typeof raw.showStars === 'boolean' ? raw.showStars : DEFAULT_ATMOSPHERE_SETTINGS.showStars,
    showRiver: typeof raw.showRiver === 'boolean' ? raw.showRiver : DEFAULT_ATMOSPHERE_SETTINGS.showRiver,
    showBlobs: typeof raw.showBlobs === 'boolean' ? raw.showBlobs : DEFAULT_ATMOSPHERE_SETTINGS.showBlobs,
    showCornerGlow: typeof raw.showCornerGlow === 'boolean' ? raw.showCornerGlow : DEFAULT_ATMOSPHERE_SETTINGS.showCornerGlow,
    intensity: intensityNum,
    hasAcceptedRiverWarning: typeof raw.hasAcceptedRiverWarning === 'boolean'
      ? raw.hasAcceptedRiverWarning
      : DEFAULT_ATMOSPHERE_SETTINGS.hasAcceptedRiverWarning,
    hasAcceptedBlobsWarning: typeof raw.hasAcceptedBlobsWarning === 'boolean'
      ? raw.hasAcceptedBlobsWarning
      : DEFAULT_ATMOSPHERE_SETTINGS.hasAcceptedBlobsWarning,
  };
}

export function loadAtmosphereSettings(): AtmosphereSettings {
  let parsed: Partial<AtmosphereSettings> | null = null;

  // 1. Prefer cookie if present
  try {
    const cookieVal = readCookie(COOKIE_NAME);
    if (cookieVal) {
      parsed = JSON.parse(cookieVal) as Partial<AtmosphereSettings>;
    }
  } catch (_) {
    parsed = null;
  }

  // 2. Fallback to localStorage site data
  if (!parsed) {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        parsed = JSON.parse(stored) as Partial<AtmosphereSettings>;
      }
    } catch (_) {
      parsed = null;
    }
  }

  // 3. Migrate legacy warning keys if needed
  const merged: Partial<AtmosphereSettings> = parsed ? { ...parsed } : {};
  try {
    if (merged.hasAcceptedRiverWarning === undefined && localStorage.getItem('hasAcceptedRiverWarning') === 'true') {
      merged.hasAcceptedRiverWarning = true;
    }
    if (merged.hasAcceptedBlobsWarning === undefined && localStorage.getItem('hasAcceptedBlobsWarning') === 'true') {
      merged.hasAcceptedBlobsWarning = true;
    }
  } catch (_) {}

  return sanitizeSettings(merged);
}

export function saveAtmosphereSettings(settings: AtmosphereSettings): void {
  const clean = sanitizeSettings(settings);
  const serialized = JSON.stringify(clean);

  try {
    writeCookie(COOKIE_NAME, serialized, COOKIE_MAX_AGE_SECONDS);
  } catch (_) {}

  try {
    localStorage.setItem(STORAGE_KEY, serialized);
    localStorage.setItem('hasAcceptedRiverWarning', String(clean.hasAcceptedRiverWarning));
    localStorage.setItem('hasAcceptedBlobsWarning', String(clean.hasAcceptedBlobsWarning));
  } catch (_) {}
}

export function resetAtmosphereSettings(): AtmosphereSettings {
  const defaults = { ...DEFAULT_ATMOSPHERE_SETTINGS };
  saveAtmosphereSettings(defaults);
  return defaults;
}
