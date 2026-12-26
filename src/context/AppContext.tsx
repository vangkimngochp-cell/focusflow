import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type {
  AlarmItem,
  AppSettings,
  AppState,
  DeepStudyMode,
  DeepStudyState,
  ExamItem,
  MascotId,
  PomodoroState,
  StudyReminder,
  TabId,
  ThemeId,
  TicketKind,
  WishReward,
} from '../types';
import { loadAppState, parseImportedState, saveAppState } from '../utils/storage';
import { createInitialState, formatLocalDateKey } from '../data/seed';
import { getThemeConfig } from '../data/themes';
import { MASCOT_QUOTES } from '../data/mascots';
import {
  rollBanner1,
  rollBanner2NetZzz,
  TICKET_CATALOG,
} from '../data/gacha';
import { soundEngine } from '../utils/audio';
import { wakeLockManager } from '../utils/wakeLock';
import { pad2 } from '../utils/time';

export interface FloatingDrop {
  id: string;
  text: string;
  isBonus?: boolean;
}

export interface ToastMessage {
  id: string;
  text: string;
  tone?: 'info' | 'success' | 'warning';
}

export interface RingingAlarm {
  alarm: AlarmItem;
  isSnoozed?: boolean;
}

interface AppContextValue {
  state: AppState;
  activeTab: TabId;
  setActiveTab: (tab: TabId) => void;
  nowMs: number;
  settingsOpen: boolean;
  setSettingsOpen: (open: boolean) => void;
  bedsideOpen: boolean;
  setBedsideOpen: (open: boolean) => void;

  // Floating drops & toasts
  floatingDrops: FloatingDrop[];
  toasts: ToastMessage[];
  pushToast: (text: string, tone?: ToastMessage['tone']) => void;

  // Gacha overlay
  activeWishReveal: WishReward[] | null;
  clearWishReveal: () => void;
  pullBanner1: (count: 1 | 5 | 10) => boolean;
  pullBanner2Net: (count: 1 | 5) => boolean;

  // Free Time Ticket actions
  activatePlayTicket: (kind: TicketKind) => void;
  endPlayTicketEarly: () => void;
  expirationAlertOpen: boolean;
  dismissExpirationAlert: () => void;
  triggerTestExpiration5s: () => void;

  // Exams
  addExam: (exam: Omit<ExamItem, 'id'>) => void;
  updateExam: (exam: ExamItem) => void;
  deleteExam: (id: string) => void;
  setPrimaryExam: (id: string) => void;

  // Study Reminders
  addReminder: (rem: Omit<StudyReminder, 'id' | 'completed' | 'rewarded'>) => void;
  updateReminder: (rem: StudyReminder) => void;
  deleteReminder: (id: string) => void;
  toggleReminder: (id: string) => void;

  // Pomodoro
  pomodoro: PomodoroState;
  setPomodoroPreset: (preset: '25/5' | '50/10') => void;
  togglePomodoro: () => void;
  resetPomodoro: () => void;

  // Deep Study
  deepStudy: DeepStudyState;
  deepStudyElapsedSeconds: number;
  deepStudyStreakSeconds: number;
  deepStudyIntervalSeconds: number;
  deepStudyBonusThresholdSeconds: number;
  setDeepStudyMode: (mode: DeepStudyMode) => void;
  toggleDeepStudy: () => void;
  resetDeepStudy: () => void;
  clearStrictAlert: () => void;

  // Sleep & Alarms
  addAlarm: (alarm: Omit<AlarmItem, 'id'>) => void;
  updateAlarm: (alarm: AlarmItem) => void;
  deleteAlarm: (id: string) => void;
  toggleAlarm: (id: string) => void;
  ringingAlarm: RingingAlarm | null;
  snoozeAlarm: () => void;
  stopRingingAlarm: () => void;
  triggerTestAlarm: () => void;

  // Habits
  addHabit: (title: string, icon: string) => void;
  updateHabit: (id: string, title: string, icon: string) => void;
  deleteHabit: (id: string) => void;
  toggleHabitToday: (id: string) => void;

  // Settings & Shop
  updateSettings: (patch: Partial<AppSettings>) => void;
  setMascotCustomImage: (mascotId: MascotId, url: string | undefined) => void;
  setMascotPreset: (mascotId: MascotId, index: number) => void;
  buyAndEquipTheme: (themeId: ThemeId) => boolean;
  buyQuote: (quoteId: string) => boolean;
  togglePinQuote: (mascotId: MascotId, quoteId: string) => void;
  importBackupJson: (raw: string) => void;
  resetAllData: () => void;

