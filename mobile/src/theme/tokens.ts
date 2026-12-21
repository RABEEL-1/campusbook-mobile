export type ThemeMode = 'light' | 'dark';

export const FONT = {
  serif: 'InstrumentSerif',
  sans: 'Geist',
  mono: 'GeistMono',
} as const;

export interface LiquidGlassPalette {
  mode: ThemeMode;
  bg: string;
  bgGradient: [string, string, string];
  atmosphereTop: string;
  atmosphereMid: string;
  atmosphereBottom: string;
  ink: string;
  inkSecondary: string;
  muted: string;
  hairline: string;
  accent: string;
  accentSoft: string;
  surface: string;
  surfaceElevated: string;
  surfaceBorder: string;
  surfaceTopRim: string;
  dockBg: string;
  dockActivePill: string;
  inputBg: string;
  inputFocusBorder: string;
  pillActiveBg: string;
  pillActiveText: string;
  status: {
    PENDING: { text: string; bg: string; dot: string };
    APPROVED: { text: string; bg: string; dot: string };
    DECLINED: { text: string; bg: string; dot: string };
    CANCELLED: { text: string; bg: string; dot: string };
    COMPLETED: { text: string; bg: string; dot: string };
  };
}

export const LIGHT_PALETTE: LiquidGlassPalette = {
  mode: 'light',
  bg: '#F5F6FA',
  bgGradient: ['#F8F9FC', '#F2F4FA', '#EEF1F8'],
  atmosphereTop: 'rgba(59, 118, 255, 0.16)',
  atmosphereMid: 'rgba(139, 122, 255, 0.10)',
  atmosphereBottom: 'rgba(255, 168, 122, 0.11)',
  ink: '#0C1222',
  inkSecondary: '#3A4358',
  muted: '#6E7891',
  hairline: 'rgba(12, 18, 34, 0.08)',
  accent: '#1E50FF',
  accentSoft: 'rgba(30, 80, 255, 0.10)',
  surface: 'rgba(255, 255, 255, 0.72)',
  surfaceElevated: 'rgba(255, 255, 255, 0.88)',
  surfaceBorder: 'rgba(255, 255, 255, 0.92)',
  surfaceTopRim: 'rgba(255, 255, 255, 1)',
  dockBg: 'rgba(255, 255, 255, 0.78)',
  dockActivePill: 'rgba(30, 80, 255, 0.10)',
  inputBg: 'rgba(255, 255, 255, 0.80)',
  inputFocusBorder: 'rgba(30, 80, 255, 0.55)',
  pillActiveBg: '#0C1222',
  pillActiveText: '#FFFFFF',
  status: {
    PENDING: { text: '#B4690E', bg: 'rgba(232, 147, 12, 0.12)', dot: '#E8930C' },
    APPROVED: { text: '#0B875B', bg: 'rgba(14, 159, 110, 0.12)', dot: '#0E9F6E' },
    DECLINED: { text: '#C83238', bg: 'rgba(229, 72, 77, 0.12)', dot: '#E5484D' },
    CANCELLED: { text: '#5D677E', bg: 'rgba(107, 120, 150, 0.12)', dot: '#6B7896' },
    COMPLETED: { text: '#1E50FF', bg: 'rgba(30, 80, 255, 0.10)', dot: '#1E50FF' },
  },
};

export const DARK_PALETTE: LiquidGlassPalette = {
  mode: 'dark',
  bg: '#070912',
  bgGradient: ['#080B16', '#0A0E1E', '#0D0B1B'],
  atmosphereTop: 'rgba(47, 91, 255, 0.34)',
  atmosphereMid: 'rgba(110, 72, 255, 0.22)',
  atmosphereBottom: 'rgba(16, 185, 196, 0.16)',
  ink: '#F2F5FF',
  inkSecondary: '#B8C2DC',
  muted: '#7E8AA8',
  hairline: 'rgba(255, 255, 255, 0.08)',
  accent: '#5C85FF',
  accentSoft: 'rgba(92, 133, 255, 0.16)',
  surface: 'rgba(255, 255, 255, 0.055)',
  surfaceElevated: 'rgba(255, 255, 255, 0.085)',
  surfaceBorder: 'rgba(255, 255, 255, 0.12)',
  surfaceTopRim: 'rgba(255, 255, 255, 0.22)',
  dockBg: 'rgba(14, 19, 38, 0.78)',
  dockActivePill: 'rgba(255, 255, 255, 0.10)',
  inputBg: 'rgba(255, 255, 255, 0.06)',
  inputFocusBorder: 'rgba(92, 133, 255, 0.65)',
  pillActiveBg: '#F2F5FF',
  pillActiveText: '#080B16',
  status: {
    PENDING: { text: '#FBBF24', bg: 'rgba(245, 158, 11, 0.16)', dot: '#FBBF24' },
    APPROVED: { text: '#34D399', bg: 'rgba(16, 185, 129, 0.16)', dot: '#34D399' },
    DECLINED: { text: '#F87171', bg: 'rgba(239, 68, 68, 0.16)', dot: '#F87171' },
    CANCELLED: { text: '#94A3B8', bg: 'rgba(148, 163, 184, 0.14)', dot: '#94A3B8' },
    COMPLETED: { text: '#7CA3FF', bg: 'rgba(92, 133, 255, 0.16)', dot: '#7CA3FF' },
  },
};

export const AVATAR_GRADIENTS: [string, string][] = [
  ['#3B66FF', '#1E40AF'],
  ['#E07A5F', '#B84A39'],
  ['#1F9D7A', '#0F6E56'],
  ['#6D5BD0', '#4535A6'],
  ['#2B7DE9', '#1D4ED8'],
  ['#D98A2B', '#A86114'],
];

export function getInitials(name: string): string {
  const parts = name
    .replace(/^(Dr\.|Prof\.|Mr\.|Ms\.|Mrs\.)\s+/i, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'CB';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function getAvatarGradient(seed: string | number): [string, string] {
  const str = String(seed);
  let hash = 2166136261;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return AVATAR_GRADIENTS[(hash >>> 0) % AVATAR_GRADIENTS.length];
}
