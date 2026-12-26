import React, { useMemo, useState } from 'react';
import {
  AlarmClock,
  BedDouble,
  CalendarPlus,
  MoonStar,
  Play,
  Plus,
  Sparkles,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import type { AlarmItem, AlarmToneId } from '../../types';
import { useApp } from '../../context/AppContext';
import { MascotCard } from '../MascotCard';
import {
  computeBedtimesFromWake,
  computeWakeTimesFromNow,
  DAY_LABELS_VI,
  formatAlarmDaysVi,
  getCountdownParts,
} from '../../utils/time';
import { getNextOccurrenceOfTime, openGoogleCalendar } from '../../utils/calendar';
import { ALARM_TONE_LABELS, soundEngine } from '../../utils/audio';

const TONE_KEYS: AlarmToneId[] = [
  'cryo-chime',
  'hydro-harp',
  'ellen-pulse',
  'digital-beep',
];

export const SleepTab: React.FC = () => {
  const {
    state,
    nowMs,
    updateSettings,
    addAlarm,
    deleteAlarm,
    toggleAlarm,
    setBedsideOpen,
    pushToast,
  } = useApp();

  const [alarmModalOpen, setAlarmModalOpen] = useState(false);
  const [alarmTime, setAlarmTime] = useState('06:00');
  const [alarmLabel, setAlarmLabel] = useState('Dậy học bài sáng');
  const [alarmDays, setAlarmDays] = useState<number[]>([1, 2, 3, 4, 5, 6]);
  const [alarmTone, setAlarmTone] = useState<AlarmToneId>('cryo-chime');

  const sleepOptions = useMemo(() => {
    if (state.settings.sleepCalcMode === 'wake') {
      return computeBedtimesFromWake(state.settings.sleepWakeTime);
    }
    return computeWakeTimesFromNow(new Date(nowMs));
  }, [state.settings.sleepCalcMode, state.settings.sleepWakeTime, nowMs]);

  const bedtimeCountdown = useMemo(() => {
    const nextBed = getNextOccurrenceOfTime(state.settings.targetBedtime);
    return getCountdownParts(nextBed, nowMs);
  }, [state.settings.targetBedtime, nowMs]);

  const handleSelectOption = (timeHHMM: string, hoursLabel: string) => {
    if (state.settings.sleepCalcMode === 'wake') {
      updateSettings({ targetBedtime: timeHHMM });
      pushToast(`Đã chọn giờ đi ngủ mục tiêu: ${timeHHMM} (${hoursLabel})`, 'success');
    } else {
      setAlarmTime(timeHHMM);
      setAlarmLabel(`Thức dậy sau ${hoursLabel}`);
      setAlarmDays([]);
      setAlarmModalOpen(true);
    }
  };

  const toggleDay = (day: number) => {
    setAlarmDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const handleAddAlarm = (e: React.FormEvent) => {
    e.preventDefault();
    addAlarm({
      time: alarmTime,
      label: alarmLabel.trim() || 'Báo thức',
      days: alarmDays,
      enabled: true,
      tone: alarmTone,
    });
    setAlarmModalOpen(false);
  };

  return (
    <div className="space-y-3.5 pb-4">
      {/* Băng Thần / Tsaritsa Mascot */}
      <MascotCard mascotId="tsaritsa" />

      {/* Bedside Mode Hero Launch Card */}
      <section className="glass-card-strong relative overflow-hidden rounded-3xl border-cyan-400/40 p-4">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-cyan-400/20 blur-3xl"
        />
        <div className="relative flex items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full border border-cyan-400/35 bg-cyan-400/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan-200">
              OLED Night Clock · Wake Lock
            </span>
            <h2 className="mt-1 text-base font-extrabold text-white">
              Chế độ Báo thức đầu giường
            </h2>
            <p className="mt-0.5 text-[11.5px] leading-relaxed text-slate-300">
              Giữ sáng dịu mắt khi cắm sạc qua đêm, tự giảm sáng sau 15 giây & giữ nút 1.5s để tắt báo thức.
            </p>
          </div>
          <button
            type="button"
            id="btn-launch-bedside"
            onClick={() => {
              soundEngine.unlock();
              setBedsideOpen(true);
            }}
            className="flex shrink-0 flex-col items-center justify-center gap-1 rounded-2xl border border-cyan-300/50 bg-gradient-to-br from-cyan-400/25 to-indigo-500/30 px-3.5 py-3 text-cyan-100 shadow-lg transition active:scale-95"
          >
            <BedDouble className="h-5 w-5" />
            <span className="text-[11px] font-extrabold">Bật ngay</span>
          </button>
        </div>
      </section>

      {/* Sleep Cycle Calculator (Bidirectional + 15m onset buffer) */}
      <section className="glass-card rounded-3xl p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-white">Tính chu kỳ giấc ngủ (90p)</h3>
            <p className="text-[11px] text-slate-400">
              Đã cộng sẵn 15 phút thời gian ru ngủ tự nhiên
            </p>
          </div>
          <MoonStar className="h-5 w-5 text-cyan-300" />
        </div>

        {/* 2-way mode switcher */}
        <div className="mb-3 grid grid-cols-2 gap-1.5 rounded-2xl border border-white/10 bg-slate-950/70 p-1">
          <button
            type="button"
            onClick={() => updateSettings({ sleepCalcMode: 'wake' })}
            className={`rounded-xl py-1.5 text-xs font-bold transition ${
              state.settings.sleepCalcMode === 'wake'
                ? 'theme-btn-primary text-slate-950'
                : 'text-slate-400'
            }`}
          >
            Chọn giờ thức dậy
          </button>
          <button
            type="button"
            onClick={() => updateSettings({ sleepCalcMode: 'sleep-now' })}
            className={`rounded-xl py-1.5 text-xs font-bold transition ${
              state.settings.sleepCalcMode === 'sleep-now'
                ? 'theme-btn-primary text-slate-950'
                : 'text-slate-400'
            }`}
          >
            Đi ngủ ngay bây giờ
          </button>
        </div>

        {state.settings.sleepCalcMode === 'wake' ? (
          <div className="mb-3 flex items-center justify-between rounded-2xl border border-white/10 bg-slate-950/60 px-3.5 py-2.5">
            <label htmlFor="wake-time-input" className="text-xs font-semibold text-slate-200">
              Bạn muốn thức dậy lúc:
            </label>
            <input
              id="wake-time-input"
              type="time"
              value={state.settings.sleepWakeTime}
              onChange={(e) => updateSettings({ sleepWakeTime: e.target.value })}
              className="tabular-nums rounded-xl border border-cyan-400/40 bg-slate-900 px-3 py-1 text-base font-extrabold text-cyan-200 outline-none"
            />
          </div>
        ) : (
          <div className="mb-3 rounded-2xl border border-cyan-400/25 bg-cyan-500/10 px-3.5 py-2 text-xs text-cyan-100">
            Nếu bạn lên giường ngay bây giờ, hãy đặt báo thức theo 1 trong 3 khung giờ dậy dưới đây:
          </div>
        )}

        {/* 3 Suggested Cycle Cards */}
        <div className="grid grid-cols-3 gap-2">
          {sleepOptions.map((opt) => {
            const isTarget =
              state.settings.sleepCalcMode === 'wake' &&
              state.settings.targetBedtime === opt.timeHHMM;
            return (
              <button
                key={opt.cycles}
                type="button"
                onClick={() => handleSelectOption(opt.timeHHMM, opt.hoursLabel)}
                className={`relative flex flex-col items-center rounded-2xl border p-2.5 text-center transition active:scale-95 ${
                  isTarget || opt.recommended
                    ? 'border-cyan-400/60 bg-cyan-400/15 shadow-[0_0_16px_-4px_rgba(103,232,249,0.4)]'
                    : 'border-white/10 bg-slate-950/55'
                }`}
              >
                {opt.recommended && (
                  <span className="mb-1 inline-flex items-center gap-0.5 rounded-full bg-cyan-400/25 px-1.5 py-0.5 text-[9px] font-bold text-cyan-200">
                    <Sparkles className="h-2.5 w-2.5" /> Tốt nhất
                  </span>
                )}
                <span className="tabular-nums text-xl font-extrabold text-white">
                  {opt.timeHHMM}
                </span>
                <span className="mt-0.5 text-[10.5px] font-semibold text-cyan-200">
                  {opt.hoursLabel}
                </span>
                <span className="text-[9.5px] text-slate-400">{opt.cycles} chu kỳ</span>
              </button>
            );
          })}
        </div>

        {/* Live countdown to target bedtime + Google Calendar button */}
        <div className="mt-3 rounded-2xl border border-white/10 bg-slate-950/60 p-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[10.5px] text-slate-400">
                Đếm ngược tới giờ ngủ mục tiêu ({state.settings.targetBedtime})
              </p>
              <p className="tabular-nums text-sm font-extrabold text-cyan-200">
                Còn {bedtimeCountdown.hours} giờ {bedtimeCountdown.minutes} phút{' '}
                {bedtimeCountdown.seconds} giây
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                openGoogleCalendar({
                  title: '🌙 Đến giờ đi ngủ (FocusFlow)',
                  startDate: getNextOccurrenceOfTime(state.settings.targetBedtime),
                  durationMinutes: 30,
                  details: `Lên giường lúc ${state.settings.targetBedtime} để thức dậy tỉnh táo lúc ${state.settings.sleepWakeTime}.`,
                })
              }
              className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-cyan-400/40 bg-cyan-400/15 px-2.5 py-2 text-[11px] font-bold text-cyan-100 transition active:scale-95"
            >
              <CalendarPlus className="h-3.5 w-3.5" />
              <span>Lịch Google</span>
            </button>
          </div>
        </div>
      </section>

      {/* Alarms List */}
      <section className="glass-card rounded-3xl p-4">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-white">Danh sách Báo thức</h3>
            <p className="text-[11px] text-slate-400">
              Âm báo Web Audio · Nhấn biểu tượng loa để nghe thử
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setAlarmTime('06:00');
              setAlarmLabel('Dậy học bài sáng');
              setAlarmDays([1, 2, 3, 4, 5, 6]);
              setAlarmTone('cryo-chime');
              setAlarmModalOpen(true);
            }}
            className="flex items-center gap-1 rounded-xl border border-cyan-400/45 bg-cyan-400/15 px-3 py-1.5 text-xs font-bold text-cyan-100 transition active:scale-95"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Thêm</span>
          </button>
        </div>

        <div className="space-y-2.5">
          {state.alarms.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-white/10 py-6 text-center text-xs text-slate-400">
              Chưa có báo thức nào.
            </p>
          ) : (
            state.alarms.map((alarm: AlarmItem) => (
              <div
                key={alarm.id}
                className={`flex items-center justify-between gap-2 rounded-2xl border p-3 transition ${
                  alarm.enabled
                    ? 'border-cyan-400/35 bg-slate-950/65'
                    : 'border-white/8 bg-slate-950/40 opacity-60'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-2">
                    <span className="tabular-nums text-2xl font-extrabold text-white">
                      {alarm.time}
                    </span>
                    <span className="truncate text-xs font-semibold text-slate-300">
                      {alarm.label}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10.5px] text-slate-400">
                    <span className="rounded-md bg-white/8 px-1.5 py-0.5 text-cyan-200">
                      {formatAlarmDaysVi(alarm.days)}
                    </span>
                    <span>· {ALARM_TONE_LABELS[alarm.tone]}</span>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.unlock();
                      soundEngine.playAlarmTone(alarm.tone, true);
                    }}
                    aria-label="Nghe thử chuông"
                    className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-cyan-300 transition active:scale-95"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleAlarm(alarm.id)}
                    aria-label={alarm.enabled ? 'Tắt báo thức' : 'Bật báo thức'}
                    className={`relative h-6 w-11 rounded-full transition-colors ${
                      alarm.enabled ? 'bg-cyan-400' : 'bg-slate-700'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                        alarm.enabled ? 'left-5.5' : 'left-0.5'
                      }`}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => deleteAlarm(alarm.id)}
                    aria-label="Xóa báo thức"
                    className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 hover:bg-rose-500/15 hover:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Add Alarm Modal */}
      {alarmModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-3 backdrop-blur-sm sm:items-center">
          <form
            onSubmit={handleAddAlarm}
            className="glass-card-strong w-full max-w-[400px] rounded-3xl p-4"
          >
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlarmClock className="h-4 w-4 text-cyan-300" />
                <h3 className="text-base font-bold text-white">Thêm báo thức mới</h3>
              </div>
              <button
                type="button"
                onClick={() => setAlarmModalOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-center">
                <input
                  type="time"
                  required
                  value={alarmTime}
                  onChange={(e) => setAlarmTime(e.target.value)}
                  className="tabular-nums rounded-2xl border border-cyan-400/45 bg-slate-950/80 px-5 py-3 text-3xl font-extrabold text-white outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Nhãn báo thức
                </label>
                <input
                  type="text"
                  value={alarmLabel}
                  onChange={(e) => setAlarmLabel(e.target.value)}
                  placeholder="VD: Dậy ôn Toán sáng"
                  className="w-full rounded-xl border border-white/15 bg-slate-950/75 px-3 py-2 text-sm text-white outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Lặp lại (bỏ trống = báo một lần)
                </label>
                <div className="grid grid-cols-7 gap-1">
                  {DAY_LABELS_VI.map((d) => {
                    const active = alarmDays.includes(d.day);
                    return (
                      <button
                        key={d.day}
                        type="button"
                        onClick={() => toggleDay(d.day)}
                        className={`rounded-xl border py-1.5 text-[11px] font-bold transition ${
                          active
                            ? 'border-cyan-400 bg-cyan-400/25 text-cyan-100'
                            : 'border-white/10 bg-white/5 text-slate-400'
                        }`}
                      >
                        {d.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Nhạc chuông Web Audio
                </label>
                <div className="space-y-1.5">
                  {TONE_KEYS.map((tk) => (
                    <div
                      key={tk}
                      className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs ${
                        alarmTone === tk
                          ? 'border-cyan-400/60 bg-cyan-400/15 text-white'
                          : 'border-white/10 bg-slate-950/55 text-slate-300'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setAlarmTone(tk)}
                        className="flex-1 text-left font-semibold"
                      >
                        {ALARM_TONE_LABELS[tk]}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.unlock();
                          soundEngine.playAlarmTone(tk, true);
                        }}
                        className="flex items-center gap-1 rounded-lg bg-white/10 px-2 py-1 text-[10.5px] font-bold text-cyan-200"
                      >
                        <Play className="h-3 w-3 fill-current" />
                        Nghe
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="theme-btn-primary mt-4 w-full rounded-xl py-2.5 text-xs font-bold text-slate-950"
            >
              Lưu báo thức
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
