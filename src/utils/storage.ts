import type { AppState } from '../types';
import { createInitialState, formatLocalDateKey } from '../data/seed';
import { DEFAULT_UNLOCKED_QUOTE_IDS } from '../data/mascots';

const STORAGE_KEY = 'focusflow_state_v1';

export function loadAppState(): AppState {
  const fallback = createInitialState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<AppState>;

    const today = formatLocalDateKey();
    const dailyStats =
      parsed.dailyStats && parsed.dailyStats.dateKey === today
        ? parsed.dailyStats
        : {
            dateKey: today,
            deepStudySeconds: 0,
            pomodoroSessions: 0,
            primogemsEarned: 0,
          };

    const mergedQuotes = Array.from(
      new Set([...DEFAULT_UNLOCKED_QUOTE_IDS, ...(parsed.settings?.unlockedQuotes ?? [])])
    );

    return {
      ...fallback,
      ...parsed,
      tickets: {
        ...fallback.tickets,
        ...(parsed.tickets ?? {}),
      },
      dailyStats,
      settings: {
        ...fallback.settings,
        ...(parsed.settings ?? {}),
        unlockedQuotes: mergedQuotes,
        selectedPresetIndex: {
          ...fallback.settings.selectedPresetIndex,
          ...(parsed.settings?.selectedPresetIndex ?? {}),
        },
      },
    };
  } catch {
    return fallback;
  }
}

export function saveAppState(state: AppState): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function exportStateJson(state: AppState): string {
  return JSON.stringify(state, null, 2);
}

export function parseImportedState(rawJson: string): AppState {
  const parsed = JSON.parse(rawJson) as Partial<AppState>;
  if (
    typeof parsed !== 'object' ||
    parsed === null ||
    typeof parsed.primogems !== 'number' ||
    !Array.isArray(parsed.exams) ||
    !Array.isArray(parsed.habits)
  ) {
    throw new Error('File sao lưu không đúng định dạng FocusFlow.');
  }
  const fallback = createInitialState();
  const mergedQuotes = Array.from(
    new Set([...DEFAULT_UNLOCKED_QUOTE_IDS, ...(parsed.settings?.unlockedQuotes ?? [])])
  );
  return {
    ...fallback,
    ...parsed,
    tickets: { ...fallback.tickets, ...(parsed.tickets ?? {}) },
    settings: {
      ...fallback.settings,
      ...(parsed.settings ?? {}),
      unlockedQuotes: mergedQuotes,
      selectedPresetIndex: {
        ...fallback.settings.selectedPresetIndex,
        ...(parsed.settings?.selectedPresetIndex ?? {}),
      },
    },
  };
}

/**
 * Compress an image uploaded from iPhone gallery to fit smoothly in localStorage.
 */
export function compressImageFile(file: File, maxDim = 360): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không thể đọc tệp ảnh.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Ảnh không hợp lệ.'));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        // Preserve transparency if PNG/WebP, else compact JPEG
        const isTransparentType = file.type === 'image/png' || file.type === 'image/webp';
        const out = isTransparentType
          ? canvas.toDataURL('image/webp', 0.86)
          : canvas.toDataURL('image/jpeg', 0.85);
        resolve(out);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
