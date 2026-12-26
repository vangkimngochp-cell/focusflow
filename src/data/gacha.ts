import type { RarityTier, TicketKind, WishReward } from '../types';

export interface TicketMeta {
  kind: TicketKind;
  label: string;
  shortLabel: string;
  minutes: number;
  rarity: RarityTier;
  color: string;
  bgTint: string;
  borderTint: string;
  badge: string;
}

export const TICKET_CATALOG: Record<TicketKind, TicketMeta> = {
  '10m': {
    kind: '10m',
    label: 'Vé 10 phút chơi',
    shortLabel: '10 phút',
    minutes: 10,
    rarity: 'white',
    color: '#F8FAFC',
    bgTint: 'rgba(248, 250, 252, 0.10)',
    borderTint: 'rgba(248, 250, 252, 0.30)',
    badge: 'Trắng',
  },
  '15m': {
    kind: '15m',
    label: 'Vé 15 phút chơi',
    shortLabel: '15 phút',
    minutes: 15,
    rarity: 'blue',
    color: '#38BDF8',
    bgTint: 'rgba(56, 189, 248, 0.13)',
    borderTint: 'rgba(56, 189, 248, 0.38)',
    badge: 'Xanh lam',
  },
  '20m': {
    kind: '20m',
    label: 'Vé 20 phút chơi',
    shortLabel: '20 phút',
    minutes: 20,
    rarity: 'blue',
    color: '#38BDF8',
    bgTint: 'rgba(56, 189, 248, 0.15)',
    borderTint: 'rgba(56, 189, 248, 0.45)',
    badge: 'Xanh lam',
  },
  '25m': {
    kind: '25m',
    label: 'Vé 25 phút chơi',
    shortLabel: '25 phút',
    minutes: 25,
    rarity: 'purple',
    color: '#A855F7',
    bgTint: 'rgba(168, 85, 247, 0.16)',
    borderTint: 'rgba(168, 85, 247, 0.45)',
    badge: 'Tím ★4',
  },
  '30m': {
    kind: '30m',
    label: 'Vé 30 phút chơi',
    shortLabel: '30 phút',
    minutes: 30,
    rarity: 'gold',
    color: '#FACC15',
    bgTint: 'rgba(250, 204, 21, 0.16)',
    borderTint: 'rgba(250, 204, 21, 0.48)',
    badge: 'Vàng ★5',
  },
  '55m': {
    kind: '55m',
    label: 'Vé 55 phút chơi',
    shortLabel: '55 phút',
    minutes: 55,
    rarity: 'red',
    color: '#EF4444',
    bgTint: 'rgba(239, 68, 68, 0.18)',
    borderTint: 'rgba(239, 68, 68, 0.55)',
    badge: 'Đỏ Mythic',
  },
  '120m-net': {
    kind: '120m-net',
    label: 'Vé Chơi Net 2 Tiếng',
    shortLabel: '2 tiếng Net',
    minutes: 120,
    rarity: 'net-2h',
    color: '#EF4444',
    bgTint: 'rgba(239, 68, 68, 0.22)',
    borderTint: 'rgba(250, 204, 21, 0.72)',
    badge: 'NET 2H ★6',
  },
};

export const RARITY_ORDER: Record<RarityTier, number> = {
  white: 1,
  blue: 2,
  purple: 3,
  'zzz-troll': 3.5,
  gold: 4,
  red: 5,
  'net-ticket': 5.5,
  'net-2h': 6,
};

export const RARITY_VISUAL: Record<
  RarityTier,
  { color: string; glow: string; label: string; stars: number }
