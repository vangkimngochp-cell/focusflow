import type { ThemeId } from '../types';

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  subtitle: string;
  price: number;
  accent: string;
  accent2: string;
  border: string;
  borderStrong: string;
  glow: string;
  aura1: string;
  aura2: string;
  badgeColor: string;
}

export const APP_THEMES: ThemeConfig[] = [
  {
    id: 'default-cryo',
    name: 'Cryo Hydro Mặc Định',
    subtitle: 'Xanh biển Furina & băng tinh OLED nguyên bản',
    price: 0,
    accent: '#38bdf8',
    accent2: '#6366f1',
    border: 'rgba(103, 232, 249, 0.24)',
    borderStrong: 'rgba(56, 189, 248, 0.52)',
    glow: 'rgba(56, 189, 248, 0.18)',
    aura1: 'rgba(56, 189, 248, 0.14)',
    aura2: 'rgba(99, 102, 241, 0.14)',
    badgeColor: '#38bdf8',
  },
  {
    id: 'furina-hydro',
    name: 'Furina Hydro',
    subtitle: 'Hào quang Thủy Thần hoàng gia Fontaine rực rỡ',
    price: 80,
    accent: '#38bdf8',
    accent2: '#2563eb',
    border: 'rgba(56, 189, 248, 0.42)',
    borderStrong: 'rgba(96, 165, 250, 0.72)',
    glow: 'rgba(37, 99, 235, 0.34)',
    aura1: 'rgba(56, 189, 248, 0.24)',
    aura2: 'rgba(37, 99, 235, 0.22)',
    badgeColor: '#60a5fa',
  },
  {
    id: 'ellen-crimson',
    name: 'Ellen Joe Crimson',
    subtitle: 'Viền đỏ ánh hồng cá mập Victoria Housekeeping',
    price: 80,
    accent: '#fb7185',
    accent2: '#e11d48',
    border: 'rgba(251, 113, 133, 0.38)',
    borderStrong: 'rgba(251, 113, 133, 0.7)',
    glow: 'rgba(244, 63, 94, 0.3)',
    aura1: 'rgba(251, 113, 133, 0.2)',
    aura2: 'rgba(190, 24, 93, 0.18)',
    badgeColor: '#fb7185',
  },
  {
    id: 'cryo-frost',
    name: 'Cryo Frost',
    subtitle: 'Sương giá vương miện Băng Thần Snezhnaya',
    price: 80,
    accent: '#67e8f9',
    accent2: '#0ea5e9',
    border: 'rgba(165, 243, 252, 0.4)',
    borderStrong: 'rgba(103, 232, 249, 0.75)',
    glow: 'rgba(103, 232, 249, 0.28)',
    aura1: 'rgba(165, 243, 252, 0.2)',
    aura2: 'rgba(14, 165, 233, 0.18)',
    badgeColor: '#67e8f9',
  },
  {
    id: 'einstein-chalk',
    name: 'Einstein Chalkboard',
    subtitle: 'Phấn bảng xanh ngọc & tia sáng công thức E=mc²',
    price: 80,
    accent: '#34d399',
    accent2: '#facc15',
    border: 'rgba(52, 211, 153, 0.36)',
    borderStrong: 'rgba(250, 204, 21, 0.62)',
    glow: 'rgba(52, 211, 153, 0.25)',
    aura1: 'rgba(52, 211, 153, 0.16)',
    aura2: 'rgba(250, 204, 21, 0.14)',
    badgeColor: '#34d399',
  },
];

export function getThemeConfig(id: ThemeId): ThemeConfig {
  return APP_THEMES.find((t) => t.id === id) ?? APP_THEMES[0];
}
