import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlarmClock, BellRing, Moon, Sun, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MASCOTS } from '../data/mascots';
import { getNextAlarmOccurrence, pad2 } from '../utils/time';
import { wakeLockManager } from '../utils/wakeLock';

const AUTO_DIM_MS = 15000;
const HOLD_TO_STOP_MS = 1500;

export const BedsideMode: React.FC = () => {
  const {
    state,
    nowMs,
    bedsideOpen,
    setBedsideOpen,
    ringingAlarm,
    snoozeAlarm,
    stopRingingAlarm,
  } = useApp();

  const [dimmed, setDimmed] = useState(false);
  const [holdProgress, setHoldProgress] = useState(0);
  const dimTimerRef = useRef<number | null>(null);
  const holdStartRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  const resetDimTimer = useCallback(() => {
    setDimmed(false);
    if (dimTimerRef.current !== null) clearTimeout(dimTimerRef.current);
    if (!ringingAlarm) {
      dimTimerRef.current = window.setTimeout(() => {
        setDimmed(true);
      }, AUTO_DIM_MS);
    }
  }, [ringingAlarm]);

  useEffect(() => {
    if (!bedsideOpen) {
      if (dimTimerRef.current !== null) clearTimeout(dimTimerRef.current);
      return;
    }
    const startTimer = window.setTimeout(resetDimTimer, 0);
    return () => {
      clearTimeout(startTimer);
      if (dimTimerRef.current !== null) clearTimeout(dimTimerRef.current);
    };
  }, [bedsideOpen, resetDimTimer]);

  // Clean up hold animation on unmount
  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const nextAlarm = useMemo(
    () => getNextAlarmOccurrence(state.alarms, now),
    [state.alarms, now]
  );

  if (!bedsideOpen) return null;

  const tsaritsa = MASCOTS.tsaritsa;
  const custom = state.settings.customMascotImages.tsaritsa;
  const preset =
    tsaritsa.presets[state.settings.selectedPresetIndex.tsaritsa ?? 0] ??
    tsaritsa.presets[0];
  const imgSrc = custom || preset.src;

  const startHold = () => {
    holdStartRef.current = performance.now();
    const tick = (t: number) => {
      if (holdStartRef.current === null) return;
      const elapsed = t - holdStartRef.current;
      const pct = Math.min(100, (elapsed / HOLD_TO_STOP_MS) * 100);
      setHoldProgress(pct);
      if (elapsed >= HOLD_TO_STOP_MS) {
        holdStartRef.current = null;
        setHoldProgress(0);
        stopRingingAlarm();
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const cancelHold = () => {
    holdStartRef.current = null;
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    setHoldProgress(0);
  };

  const dateLabel = now.toLocaleDateString('vi-VN', {
    weekday: 'long',
    day: '2-digit',
    month: '2-digit',
  });

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Chế độ Báo thức đầu giường"
      onClick={resetDimTimer}
      className="fixed inset-0 z-[75] flex flex-col items-center justify-between bg-black px-6 py-8 text-center select-none transition-all duration-700"
    >
      {/* Top Bar */}
      <div
        className={`pt-safe flex w-full max-w-[400px] items-center justify-between transition-opacity duration-700 ${
          dimmed && !ringingAlarm ? 'opacity-15' : 'opacity-90'
        }`}
      >
        <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-950/40 px-3 py-1 text-[11px] font-semibold text-cyan-300">
          {wakeLockManager.isSupported() ? (
            <>
              <Sun className="h-3.5 w-3.5" />
              <span>Wake Lock đang bật</span>
            </>
          ) : (
            <>
              <Moon className="h-3.5 w-3.5" />
              <span>Chế độ OLED Ban đêm</span>
            </>
          )}
        </span>

        {!ringingAlarm && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setBedsideOpen(false);
            }}
            className="flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-bold text-slate-200"
          >
            <X className="h-3.5 w-3.5" />
            <span>Thoát</span>
          </button>
        )}
      </div>

      {/* Center OLED Clock + Băng Thần Mascot */}
      <div
        className={`flex flex-col items-center transition-opacity duration-700 ${
          dimmed && !ringingAlarm ? 'opacity-28' : 'opacity-100'
        }`}
      >
        <div
          className={`mb-5 h-32 w-32 overflow-hidden rounded-full border-2 bg-slate-950 transition-all ${
            ringingAlarm
              ? 'border-cyan-300 shadow-[0_0_50px_rgba(103,232,249,0.75)] animate-bounce'
              : 'border-cyan-500/35 shadow-[0_0_24px_rgba(56,189,248,0.2)]'
          }`}
        >
          <img
            src={imgSrc}
            alt="Băng Thần"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
            style={{ objectPosition: custom ? 'center' : preset.objectPosition ?? 'center 15%' }}
          />
        </div>

        <p className="mb-1 text-xs font-medium capitalize tracking-wider text-cyan-300/80">
          {dateLabel}
        </p>

        <div className="flex items-baseline justify-center">
          <span className="tabular-nums text-[76px] font-black leading-none tracking-tight text-cyan-50">
            {pad2(now.getHours())}:{pad2(now.getMinutes())}
          </span>
          <span className="ml-1.5 tabular-nums text-2xl font-bold text-cyan-400/70">
            {pad2(now.getSeconds())}
          </span>
        </div>

        {ringingAlarm ? (
          <div className="mt-4 flex flex-col items-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-300/60 bg-cyan-400/20 px-3.5 py-1 text-xs font-extrabold text-cyan-100 animate-pulse">
              <BellRing className="h-3.5 w-3.5" />
              <span>{ringingAlarm.alarm.label}</span>
            </span>
          </div>
        ) : (
          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs text-slate-300">
            <AlarmClock className="h-3.5 w-3.5 text-cyan-300" />
            <span>
              {nextAlarm
                ? `Báo thức kế tiếp: ${nextAlarm.alarm.time} (${nextAlarm.alarm.label})`
                : 'Chưa có báo thức nào đang bật'}
            </span>
          </div>
        )}
      </div>

      {/* Bottom Controls: Snooze & Hold 1.5s to Stop when ringing, or dim hint */}
      <div className="pb-safe w-full max-w-[360px]">
        {ringingAlarm ? (
          <div className="space-y-3">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                snoozeAlarm();
              }}
              className="w-full rounded-2xl border border-cyan-400/45 bg-cyan-500/15 py-3.5 text-sm font-extrabold text-cyan-100 transition active:scale-95"
            >
              Báo lại (+5 phút)
            </button>

            {/* Hold 1.5s to Stop Alarm */}
            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                startHold();
              }}
              onPointerUp={cancelHold}
              onPointerLeave={cancelHold}
              onPointerCancel={cancelHold}
              className="relative w-full overflow-hidden rounded-2xl border-2 border-rose-400/75 bg-rose-500/20 py-4 text-sm font-black text-white shadow-[0_0_24px_rgba(251,113,133,0.35)]"
            >
              <span
                className="pointer-events-none absolute inset-y-0 left-0 bg-gradient-to-r from-rose-500 to-amber-400 transition-none"
                style={{ width: `${holdProgress}%` }}
              />
              <span className="relative z-10">
                {holdProgress > 0
                  ? `Đang giữ để tắt... ${Math.round(holdProgress)}%`
                  : 'Giữ 1.5 giây để Tắt báo thức'}
              </span>
            </button>
          </div>
        ) : (
          <p
            className={`text-[11px] text-slate-500 transition-opacity duration-700 ${
              dimmed ? 'opacity-25' : 'opacity-80'
            }`}
          >
            {dimmed
              ? 'Chạm màn hình để sáng lại'
              : 'Màn hình sẽ tự giảm sáng dịu mắt sau 15 giây · Nên cắm sạc qua đêm'}
          </p>
        )}
      </div>
    </div>
  );
};