> = {
  white: {
    color: '#F8FAFC',
    glow: 'rgba(248, 250, 252, 0.75)',
    label: 'Trắng',
    stars: 2,
  },
  blue: {
    color: '#38BDF8',
    glow: 'rgba(56, 189, 248, 0.85)',
    label: 'Xanh Lam',
    stars: 3,
  },
  purple: {
    color: '#A855F7',
    glow: 'rgba(168, 85, 247, 0.9)',
    label: 'Tím',
    stars: 4,
  },
  gold: {
    color: '#FACC15',
    glow: 'rgba(250, 204, 21, 0.95)',
    label: 'Vàng Huyền Thoại',
    stars: 5,
  },
  red: {
    color: '#EF4444',
    glow: 'rgba(239, 68, 68, 0.95)',
    label: 'Đỏ Mythic',
    stars: 6,
  },
  'net-ticket': {
    color: '#FB7185',
    glow: 'rgba(251, 113, 133, 0.98)',
    label: 'Đỏ Đặc Biệt · Vé Quay Net',
    stars: 6,
  },
  'net-2h': {
    color: '#EF4444',
    glow: 'rgba(250, 204, 21, 0.98)',
    label: 'THẮNG 50/50 · NET 2 TIẾNG',
    stars: 6,
  },
  'zzz-troll': {
    color: '#A855F7',
    glow: 'rgba(251, 113, 133, 0.9)',
    label: 'LỆCH RATE 50/50 · ZZZ...',
    stars: 5,
  },
};

export const BANNER1_RATES_INFO = [
  { label: 'Vé 10 phút chơi', tier: 'Trắng', rate: '25%', color: '#F8FAFC' },
  { label: 'Vé 15 phút chơi', tier: 'Xanh lam', rate: '25%', color: '#38BDF8' },
  { label: 'Vé 20 phút chơi', tier: 'Xanh lam', rate: '20%', color: '#38BDF8' },
  { label: 'Vé 25 phút chơi', tier: 'Tím', rate: '13%', color: '#A855F7' },
  { label: 'Vé 30 phút chơi', tier: 'Vàng', rate: '9%', color: '#FACC15' },
  { label: 'Vé 55 phút chơi', tier: 'Đỏ Mythic', rate: '3%', color: '#EF4444' },
  { label: '🎟️ Vé Quay Chơi Net (dùng cho Banner 2)', tier: 'Đặc biệt', rate: '5%', color: '#FB7185' },
];

export const SOFT_PITY_START = 10; // after 10 pulls without high tier -> pull 11 starts boosting
export const HARD_PITY_AT = 15; // pull 15 guarantees Gold / Red / Net Wish Token

/**
 * Roll a single pull on Banner 1 (Vé Thời Gian Chơi).
 * Base rates: 25% White 10m, 25% Blue 15m, 20% Blue 20m, 13% Purple 25m,
 * 9% Gold 30m, 3% Red 55m, 5% Net Wish Token (total = 100%).
 * Soft pity begins after 10 pulls without Gold/Red/NetToken; Hard pity guarantees high tier at pull 15.
 */
