export type ThemeMode = 'light' | 'dark';

export interface CoastalPalette {
  mode: ThemeMode;
  canvasGradient: [string, string, string];
  orbSky: string;
  orbLilac: string;
  orbPeach: string;
  orbCobalt: string;
  ink: string;
  inkSecondary: string;
  muted: string;
  line: string;
  navy: string;
  cobalt: string;
  cobaltLight: string;
  violet: string;
  mint: string;
  glassBg: string;
  glassStrongBg: string;
  glassBorder: string;
  glassHighlight: string;
  tabBarBg: string;
  inputBg: string;
  inputFocusBorder: string;
  chipActiveBg: string;
  chipActiveText: string;
  status: {
    PENDING: { text: string; bg: string };
    APPROVED: { text: string; bg: string };
    DECLINED: { text: string; bg: string };
    CANCELLED: { text: string; bg: string };
    COMPLETED: { text: string; bg: string };
  };
}

export const LIGHT_PALETTE: CoastalPalette = {
  mode: 'light',
  canvasGradient: ['#F4F7FF', '#EAF0FF', '#F3EEFF'],
  orbSky: 'rgba(124, 196, 255, 0.55)',
  orbLilac: 'rgba(183, 166, 255, 0.45)',
  orbPeach: 'rgba(255, 176, 137, 0.42)',
  orbCobalt: 'rgba(47, 91, 255, 0.25)',
  ink: '#0B1636',
  inkSecondary: '#33405F',
  muted: '#6B7896',
  line: 'rgba(11, 22, 54, 0.08)',
  navy: '#0A1F4C',
  cobalt: '#2F5BFF',
  cobaltLight: '#5B82FF',
  violet: '#7A6BFF',
  mint: '#3CCB9A',
  glassBg: 'rgba(255, 255, 255, 0.64)',
  glassStrongBg: 'rgba(255, 255, 255, 0.80)',
  glassBorder: 'rgba(255, 255, 255, 0.90)',
  glassHighlight: 'rgba(255, 255, 255, 0.95)',
  tabBarBg: 'rgba(255, 255, 255, 0.72)',
  inputBg: 'rgba(255, 255, 255, 0.68)',
  inputFocusBorder: 'rgba(47, 91, 255, 0.55)',
  chipActiveBg: '#0B1636',
  chipActiveText: '#FFFFFF',
  status: {
    PENDING: { text: '#C67B05', bg: '#FFF2DC' },
    APPROVED: { text: '#0E9F6E', bg: '#DDF7EC' },
    DECLINED: { text: '#E5484D', bg: '#FFE4E6' },
    CANCELLED: { text: '#6B7896', bg: '#ECEFF5' },
    COMPLETED: { text: '#2F5BFF', bg: '#E4EBFF' },
  },
};

export const DARK_PALETTE: CoastalPalette = {
  mode: 'dark',
  canvasGradient: ['#070B1F', '#0B1030', '#120B2C'],
  orbSky: 'rgba(47, 91, 255, 0.36)',
  orbLilac: 'rgba(122, 60, 255, 0.32)',
  orbPeach: 'rgba(0, 179, 199, 0.24)',
  orbCobalt: 'rgba(91, 130, 255, 0.28)',
  ink: '#EEF2FF',
  inkSecondary: '#C7D0EA',
  muted: '#8D99BB',
  line: 'rgba(255, 255, 255, 0.10)',
  navy: '#0A1F4C',
  cobalt: '#4E78FF',
  cobaltLight: '#7395FF',
  violet: '#9485FF',
  mint: '#3CCB9A',
  glassBg: 'rgba(20, 28, 58, 0.58)',
  glassStrongBg: 'rgba(24, 34, 72, 0.76)',
  glassBorder: 'rgba(255, 255, 255, 0.14)',
  glassHighlight: 'rgba(255, 255, 255, 0.22)',
  tabBarBg: 'rgba(16, 22, 50, 0.78)',
  inputBg: 'rgba(20, 28, 58, 0.62)',
  inputFocusBorder: 'rgba(91, 130, 255, 0.65)',
  chipActiveBg: '#EEF2FF',
  chipActiveText: '#0B1636',
  status: {
    PENDING: { text: '#FBBF24', bg: 'rgba(232, 147, 12, 0.18)' },
    APPROVED: { text: '#34D399', bg: 'rgba(14, 159, 110, 0.20)' },
    DECLINED: { text: '#F87171', bg: 'rgba(229, 72, 77, 0.20)' },
    CANCELLED: { text: '#A5B0CC', bg: 'rgba(107, 120, 150, 0.22)' },
    COMPLETED: { text: '#7EA2FF', bg: 'rgba(47, 91, 255, 0.22)' },
  },
};

export const AVATAR_GRADIENTS: [string, string][] = [
  ['#5B82FF', '#2F5BFF'],
  ['#FFB089', '#F2747E'],
  ['#5FD3B0', '#1FA37E'],
  ['#B7A6FF', '#7A6BFF'],
  ['#7CC4FF', '#3A8EE6'],
  ['#FFD36B', '#F0A21E'],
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
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) % AVATAR_GRADIENTS.length;
  }
  return AVATAR_GRADIENTS[Math.abs(hash) % AVATAR_GRADIENTS.length];
}
