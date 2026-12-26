import type { AlarmItem, HabitItem } from '../types';
import { formatLocalDateKey } from '../data/seed';

export function pad2(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(2, '0');
}

export function formatMMSS(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${pad2(m)}:${pad2(s)}`;
}

export function formatHHMMSS(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(clamped / 3600);
  const m = Math.floor((clamped % 3600) / 60);
  const s = clamped % 60;
  if (h > 0) {
    return `${pad2(h)}:${pad2(m)}:${pad2(s)}`;
  }
  return `${pad2(m)}:${pad2(s)}`;
}

export function formatStudyDurationVi(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h > 0) return `${h}g ${m}p`;
  if (mins > 0) return `${mins} phút`;
  return `${Math.floor(totalSeconds)} giây`;
}

export function getCountdownParts(targetDate: Date, nowMs: number) {
  const diffMs = Math.max(0, targetDate.getTime() - nowMs);
  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { diffMs, days, hours, minutes, seconds, isPast: targetDate.getTime() <= nowMs };
}

export function formatDateTimeVi(dateTimeISO: string): string {
  const [datePart, timePart = ''] = dateTimeISO.split('T');
  const [y, m, d] = datePart.split('-');
  return `${d}/${m}/${y}${timePart ? ` · ${timePart}` : ''}`;
}

export interface SleepCycleOption {
  cycles: number;
  hoursLabel: string;
  timeHHMM: string;
  tag: string;
  recommended?: boolean;
}

const SLEEP_ONSET_MINUTES = 15;

function addMinutesToHHMM(hhmm: string, deltaMinutes: number): string {
  const [h, m] = hhmm.split(':').map(Number);
  const total = (((h || 0) * 60 + (m || 0) + deltaMinutes) % 1440 + 1440) % 1440;
  return `${pad2(Math.floor(total / 60))}:${pad2(total % 60)}`;
}

/**
 * Given desired wake-up HH:mm, suggest optimal bedtimes including +15 min fall-asleep buffer.
 */
export function computeBedtimesFromWake(wakeHHMM: string): SleepCycleOption[] {
  return [
    {
      cycles: 6,
      hoursLabel: '9 giờ ngủ',
      timeHHMM: addMinutesToHHMM(wakeHHMM, -(6 * 90 + SLEEP_ONSET_MINUTES)),
      tag: 'Phục hồi tối đa',
    },
    {
      cycles: 5,
      hoursLabel: '7.5 giờ ngủ',
      timeHHMM: addMinutesToHHMM(wakeHHMM, -(5 * 90 + SLEEP_ONSET_MINUTES)),
      tag: 'Khuyên dùng',
      recommended: true,
    },
    {
      cycles: 4,
      hoursLabel: '6 giờ ngủ',
      timeHHMM: addMinutesToHHMM(wakeHHMM, -(4 * 90 + SLEEP_ONSET_MINUTES)),
      tag: 'Tối thiểu ôn thi',
    },
  ];
}

/**
 * Given "Sleep now", suggest optimal wake-up times including +15 min fall-asleep buffer.
 */
export function computeWakeTimesFromNow(now: Date): SleepCycleOption[] {
  const nowHHMM = `${pad2(now.getHours())}:${pad2(now.getMinutes())}`;
  return [
    {
      cycles: 4,
      hoursLabel: '6 giờ ngủ',
      timeHHMM: addMinutesToHHMM(nowHHMM, 4 * 90 + SLEEP_ONSET_MINUTES),
      tag: '4 chu kỳ (nhanh)',
    },
    {
      cycles: 5,
      hoursLabel: '7.5 giờ ngủ',
      timeHHMM: addMinutesToHHMM(nowHHMM, 5 * 90 + SLEEP_ONSET_MINUTES),
      tag: '5 chu kỳ · Khuyên dùng',
      recommended: true,
    },
    {
      cycles: 6,
      hoursLabel: '9 giờ ngủ',
      timeHHMM: addMinutesToHHMM(nowHHMM, 6 * 90 + SLEEP_ONSET_MINUTES),
      tag: '6 chu kỳ · Sâu nhất',
    },
  ];
}

export function getNextAlarmOccurrence(alarms: AlarmItem[], now: Date): {
  alarm: AlarmItem;
  fireDate: Date;
} | null {
  const enabled = alarms.filter((a) => a.enabled);
  if (enabled.length === 0) return null;

  let best: { alarm: AlarmItem; fireDate: Date } | null = null;

  for (const alarm of enabled) {
    const [hh, mm] = alarm.time.split(':').map(Number);
    for (let offset = 0; offset <= 7; offset++) {
      const candidate = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() + offset,
        hh || 0,
        mm || 0,
        0
      );
      if (candidate.getTime() <= now.getTime()) continue;
      if (alarm.days.length === 0 || alarm.days.includes(candidate.getDay())) {
        if (!best || candidate.getTime() < best.fireDate.getTime()) {
          best = { alarm, fireDate: candidate };
        }
        break;
      }
    }
  }
  return best;
}

export const DAY_LABELS_VI: { day: number; label: string }[] = [
  { day: 1, label: 'T2' },
  { day: 2, label: 'T3' },
  { day: 3, label: 'T4' },
  { day: 4, label: 'T5' },
  { day: 5, label: 'T6' },
  { day: 6, label: 'T7' },
  { day: 0, label: 'CN' },
];

export function formatAlarmDaysVi(days: number[]): string {
  if (days.length === 0) return 'Một lần';
  if (days.length === 7) return 'Mỗi ngày';
  if (
    days.length === 5 &&
    [1, 2, 3, 4, 5].every((d) => days.includes(d))
  ) {
    return 'T2 – T6';
  }
  return DAY_LABELS_VI.filter((item) => days.includes(item.day))
    .map((item) => item.label)
    .join(', ');
}

export function getLast7Days(): { key: string; shortLabel: string; isToday: boolean }[] {
  const weekdayMap = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  const result: { key: string; shortLabel: string; isToday: boolean }[] = [];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    result.push({
      key: formatLocalDateKey(d),
      shortLabel: weekdayMap[d.getDay()],
      isToday: i === 0,
    });
  }
  return result;
}

export function calculateHabitStreak(habit: HabitItem): number {
  const set = new Set(habit.completedDates);
  const now = new Date();
  let streak = 0;
  // If today is completed, start from today; otherwise check from yesterday
  const startOffset = set.has(formatLocalDateKey(now)) ? 0 : 1;
  for (let i = startOffset; i < 365; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    if (set.has(formatLocalDateKey(d))) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}