export function rollBanner1(currentPity: number): {
  reward: WishReward;
  nextPity: number;
} {
  const nextPullNum = currentPity + 1;
  const now = Date.now();
  const id = `w1-${now}-${Math.random().toString(36).slice(2, 7)}`;

  // High tier total base = 9 + 3 + 5 = 17%
  let highTierChance = 0.17;
  if (nextPullNum >= HARD_PITY_AT) {
    highTierChance = 1.0;
  } else if (nextPullNum > SOFT_PITY_START) {
    // Ramps sharply on pulls 11..14: 35%, 55%, 75%, 90%
    highTierChance = Math.min(0.95, 0.17 + (nextPullNum - SOFT_PITY_START) * 0.19);
  }

  const r = Math.random();
  if (r < highTierChance) {
    // Split high tier proportionally: Gold 9/17 (~52.9%), Red 3/17 (~17.6%), Net Token 5/17 (~29.4%)
    const sub = Math.random() * 17;
    if (sub < 5) {
      return {
        nextPity: 0,
        reward: {
          id,
          banner: 'play-tickets',
          rarity: 'net-ticket',
          name: '🎟️ Vé Quay Chơi Net',
          subtitle: 'Dùng để thử vận may 50/50 ở Banner 2 (Net 2 tiếng / Zzz)!',
          isNetWishToken: true,
          timestamp: now,
        },
      };
    }
    if (sub < 8) {
      return {
        nextPity: 0,
        reward: {
          id,
          banner: 'play-tickets',
          rarity: 'red',
          name: 'Vé 55 phút chơi',
          subtitle: 'Đỏ Mythic! Gần trọn một tiếng giải trí cực đã!',
          ticketKind: '55m',
          minutes: 55,
          timestamp: now,
        },
      };
    }
    return {
      nextPity: 0,
      reward: {
        id,
        banner: 'play-tickets',
        rarity: 'gold',
        name: 'Vé 30 phút chơi',
        subtitle: 'Vàng Huyền Thoại! Đủ làm vài trận rank gọn gàng!',
        ticketKind: '30m',
        minutes: 30,
        timestamp: now,
      },
    };
  }

  // Normal tier split (remaining 83%: White 25, Blue15 25, Blue20 20, Purple 13)
  const sub = Math.random() * 83;
  if (sub < 25) {
    return {
      nextPity: nextPullNum,
      reward: {
        id,
        banner: 'play-tickets',
        rarity: 'white',
        name: 'Vé 10 phút chơi',
        subtitle: 'Nghỉ mắt thư giãn nhanh 10 phút nhé!',
        ticketKind: '10m',
        minutes: 10,
        timestamp: now,
      },
    };
  }
  if (sub < 50) {
    return {
      nextPity: nextPullNum,
      reward: {
        id,
        banner: 'play-tickets',
        rarity: 'blue',
        name: 'Vé 15 phút chơi',
        subtitle: 'Xả hơi 15 phút rồi quay lại học tiếp nào!',
        ticketKind: '15m',
        minutes: 15,
        timestamp: now,
      },
    };
  }
  if (sub < 70) {
    return {
      nextPity: nextPullNum,
      reward: {
        id,
        banner: 'play-tickets',
        rarity: 'blue',
        name: 'Vé 20 phút chơi',
        subtitle: 'Vừa khéo xem 1 tập anime ngắn!',
        ticketKind: '20m',
        minutes: 20,
        timestamp: now,
      },
    };
  }
  return {
    nextPity: nextPullNum,
    reward: {
      id,
      banner: 'play-tickets',
      rarity: 'purple',
      name: 'Vé 25 phút chơi',
      subtitle: 'Tím 4★! Đủ 1 tập anime full HD hoặc 1 ván game!',
      ticketKind: '25m',
      minutes: 25,
      timestamp: now,
    },
  };
}

/**
 * Roll Banner 2 (Net 2 Tiếng / Zzz) using 1 🎟️ Vé Quay Chơi Net.
 * Exact 50% Vé Chơi Net 2 tiếng (120 phút) vs 50% Lệch Rate Ellen Joe Zzz...
 */
export function rollBanner2NetZzz(): WishReward {
  const now = Date.now();
  const id = `w2-${now}-${Math.random().toString(36).slice(2, 7)}`;
  const winNet = Math.random() < 0.5;
  if (winNet) {
    return {
      id,
      banner: 'net-zzz',
      rarity: 'net-2h',
      name: 'Vé Chơi Net 2 Tiếng',
      subtitle: 'THẮNG 50/50! 120 phút ra net xả láng đã vào Túi Vé Chơi!',
      ticketKind: '120m-net',
      minutes: 120,
      timestamp: now,
    };
  }
  return {
    id,
    banner: 'net-zzz',
    rarity: 'zzz-troll',
    name: 'Zzz... Lệch Rate Rồi!',
    subtitle: 'Ellen Joe bảo: "Hôm nay khỏi ra net, về đắp chăn đi ngủ hoặc học tiếp đi~"',
    isZzzTroll: true,
    timestamp: now,
  };
}

export function getHighestRarity(rewards: WishReward[]): RarityTier {
  let best: RarityTier = 'white';
  for (const r of rewards) {
    if (RARITY_ORDER[r.rarity] > RARITY_ORDER[best]) {
      best = r.rarity;
    }
  }
  return best;
}