  // Test mode helpers
  addTestPrimogems: (amount: number) => void;
  addTestNetToken: (amount?: number) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const BASE_DOC_TITLE = 'FocusFlow — Học Tập & Cầu Nguyện';

function sendBrowserNotification(title: string, body: string) {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission === 'granted') {
    try {
      new Notification(title, { body, icon: './icon-192.png' });
    } catch {
      // iOS Safari may throw outside SW context; ignore safely
    }
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [bedsideOpen, setBedsideOpen] = useState(false);

  const [floatingDrops, setFloatingDrops] = useState<FloatingDrop[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [activeWishReveal, setActiveWishReveal] = useState<WishReward[] | null>(null);
  const [expirationAlertOpen, setExpirationAlertOpen] = useState(false);
  const [ringingAlarm, setRingingAlarm] = useState<RingingAlarm | null>(null);
  const [snoozeTarget, setSnoozeTarget] = useState<{ fireAtMs: number; alarm: AlarmItem } | null>(
    null
  );

  const [pomodoro, setPomodoro] = useState<PomodoroState>({
    preset: '25/5',
    phase: 'work',
    isRunning: false,
    remainingSeconds: 25 * 60,
    endTimestamp: null,
    completedSessionsToday: state.dailyStats.pomodoroSessions,
  });

  const [deepStudy, setDeepStudy] = useState<DeepStudyState>({
    isRunning: false,
    mode: 'paper',
    accumulatedSeconds: 0,
    segmentStartMs: null,
    dropsAwarded: 0,
    awayViolations: 0,
    streakSeconds: 0,
    lastStrictAlert: null,
  });

  const hiddenSinceRef = useRef<number | null>(null);
  const lastTriggeredAlarmKeyRef = useRef<string>('');
  const deepStudyLoggedSecondsRef = useRef<number>(0);

  const pushToast = useCallback((text: string, tone: ToastMessage['tone'] = 'info') => {
    const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3200);
  }, []);

  const spawnFloatingDrop = useCallback((text: string, isBonus = false) => {
    const id = `fd-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setFloatingDrops((prev) => [...prev.slice(-3), { id, text, isBonus }]);
    window.setTimeout(() => {
      setFloatingDrops((prev) => prev.filter((item) => item.id !== id));
    }, 2200);
  }, []);

  // Persist state safely
  useEffect(() => {
    saveAppState(state);
  }, [state]);

  // Sync audio mute setting
  useEffect(() => {
    soundEngine.setEnabled(state.settings.soundEnabled);
  }, [state.settings.soundEnabled]);

  // Inject full-app theme CSS variables
  useEffect(() => {
    const theme = getThemeConfig(state.settings.activeTheme);
    const root = document.documentElement;
    root.style.setProperty('--theme-accent', theme.accent);
    root.style.setProperty('--theme-accent-2', theme.accent2);
    root.style.setProperty('--theme-border', theme.border);
    root.style.setProperty('--theme-border-strong', theme.borderStrong);
    root.style.setProperty('--theme-glow', theme.glow);
    root.style.setProperty('--theme-aura-1', theme.aura1);
    root.style.setProperty('--theme-aura-2', theme.aura2);
  }, [state.settings.activeTheme]);

  // Unlock iOS Web Audio on first tap anywhere
  useEffect(() => {
    const unlockOnce = () => {
      soundEngine.unlock();
    };
    window.addEventListener('pointerdown', unlockOnce, { passive: true });
    return () => window.removeEventListener('pointerdown', unlockOnce);
  }, []);

  // Global 500ms tick for smooth countdowns and progress bars
  useEffect(() => {
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 500);
    return () => clearInterval(id);
  }, []);

  // Reset dailyStats automatically if date rolls past midnight
  useEffect(() => {
    const today = formatLocalDateKey(new Date(nowMs));
    if (state.dailyStats.dateKey !== today) {
      setState((prev) => ({
        ...prev,
        dailyStats: {
          dateKey: today,
          deepStudySeconds: 0,
          pomodoroSessions: 0,
          primogemsEarned: 0,
        },
      }));
    }
  }, [nowMs, state.dailyStats.dateKey]);

  // Wake Lock for Deep Study
  useEffect(() => {
    if (deepStudy.isRunning) {
      wakeLockManager.acquire('deep-study');
    } else {
      wakeLockManager.release('deep-study');
    }
    return () => {
      wakeLockManager.release('deep-study');
    };
  }, [deepStudy.isRunning]);

  // Wake Lock for Bedside Mode
  useEffect(() => {
    if (bedsideOpen) {
      wakeLockManager.acquire('bedside');
    } else {
      wakeLockManager.release('bedside');
    }
    return () => {
      wakeLockManager.release('bedside');
    };
  }, [bedsideOpen]);

  // Derived Deep Study timing constants
  const deepStudyIntervalSeconds = state.settings.testMode ? 5 : 300; // 5m -> 5s in Test Mode
  const deepStudyBonusThresholdSeconds = state.settings.testMode ? 15 : 5400; // 90m -> 15s in Test Mode

  const currentSegmentSeconds =
    deepStudy.isRunning && deepStudy.segmentStartMs !== null
      ? Math.max(0, (nowMs - deepStudy.segmentStartMs) / 1000)
      : 0;

  const deepStudyElapsedSeconds = Math.floor(deepStudy.accumulatedSeconds + currentSegmentSeconds);
  const deepStudyStreakSeconds = Math.floor(deepStudy.streakSeconds + currentSegmentSeconds);

  // Strict Mode visibilitychange watcher (1 grace per session, reset 90-min streak on 2nd away >15s)
  useEffect(() => {
    const awayThresholdMs = state.settings.testMode ? 5000 : 15000;

    const handleVisibility = () => {
      if (!deepStudy.isRunning || deepStudy.mode !== 'strict') {
        hiddenSinceRef.current = null;
        return;
      }

      if (document.hidden) {
        hiddenSinceRef.current = Date.now();
      } else if (hiddenSinceRef.current !== null) {
        const leftAt = hiddenSinceRef.current;
        const awayMs = Date.now() - leftAt;
        hiddenSinceRef.current = null;

        if (awayMs >= awayThresholdMs) {
          soundEngine.playWarning();
          setDeepStudy((prev) => {
            if (!prev.isRunning || prev.segmentStartMs === null) return prev;
            const validSegSec = Math.max(0, (leftAt - prev.segmentStartMs) / 1000);
            const nextViolations = prev.awayViolations + 1;
            const resetStreak = nextViolations >= 2;
            const alertMsg = resetStreak
              ? `Ellen Joe: Cậu rời app lần thứ ${nextViolations} rồi! Mốc bonus 90 phút đã bị reset về 0 (Nguyên Thạch đã nhận vẫn được giữ nguyên).`
              : 'Ellen Joe: Cậu vừa rời app quá 15 giây! Lần này tớ châm chước giữ chuỗi 90 phút (1/1), nhưng lần sau là reset mốc bonus đấy nhé!';

            return {
              ...prev,
              isRunning: false,
              accumulatedSeconds: prev.accumulatedSeconds + validSegSec,
              streakSeconds: resetStreak ? 0 : prev.streakSeconds + validSegSec,
              segmentStartMs: null,
              awayViolations: nextViolations,
              lastStrictAlert: alertMsg,
            };
          });
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [deepStudy.isRunning, deepStudy.mode, state.settings.testMode]);

  // Deep Study Primogem Drop Watcher (+3 ✨ per 5 min, +4 ✨ after 90 min continuous)
  useEffect(() => {
    if (!deepStudy.isRunning) return;

    // Sync logged daily deep study seconds incrementally
    if (deepStudyElapsedSeconds > deepStudyLoggedSecondsRef.current) {
      const delta = deepStudyElapsedSeconds - deepStudyLoggedSecondsRef.current;
      deepStudyLoggedSecondsRef.current = deepStudyElapsedSeconds;
      if (delta > 0 && delta < 36000) {
        setState((prev) => ({
          ...prev,
          dailyStats: {
            ...prev.dailyStats,
            deepStudySeconds: prev.dailyStats.deepStudySeconds + delta,
          },
        }));
      }
    }

    const expectedDrops = Math.floor(deepStudyElapsedSeconds / deepStudyIntervalSeconds);
    if (expectedDrops > deepStudy.dropsAwarded) {
      const missedCount = expectedDrops - deepStudy.dropsAwarded;
      let totalAwarded = 0;
      let hasBonus = false;
      for (let i = 1; i <= missedCount; i++) {
        const dropNumber = deepStudy.dropsAwarded + i;
        const dropElapsedSec = dropNumber * deepStudyIntervalSeconds;
        // Estimate streak at that drop point
        const approxStreakSec = Math.max(
          0,
          deepStudyStreakSeconds - (deepStudyElapsedSeconds - dropElapsedSec)
        );
        const isBonus = approxStreakSec >= deepStudyBonusThresholdSeconds;
        if (isBonus) hasBonus = true;
        totalAwarded += isBonus ? 4 : 3;
      }

      setDeepStudy((prev) => ({ ...prev, dropsAwarded: expectedDrops }));
      setState((prev) => ({
        ...prev,
        primogems: prev.primogems + totalAwarded,
        dailyStats: {
          ...prev.dailyStats,
          primogemsEarned: prev.dailyStats.primogemsEarned + totalAwarded,
        },
      }));
      soundEngine.playPrimogemDrop(hasBonus);
      spawnFloatingDrop(
        `+${totalAwarded} ✨${hasBonus ? ' (Bonus 90p!)' : ''}`,
        hasBonus
      );
    }
  }, [
    deepStudy.isRunning,
    deepStudy.dropsAwarded,
    deepStudyElapsedSeconds,
    deepStudyStreakSeconds,
    deepStudyIntervalSeconds,
    deepStudyBonusThresholdSeconds,
    spawnFloatingDrop,
  ]);

  // Pomodoro tick watcher
  useEffect(() => {
    if (!pomodoro.isRunning || pomodoro.endTimestamp === null) return;
    const rem = Math.ceil((pomodoro.endTimestamp - nowMs) / 1000);
    if (rem <= 0) {
      soundEngine.playGentleChime();
      const wasWork = pomodoro.phase === 'work';
      const reward = pomodoro.preset === '50/10' ? 30 : 15;
      const nextPhase = wasWork ? 'break' : 'work';
      const nextDuration = state.settings.testMode
        ? nextPhase === 'work'
          ? 10
          : 5
        : nextPhase === 'work'
          ? pomodoro.preset === '50/10'
            ? 50 * 60
            : 25 * 60
          : pomodoro.preset === '50/10'
            ? 10 * 60
            : 5 * 60;

      if (wasWork) {
        setState((prev) => ({
          ...prev,
          primogems: prev.primogems + reward,
          dailyStats: {
            ...prev.dailyStats,
            pomodoroSessions: prev.dailyStats.pomodoroSessions + 1,
            deepStudySeconds:
              prev.dailyStats.deepStudySeconds +
              (pomodoro.preset === '50/10' ? 50 * 60 : 25 * 60),
            primogemsEarned: prev.dailyStats.primogemsEarned + reward,
          },
        }));
        spawnFloatingDrop(`+${reward} ✨ Pomodoro!`);
        pushToast(`Hoàn thành Pomodoro ${pomodoro.preset}! Nhận +${reward} ✨`, 'success');
        sendBrowserNotification(
          '🎉 Hoàn thành phiên Pomodoro!',
          `Bạn nhận được +${reward} Nguyên Thạch. Nghỉ giải lao chút nhé!`
        );
      } else {
        pushToast('Hết giờ nghỉ giải lao! Sẵn sàng phiên học tiếp theo.', 'info');
      }

      setPomodoro((prev) => ({
        ...prev,
        phase: nextPhase,
        isRunning: false,
        remainingSeconds: nextDuration,
        endTimestamp: null,
        completedSessionsToday: prev.completedSessionsToday + (wasWork ? 1 : 0),
      }));
    } else if (rem !== pomodoro.remainingSeconds) {
      setPomodoro((prev) => ({ ...prev, remainingSeconds: rem }));
    }
  }, [
    nowMs,
    pomodoro.isRunning,
    pomodoro.endTimestamp,
    pomodoro.phase,
    pomodoro.preset,
    pomodoro.remainingSeconds,
    state.settings.testMode,
    pushToast,
    spawnFloatingDrop,
  ]);

  // Free Time Ticket Expiration Watcher
  useEffect(() => {
    if (!state.activeTicket) return;
    if (nowMs >= state.activeTicket.endTimestamp) {
      setState((prev) => ({ ...prev, activeTicket: null }));
      setExpirationAlertOpen(true);
      soundEngine.startExpirationLoop();
      sendBrowserNotification(
        '⏰ Hết giờ chơi rồi nha!',
        'Quay lại bàn học thôi! — FocusFlow'
      );
    }
  }, [nowMs, state.activeTicket]);

  // Flash document title while expiration modal is open
  useEffect(() => {
    if (!expirationAlertOpen) {
      document.title = BASE_DOC_TITLE;
      return;
    }
    let flip = false;
    const id = window.setInterval(() => {
      flip = !flip;
      document.title = flip
        ? '⏰ HẾT GIỜ CHƠI RỒI NHA!'
        : '📚 QUAY LẠI BÀN HỌC THÔI!';
    }, 800);
    return () => {
      clearInterval(id);
      document.title = BASE_DOC_TITLE;
    };
  }, [expirationAlertOpen]);

  // Alarm Watcher (scheduled alarms + snooze)
  useEffect(() => {
    const now = new Date(nowMs);

    // Check snooze first
    if (snoozeTarget && nowMs >= snoozeTarget.fireAtMs) {
      const alarm = snoozeTarget.alarm;
      setSnoozeTarget(null);
      setRingingAlarm({ alarm, isSnoozed: true });
      setBedsideOpen(true);
      soundEngine.startAlarmLoop(alarm.tone);
      sendBrowserNotification(`⏰ Báo thức (Báo lại): ${alarm.label}`, 'Dậy thôi nào!');
      return;
    }

    const hhmm = `${pad2(now.getHours())}:${pad2(now.getMinutes())}`;
    const todayKey = formatLocalDateKey(now);
    const weekday = now.getDay();

    for (const alarm of state.alarms) {
      if (!alarm.enabled) continue;
      if (alarm.time !== hhmm) continue;
      if (alarm.days.length > 0 && !alarm.days.includes(weekday)) continue;

      const triggerKey = `${alarm.id}-${todayKey}-${hhmm}`;
      if (lastTriggeredAlarmKeyRef.current === triggerKey) continue;
      lastTriggeredAlarmKeyRef.current = triggerKey;

      setRingingAlarm({ alarm });
      setBedsideOpen(true);
      soundEngine.startAlarmLoop(alarm.tone);
      sendBrowserNotification(`⏰ ${alarm.time} — ${alarm.label}`, 'Băng Thần gọi bạn thức dậy!');

      // Disable one-time alarm after ringing
      if (alarm.days.length === 0) {
        setState((prev) => ({
          ...prev,
          alarms: prev.alarms.map((a) => (a.id === alarm.id ? { ...a, enabled: false } : a)),
        }));
      }
      break;
    }
  }, [nowMs, state.alarms, snoozeTarget]);

  // --- ACTIONS ---
  const addExam = useCallback((exam: Omit<ExamItem, 'id'>) => {
    const id = `exam-${Date.now()}`;
    setState((prev) => ({
      ...prev,
      exams: [...prev.exams, { ...exam, id }],
    }));
    pushToast(`Đã thêm kỳ thi "${exam.name}"`, 'success');
  }, [pushToast]);

  const updateExam = useCallback((exam: ExamItem) => {
    setState((prev) => ({
      ...prev,
      exams: prev.exams.map((e) => (e.id === exam.id ? exam : e)),
    }));
    pushToast('Đã lưu thay đổi kỳ thi', 'success');
  }, [pushToast]);

  const deleteExam = useCallback((id: string) => {
    setState((prev) => {
      const remaining = prev.exams.filter((e) => e.id !== id);
      if (remaining.length === 0) return prev;
      return {
        ...prev,
        exams: remaining,
        primaryExamId: prev.primaryExamId === id ? remaining[0].id : prev.primaryExamId,
      };
    });
  }, []);

  const setPrimaryExam = useCallback((id: string) => {
    setState((prev) => ({ ...prev, primaryExamId: id }));
  }, []);

  const addReminder = useCallback(
    (rem: Omit<StudyReminder, 'id' | 'completed' | 'rewarded'>) => {
      const id = `rem-${Date.now()}`;
      setState((prev) => ({
        ...prev,
        reminders: [{ ...rem, id, completed: false, rewarded: false }, ...prev.reminders],
      }));
      pushToast('Đã thêm nhắc nhở học tập', 'success');
    },
    [pushToast]
  );

  const updateReminder = useCallback((rem: StudyReminder) => {
    setState((prev) => ({
      ...prev,
      reminders: prev.reminders.map((r) => (r.id === rem.id ? rem : r)),
    }));
  }, []);

  const deleteReminder = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      reminders: prev.reminders.filter((r) => r.id !== id),
    }));
  }, []);

  const toggleReminder = useCallback(
    (id: string) => {
      soundEngine.unlock();
      let awarded = false;
      setState((prev) => {
        const target = prev.reminders.find((r) => r.id === id);
        if (!target) return prev;
        const nextCompleted = !target.completed;
        const shouldReward = nextCompleted && !target.rewarded;
        if (shouldReward) awarded = true;

        return {
          ...prev,
          primogems: prev.primogems + (shouldReward ? 5 : 0),
          dailyStats: shouldReward
            ? {
                ...prev.dailyStats,
                primogemsEarned: prev.dailyStats.primogemsEarned + 5,
              }
            : prev.dailyStats,
          reminders: prev.reminders.map((r) =>
            r.id === id
              ? { ...r, completed: nextCompleted, rewarded: r.rewarded || shouldReward }
              : r
          ),
        };
      });
      if (awarded) {
        soundEngine.playTickReward();
        spawnFloatingDrop('+5 ✨ Nhắc nhở!');
      }
    },
    [spawnFloatingDrop]
  );

  // Pomodoro controls
  const setPomodoroPreset = useCallback(
    (preset: '25/5' | '50/10') => {
      const dur = state.settings.testMode ? 10 : preset === '50/10' ? 50 * 60 : 25 * 60;
      setPomodoro((prev) => ({
        ...prev,
        preset,
        phase: 'work',
        isRunning: false,
        remainingSeconds: dur,
        endTimestamp: null,
      }));
    },
    [state.settings.testMode]
  );

  const togglePomodoro = useCallback(() => {
    soundEngine.unlock();
    setPomodoro((prev) => {
      if (prev.isRunning) {
        const rem = prev.endTimestamp
          ? Math.max(1, Math.ceil((prev.endTimestamp - Date.now()) / 1000))
          : prev.remainingSeconds;
        return { ...prev, isRunning: false, remainingSeconds: rem, endTimestamp: null };
      }
      const dur =
        prev.remainingSeconds > 0
          ? prev.remainingSeconds
          : state.settings.testMode
            ? prev.phase === 'work'
              ? 10
              : 5
            : prev.phase === 'work'
              ? prev.preset === '50/10'
                ? 50 * 60
                : 25 * 60
              : prev.preset === '50/10'
                ? 10 * 60
                : 5 * 60;
      return {
        ...prev,
        isRunning: true,
        remainingSeconds: dur,
        endTimestamp: Date.now() + dur * 1000,
      };
    });
  }, [state.settings.testMode]);

  const resetPomodoro = useCallback(() => {
    const dur = state.settings.testMode
      ? 10
      : pomodoro.preset === '50/10'
        ? 50 * 60
        : 25 * 60;
    setPomodoro((prev) => ({
      ...prev,
      phase: 'work',
      isRunning: false,
      remainingSeconds: dur,
      endTimestamp: null,
    }));
  }, [pomodoro.preset, state.settings.testMode]);

  // Deep Study controls
  const setDeepStudyMode = useCallback((mode: DeepStudyMode) => {
    setDeepStudy((prev) => ({ ...prev, mode, lastStrictAlert: null }));
  }, []);

  const toggleDeepStudy = useCallback(() => {
    soundEngine.unlock();
    setDeepStudy((prev) => {
      if (prev.isRunning && prev.segmentStartMs !== null) {
        const seg = Math.max(0, (Date.now() - prev.segmentStartMs) / 1000);
        return {
          ...prev,
          isRunning: false,
          accumulatedSeconds: prev.accumulatedSeconds + seg,
          streakSeconds: prev.streakSeconds + seg,
          segmentStartMs: null,
        };
      }
      return {
        ...prev,
        isRunning: true,
        segmentStartMs: Date.now(),
        lastStrictAlert: null,
      };
    });
  }, []);

  const resetDeepStudy = useCallback(() => {
    deepStudyLoggedSecondsRef.current = 0;
    setDeepStudy((prev) => ({
      ...prev,
      isRunning: false,
      accumulatedSeconds: 0,
      segmentStartMs: null,
      dropsAwarded: 0,
      awayViolations: 0,
      streakSeconds: 0,
      lastStrictAlert: null,
    }));
  }, []);

  const clearStrictAlert = useCallback(() => {
    setDeepStudy((prev) => ({ ...prev, lastStrictAlert: null }));
  }, []);

  // Gacha pulls
  const pullBanner1 = useCallback(
    (count: 1 | 5 | 10): boolean => {
      soundEngine.unlock();
      const cost = count * 160;
      if (state.primogems < cost) {
        pushToast(`Cần ${cost} ✨ để quay x${count}!`, 'warning');
        return false;
      }

      const rewards: WishReward[] = [];
      let pity = state.pityCount;
      const ticketDelta: Partial<Record<TicketKind, number>> = {};
      let netTokensWon = 0;

      for (let i = 0; i < count; i++) {
        const res = rollBanner1(pity);
        pity = res.nextPity;
        rewards.push(res.reward);
        if (res.reward.ticketKind) {
          ticketDelta[res.reward.ticketKind] =
            (ticketDelta[res.reward.ticketKind] ?? 0) + 1;
        }
        if (res.reward.isNetWishToken) {
          netTokensWon += 1;
        }
      }

      setState((prev) => {
        const nextTickets = { ...prev.tickets };
        (Object.keys(ticketDelta) as TicketKind[]).forEach((k) => {
          nextTickets[k] = (nextTickets[k] ?? 0) + (ticketDelta[k] ?? 0);
        });
        return {
          ...prev,
          primogems: prev.primogems - cost,
          netWishTokens: prev.netWishTokens + netTokensWon,
          pityCount: pity,
          tickets: nextTickets,
          wishHistory: [...rewards.slice().reverse(), ...prev.wishHistory].slice(0, 120),
        };
      });

      setActiveWishReveal(rewards);
      return true;
    },
    [state.primogems, state.pityCount, pushToast]
  );

  const pullBanner2Net = useCallback(
    (count: 1 | 5): boolean => {
      soundEngine.unlock();
      if (state.netWishTokens < count) {
        pushToast('Bạn chưa đủ 🎟️ Vé Quay Chơi Net (rơi 5% ở Banner 1)!', 'warning');
        return false;
      }

      const rewards: WishReward[] = [];
      let net2hWon = 0;
      let zzzCount = 0;

      for (let i = 0; i < count; i++) {
        const reward = rollBanner2NetZzz();
        rewards.push(reward);
        if (reward.ticketKind === '120m-net') net2hWon++;
        if (reward.isZzzTroll) zzzCount++;
      }

      setState((prev) => ({
        ...prev,
        netWishTokens: prev.netWishTokens - count,
        zzzTrophyCount: prev.zzzTrophyCount + zzzCount,
        tickets: {
          ...prev.tickets,
          '120m-net': (prev.tickets['120m-net'] ?? 0) + net2hWon,
        },
        wishHistory: [...rewards.slice().reverse(), ...prev.wishHistory].slice(0, 120),
      }));

      setActiveWishReveal(rewards);
      return true;
    },
    [state.netWishTokens, pushToast]
  );

  const clearWishReveal = useCallback(() => {
    setActiveWishReveal(null);
  }, []);

  // Free Time Tickets (stackable!)
  const activatePlayTicket = useCallback(
    (kind: TicketKind) => {
      soundEngine.unlock();
      if ((state.tickets[kind] ?? 0) <= 0) return;
      const meta = TICKET_CATALOG[kind];
      const isTest = state.settings.testMode;
      // In Test Mode, 10m ticket -> 10 seconds so user can verify expiration quickly!
      const addMs = isTest ? Math.max(5, meta.minutes) * 1000 : meta.minutes * 60 * 1000;
      const now = Date.now();

      setState((prev) => {
        const count = prev.tickets[kind] ?? 0;
        if (count <= 0) return prev;
        const current = prev.activeTicket;
        const nextActive = current && current.endTimestamp > now
          ? {
              ...current,
              endTimestamp: current.endTimestamp + addMs,
              totalMinutes: current.totalMinutes + meta.minutes,
              labels: [...current.labels, meta.shortLabel],
              isTestSpeed: current.isTestSpeed || isTest,
            }
          : {
              startedAt: now,
              endTimestamp: now + addMs,
              totalMinutes: meta.minutes,
              labels: [meta.shortLabel],
              isTestSpeed: isTest,
            };

        return {
          ...prev,
          tickets: { ...prev.tickets, [kind]: count - 1 },
          activeTicket: nextActive,
        };
      });

      soundEngine.playTickReward();
      pushToast(
        state.activeTicket
          ? `Đã cộng dồn +${meta.shortLabel} vào đồng hồ chơi!`
          : `Đã kích hoạt ${meta.label}${isTest ? ' (Test: tính theo giây)' : ''}!`,
        'success'
      );
    },
    [state.tickets, state.activeTicket, state.settings.testMode, pushToast]
  );

  const endPlayTicketEarly = useCallback(() => {
    setState((prev) => ({ ...prev, activeTicket: null }));
    pushToast('Tuyệt vời! Quay lại bàn học sớm rồi~', 'success');
  }, [pushToast]);

  const dismissExpirationAlert = useCallback(() => {
    soundEngine.stopExpirationLoop();
    setExpirationAlertOpen(false);
  }, []);

  const triggerTestExpiration5s = useCallback(() => {
    soundEngine.unlock();
    const now = Date.now();
    setState((prev) => ({
      ...prev,
      activeTicket: {
        startedAt: now,
        endTimestamp: now + 5000,
        totalMinutes: 10,
        labels: ['Test 5s'],
        isTestSpeed: true,
      },
    }));
    setSettingsOpen(false);
    setActiveTab('wish');
    pushToast('Đếm ngược hết giờ chơi sau 5 giây...', 'info');
  }, [pushToast]);

  // Alarms
  const addAlarm = useCallback(
    (alarm: Omit<AlarmItem, 'id'>) => {
      const id = `alarm-${Date.now()}`;
      setState((prev) => ({
        ...prev,
        alarms: [...prev.alarms, { ...alarm, id }],
      }));
      pushToast(`Đã đặt báo thức ${alarm.time}`, 'success');
    },
    [pushToast]
  );

  const updateAlarm = useCallback((alarm: AlarmItem) => {
    setState((prev) => ({
      ...prev,
      alarms: prev.alarms.map((a) => (a.id === alarm.id ? alarm : a)),
    }));
  }, []);

  const deleteAlarm = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      alarms: prev.alarms.filter((a) => a.id !== id),
    }));
  }, []);

  const toggleAlarm = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      alarms: prev.alarms.map((a) => (a.id === id ? { ...a, enabled: !a.enabled } : a)),
    }));
  }, []);

  const snoozeAlarm = useCallback(() => {
    if (!ringingAlarm) return;
    soundEngine.stopAlarmLoop();
    const delayMs = state.settings.testMode ? 8000 : 5 * 60 * 1000;
    setSnoozeTarget({
      fireAtMs: Date.now() + delayMs,
      alarm: ringingAlarm.alarm,
    });
    setRingingAlarm(null);
    pushToast(
      state.settings.testMode
        ? 'Báo lại sau 8 giây (Chế độ Test)'
        : 'Đã hoãn báo thức +5 phút',
      'info'
    );
  }, [ringingAlarm, state.settings.testMode, pushToast]);

  const stopRingingAlarm = useCallback(() => {
    soundEngine.stopAlarmLoop();
    setRingingAlarm(null);
    setSnoozeTarget(null);
    pushToast('Đã tắt báo thức. Chào buổi sáng!', 'success');
  }, [pushToast]);

  const triggerTestAlarm = useCallback(() => {
    soundEngine.unlock();
    const sample = state.alarms[0] ?? {
      id: 'test-alarm',
      time: '06:00',
      label: 'Thử báo thức đầu giường',
      days: [],
      enabled: true,
      tone: 'cryo-chime' as const,
    };
    setSettingsOpen(false);
    setRingingAlarm({ alarm: sample });
    setBedsideOpen(true);
    soundEngine.startAlarmLoop(sample.tone);
  }, [state.alarms]);

  // Habits
  const addHabit = useCallback(
    (title: string, icon: string) => {
      const id = `hab-${Date.now()}`;
      setState((prev) => ({
        ...prev,
        habits: [
          ...prev.habits,
          { id, title, icon: icon || '✨', completedDates: [], rewardedDates: [] },
        ],
      }));
      pushToast(`Đã thêm thói quen "${title}"`, 'success');
    },
    [pushToast]
  );

  const updateHabit = useCallback((id: string, title: string, icon: string) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => (h.id === id ? { ...h, title, icon } : h)),
    }));
  }, []);

  const deleteHabit = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.filter((h) => h.id !== id),
    }));
  }, []);

  const toggleHabitToday = useCallback(
    (id: string) => {
      soundEngine.unlock();
      const today = formatLocalDateKey();
      let awarded = false;

      setState((prev) => {
        const habit = prev.habits.find((h) => h.id === id);
        if (!habit) return prev;
        const alreadyDone = habit.completedDates.includes(today);
        const alreadyRewarded = habit.rewardedDates.includes(today);
        const shouldReward = !alreadyDone && !alreadyRewarded;
        if (shouldReward) awarded = true;

        const nextCompletedDates = alreadyDone
          ? habit.completedDates.filter((d) => d !== today)
          : [...habit.completedDates, today];
        const nextRewardedDates = shouldReward
          ? [...habit.rewardedDates, today]
          : habit.rewardedDates;

        return {
          ...prev,
          primogems: prev.primogems + (shouldReward ? 10 : 0),
          dailyStats: shouldReward
            ? {
                ...prev.dailyStats,
                primogemsEarned: prev.dailyStats.primogemsEarned + 10,
              }
            : prev.dailyStats,
          habits: prev.habits.map((h) =>
            h.id === id
              ? {
                  ...h,
                  completedDates: nextCompletedDates,
                  rewardedDates: nextRewardedDates,
                }
              : h
          ),
        };
      });

      if (awarded) {
        soundEngine.playTickReward();
        spawnFloatingDrop('+10 ✨ Thói quen!');
      }
    },
    [spawnFloatingDrop]
  );

  // Settings & Shop
  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const setMascotCustomImage = useCallback((mascotId: MascotId, url: string | undefined) => {
    setState((prev) => {
      const next = { ...prev.settings.customMascotImages };
      if (!url) {
        delete next[mascotId];
      } else {
        next[mascotId] = url;
      }
      return { ...prev, settings: { ...prev.settings, customMascotImages: next } };
    });
  }, []);

  const setMascotPreset = useCallback((mascotId: MascotId, index: number) => {
    setState((prev) => {
      const nextCustom = { ...prev.settings.customMascotImages };
      delete nextCustom[mascotId];
      return {
        ...prev,
        settings: {
          ...prev.settings,
          customMascotImages: nextCustom,
          selectedPresetIndex: {
            ...prev.settings.selectedPresetIndex,
            [mascotId]: index,
          },
        },
      };
    });
  }, []);

  const buyAndEquipTheme = useCallback(
    (themeId: ThemeId): boolean => {
      soundEngine.unlock();
      const theme = getThemeConfig(themeId);
      const isOwned = state.settings.unlockedThemes.includes(themeId);
      if (isOwned) {
        updateSettings({ activeTheme: themeId });
        soundEngine.playTickReward();
        pushToast(`Đã trang bị giao diện ${theme.name}`, 'success');
        return true;
      }
      if (state.primogems < theme.price) {
        pushToast(`Cần ${theme.price} ✨ để mở khóa giao diện này!`, 'warning');
        return false;
      }
      setState((prev) => ({
        ...prev,
        primogems: prev.primogems - theme.price,
        settings: {
          ...prev.settings,
          activeTheme: themeId,
          unlockedThemes: [...prev.settings.unlockedThemes, themeId],
        },
      }));
      soundEngine.playGentleChime();
      pushToast(`Đã mở khóa & trang bị ${theme.name}!`, 'success');
      return true;
    },
    [state.primogems, state.settings.unlockedThemes, updateSettings, pushToast]
  );

  const buyQuote = useCallback(
    (quoteId: string): boolean => {
      soundEngine.unlock();
      const quote = MASCOT_QUOTES.find((q) => q.id === quoteId);
      if (!quote) return false;
      if (state.settings.unlockedQuotes.includes(quoteId)) return true;
      if (state.primogems < quote.price) {
        pushToast(`Cần ${quote.price} ✨ để mở khóa câu thoại này!`, 'warning');
        return false;
      }
      setState((prev) => ({
        ...prev,
        primogems: prev.primogems - quote.price,
        settings: {
          ...prev.settings,
          unlockedQuotes: [...prev.settings.unlockedQuotes, quoteId],
        },
      }));
      soundEngine.playTickReward();
      pushToast('Đã mở khóa câu thoại mới!', 'success');
      return true;
    },
    [state.primogems, state.settings.unlockedQuotes, pushToast]
  );

  const togglePinQuote = useCallback((mascotId: MascotId, quoteId: string) => {
    setState((prev) => {
      const nextPinned = { ...prev.settings.pinnedQuotes };
      if (nextPinned[mascotId] === quoteId) {
        delete nextPinned[mascotId];
      } else {
        nextPinned[mascotId] = quoteId;
      }
      return { ...prev, settings: { ...prev.settings, pinnedQuotes: nextPinned } };
    });
  }, []);

  const importBackupJson = useCallback(
    (raw: string) => {
      const restored = parseImportedState(raw);
      setState(restored);
      pushToast('Khôi phục dữ liệu JSON thành công!', 'success');
    },
    [pushToast]
  );

  const resetAllData = useCallback(() => {
    const fresh = createInitialState();
    setState(fresh);
    resetDeepStudy();
    pushToast('Đã đặt lại dữ liệu mẫu ban đầu', 'info');
  }, [pushToast, resetDeepStudy]);

  const addTestPrimogems = useCallback(
    (amount: number) => {
      soundEngine.unlock();
      soundEngine.playPrimogemDrop(amount >= 1000);
      setState((prev) => ({ ...prev, primogems: prev.primogems + amount }));
      spawnFloatingDrop(`+${amount} ✨ (Test)`);
    },
    [spawnFloatingDrop]
  );

  const addTestNetToken = useCallback(
    (amount = 1) => {
      soundEngine.unlock();
      soundEngine.playTickReward();
      setState((prev) => ({ ...prev, netWishTokens: prev.netWishTokens + amount }));
      pushToast(`Đã cộng +${amount} 🎟️ Vé Quay Chơi Net (Test)`, 'success');
    },
    [pushToast]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      activeTab,
      setActiveTab,
      nowMs,
      settingsOpen,
      setSettingsOpen,
      bedsideOpen,
      setBedsideOpen,
      floatingDrops,
      toasts,
      pushToast,
      activeWishReveal,
      clearWishReveal,
      pullBanner1,
      pullBanner2Net,
      activatePlayTicket,
      endPlayTicketEarly,
      expirationAlertOpen,
      dismissExpirationAlert,
      triggerTestExpiration5s,
      addExam,
      updateExam,
      deleteExam,
      setPrimaryExam,
      addReminder,
      updateReminder,
      deleteReminder,
      toggleReminder,
      pomodoro,
      setPomodoroPreset,
      togglePomodoro,
      resetPomodoro,
      deepStudy,
      deepStudyElapsedSeconds,
      deepStudyStreakSeconds,
      deepStudyIntervalSeconds,
      deepStudyBonusThresholdSeconds,
      setDeepStudyMode,
      toggleDeepStudy,
      resetDeepStudy,
      clearStrictAlert,
      addAlarm,
      updateAlarm,
      deleteAlarm,
      toggleAlarm,
      ringingAlarm,
      snoozeAlarm,
      stopRingingAlarm,
      triggerTestAlarm,
      addHabit,
      updateHabit,
      deleteHabit,
      toggleHabitToday,
      updateSettings,
      setMascotCustomImage,
      setMascotPreset,
      buyAndEquipTheme,
      buyQuote,
      togglePinQuote,
      importBackupJson,
      resetAllData,
      addTestPrimogems,
      addTestNetToken,
    }),
    [
      state,
      activeTab,
      nowMs,
      settingsOpen,
      bedsideOpen,
      floatingDrops,
      toasts,
      pushToast,
      activeWishReveal,
      clearWishReveal,
      pullBanner1,
      pullBanner2Net,
      activatePlayTicket,
      endPlayTicketEarly,
      expirationAlertOpen,
      dismissExpirationAlert,
      triggerTestExpiration5s,
      addExam,
      updateExam,
      deleteExam,
      setPrimaryExam,
      addReminder,
      updateReminder,
      deleteReminder,
      toggleReminder,
      pomodoro,
      setPomodoroPreset,
      togglePomodoro,
      resetPomodoro,
      deepStudy,
      deepStudyElapsedSeconds,
      deepStudyStreakSeconds,
      deepStudyIntervalSeconds,
      deepStudyBonusThresholdSeconds,
      setDeepStudyMode,
      toggleDeepStudy,
      resetDeepStudy,
      clearStrictAlert,
      addAlarm,
      updateAlarm,
      deleteAlarm,
      toggleAlarm,
      ringingAlarm,
      snoozeAlarm,
      stopRingingAlarm,
      triggerTestAlarm,
      addHabit,
      updateHabit,
      deleteHabit,
      toggleHabitToday,
      updateSettings,
      setMascotCustomImage,
      setMascotPreset,
      buyAndEquipTheme,
      buyQuote,
      togglePinQuote,
      importBackupJson,
      resetAllData,
      addTestPrimogems,
      addTestNetToken,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
