export type TabId = 'overview' | 'study' | 'wish' | 'sleep' | 'habits';

export type MascotId = 'furina' | 'ellen' | 'tsaritsa' | 'einstein';

export type ThemeId =
  | 'default-cryo'
  | 'furina-hydro'
  | 'ellen-crimson'
  | 'cryo-frost'
  | 'einstein-chalk';

export type SubjectTag = 'Toán' | 'Lý' | 'Hóa' | 'Anh' | 'Khác';

export type RarityTier = 'white' | 'blue' | 'purple' | 'gold' | 'red' | 'net-ticket' | 'net-2h' | 'zzz-troll';

export type TicketKind = '10m' | '15m' | '20m' | '25m' | '30m' | '55m' | '120m-net';

export type DeepStudyMode = 'paper' | 'strict';

export type AlarmToneId = 'cryo-chime' | 'hydro-harp' | 'ellen-pulse' | 'digital-beep';

export interface ExamItem {
  id: string;
  name: string;
  dateISO: string; // YYYY-MM-DDTHH:mm
  startDateISO: string; // YYYY-MM-DD for progress calculation
  note?: string;
}

export interface StudyReminder {
  id: string;
  title: string;
  subject: SubjectTag;
  dateTimeISO: string; // YYYY-MM-DDTHH:mm
  completed: boolean;
  rewarded: boolean; // anti-farm: +5 ✨ once per reminder
}

export interface WishReward {
  id: string;
  banner: 'play-tickets' | 'net-zzz';
  rarity: RarityTier;
  name: string;
  subtitle: string;
  ticketKind?: TicketKind;
  minutes?: number;
  isNetWishToken?: boolean;
  isZzzTroll?: boolean;
  timestamp: number;
}

export interface ActiveTicketTimer {
  endTimestamp: number;
  startedAt: number;
  totalMinutes: number;
  labels: string[];
  isTestSpeed?: boolean;
}

export interface AlarmItem {
  id: string;
  time: string; // HH:mm
  label: string;
  days: number[]; // 1=T2 ... 6=T7, 0=CN; empty = one-time
  enabled: boolean;
  tone: AlarmToneId;
}

export interface HabitItem {
  id: string;
  title: string;
  icon: string; // emoji or lucide key
  completedDates: string[]; // YYYY-MM-DD
  rewardedDates: string[]; // YYYY-MM-DD anti-farm
}

export interface DeepStudyState {
  isRunning: boolean;
  mode: DeepStudyMode;
  /** Accumulated continuous seconds before the current active segment */
  accumulatedSeconds: number;
  /** Epoch ms when the current active segment started (null if paused) */
  segmentStartMs: number | null;
  /** How many 5-min drops have already been awarded in this session */
  dropsAwarded: number;
  /** Strict mode grace counter: 0 = unused, 1 = used 1 grace, 2+ = streak reset */
  awayViolations: number;
  /** Seconds elapsed toward 90-min bonus streak (resets on 2nd strict violation) */
  streakSeconds: number;
  /** Last warning message shown by Ellen Joe when returning from away */
  lastStrictAlert: string | null;
}

export interface PomodoroState {
  preset: '25/5' | '50/10';
  phase: 'work' | 'break';
  isRunning: boolean;
  remainingSeconds: number;
  endTimestamp: number | null;
  completedSessionsToday: number;
}

export interface DailyStats {
  dateKey: string; // YYYY-MM-DD
  deepStudySeconds: number;
  pomodoroSessions: number;
  primogemsEarned: number;
}

export interface AppSettings {
  particlesEnabled: boolean;
  soundEnabled: boolean;
  testMode: boolean;
  activeTheme: ThemeId;
  unlockedThemes: ThemeId[];
  unlockedQuotes: string[]; // quote IDs
  pinnedQuotes: Partial<Record<MascotId, string>>; // optional pinned quote ID per mascot
  customMascotImages: Partial<Record<MascotId, string>>; // URL or compressed data URL
  selectedPresetIndex: Record<MascotId, number>;
  sleepWakeTime: string; // HH:mm
  sleepCalcMode: 'wake' | 'sleep-now';
  targetBedtime: string; // HH:mm
  expirationMascot: 'einstein' | 'furina';
}

export interface AppState {
  version: number;
  primogems: number;
  netWishTokens: number; // 🎟️ Vé Quay Chơi Net (5% drop from Banner 1)
  pityCount: number; // Pulls since last Gold/Red/NetToken on Banner 1
  zzzTrophyCount: number; // Number of times hit 50/50 Ellen Joe Zzz
  exams: ExamItem[];
  primaryExamId: string;
  reminders: StudyReminder[];
  tickets: Record<TicketKind, number>;
  activeTicket: ActiveTicketTimer | null;
  wishHistory: WishReward[];
  alarms: AlarmItem[];
  habits: HabitItem[];
  dailyStats: DailyStats;
  settings: AppSettings;
}
