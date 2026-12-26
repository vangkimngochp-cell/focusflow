import type { AppState } from '../types';
import { DEFAULT_UNLOCKED_QUOTE_IDS } from './mascots';

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function formatLocalDateKey(date: Date = new Date()): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function daysAgoKey(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return formatLocalDateKey(d);
}

function upcomingDateTime(daysFromNow: number, hour: number, minute: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return `${formatLocalDateKey(d)}T${pad2(hour)}:${pad2(minute)}`;
}

export function createInitialState(): AppState {
  const today = formatLocalDateKey();

  return {
    version: 1,
    primogems: 160,
    netWishTokens: 0,
    pityCount: 0,
    zzzTrophyCount: 0,
    exams: [
      {
        id: 'exam-thpt-2027',
        name: 'Kỳ thi THPT Quốc gia',
        dateISO: '2027-06-26T07:30',
        startDateISO: '2026-09-05',
        note: 'Mục tiêu 27+ khối A01 — Chiến tới cùng!',
      },
      {
        id: 'exam-hoc-ky-1',
        name: 'Thi Cuối Học Kỳ I',
        dateISO: '2027-01-12T07:30',
        startDateISO: '2026-11-01',
        note: 'Ôn chắc Toán, Lý, Anh',
      },
    ],
    primaryExamId: 'exam-thpt-2027',
    reminders: [
      {
        id: 'rem-1',
        title: 'Giải 2 đề Hàm số & Tích phân vận dụng cao',
        subject: 'Toán',
        dateTimeISO: upcomingDateTime(0, 19, 30),
        completed: false,
        rewarded: false,
      },
      {
        id: 'rem-2',
        title: 'Ôn công thức Dao động điều hòa & Sóng cơ',
        subject: 'Lý',
        dateTimeISO: upcomingDateTime(0, 21, 0),
        completed: false,
        rewarded: false,
      },
      {
        id: 'rem-3',
        title: 'Luyện 30 câu Đọc hiểu & Collocations',
        subject: 'Anh',
        dateTimeISO: upcomingDateTime(1, 15, 0),
        completed: true,
        rewarded: true,
      },
      {
        id: 'rem-4',
        title: 'Tổng ôn Este — Lipit & bài tập đốt cháy',
        subject: 'Hóa',
        dateTimeISO: upcomingDateTime(1, 20, 0),
        completed: false,
        rewarded: false,
      },
    ],
    tickets: {
      '10m': 1,
      '15m': 1,
      '20m': 0,
      '25m': 0,
      '30m': 0,
      '55m': 0,
      '120m-net': 0,
    },
    activeTicket: null,
    wishHistory: [],
    alarms: [
      {
        id: 'alarm-1',
        time: '06:00',
        label: 'Dậy đi học sớm',
        days: [1, 2, 3, 4, 5, 6],
        enabled: true,
        tone: 'cryo-chime',
      },
      {
        id: 'alarm-2',
        time: '07:30',
        label: 'Chủ nhật luyện đề sáng',
        days: [0],
        enabled: false,
        tone: 'hydro-harp',
      },
    ],
    habits: [
      {
        id: 'hab-water',
        title: 'Uống đủ 2L nước',
        icon: '💧',
        completedDates: [daysAgoKey(3), daysAgoKey(2), daysAgoKey(1)],
        rewardedDates: [daysAgoKey(3), daysAgoKey(2), daysAgoKey(1)],
      },
      {
        id: 'hab-sleep',
        title: 'Ngủ trước 23:00',
        icon: '🌙',
        completedDates: [daysAgoKey(2), daysAgoKey(1)],
        rewardedDates: [daysAgoKey(2), daysAgoKey(1)],
      },
      {
        id: 'hab-read',
        title: 'Đọc sách 20 phút',
        icon: '📚',
        completedDates: [daysAgoKey(4), daysAgoKey(2), daysAgoKey(1), today],
        rewardedDates: [daysAgoKey(4), daysAgoKey(2), daysAgoKey(1), today],
      },
      {
        id: 'hab-move',
        title: 'Vận động 30 phút',
        icon: '🏃',
        completedDates: [daysAgoKey(1)],
        rewardedDates: [daysAgoKey(1)],
      },
    ],
    dailyStats: {
      dateKey: today,
      deepStudySeconds: 1800, // 30 phút mẫu ban đầu
      pomodoroSessions: 1,
      primogemsEarned: 25,
    },
    settings: {
      particlesEnabled: true,
      soundEnabled: true,
      testMode: false,
      activeTheme: 'default-cryo',
      unlockedThemes: ['default-cryo'],
      unlockedQuotes: [...DEFAULT_UNLOCKED_QUOTE_IDS],
      pinnedQuotes: {},
      customMascotImages: {},
      selectedPresetIndex: {
        furina: 0,
        ellen: 0,
        tsaritsa: 0,
        einstein: 0,
      },
      sleepWakeTime: '06:00',
      sleepCalcMode: 'wake',
      targetBedtime: '22:15',
      expirationMascot: 'einstein',
    },
  };
}
