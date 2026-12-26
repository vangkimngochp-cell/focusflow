import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarPlus,
  Check,
  Edit3,
  Pause,
  Play,
  Plus,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Sun,
  Timer,
  Trash2,
  X,
} from 'lucide-react';
import type { StudyReminder, SubjectTag } from '../../types';
import { useApp } from '../../context/AppContext';
import { MascotCard } from '../MascotCard';
import { formatDateTimeVi, formatHHMMSS, formatMMSS } from '../../utils/time';
import { openGoogleCalendar, parseLocalDateTime } from '../../utils/calendar';
import { formatLocalDateKey } from '../../data/seed';
import { wakeLockManager } from '../../utils/wakeLock';

const SUBJECTS: SubjectTag[] = ['Toán', 'Lý', 'Hóa', 'Anh', 'Khác'];

const SUBJECT_STYLES: Record<SubjectTag, string> = {
  Toán: 'border-sky-400/40 bg-sky-400/15 text-sky-200',
  Lý: 'border-indigo-400/40 bg-indigo-400/15 text-indigo-200',
  Hóa: 'border-emerald-400/40 bg-emerald-400/15 text-emerald-200',
  Anh: 'border-rose-400/40 bg-rose-400/15 text-rose-200',
  Khác: 'border-amber-400/40 bg-amber-400/15 text-amber-200',
};

export const StudyTab: React.FC = () => {
  const {
    state,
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
    floatingDrops,
    addReminder,
    updateReminder,
    deleteReminder,
    toggleReminder,
  } = useApp();

  const [studyMode, setStudyMode] = useState<'deep' | 'pomodoro'>('deep');
  const [filterSubject, setFilterSubject] = useState<'all' | SubjectTag>('all');
  const [remModal, setRemModal] = useState<'add' | StudyReminder | null>(null);
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState<SubjectTag>('Toán');
  const [dateTimeISO, setDateTimeISO] = useState(`${formatLocalDateKey()}T20:00`);

  const filteredReminders = useMemo(() => {
    const list =
      filterSubject === 'all'
        ? state.reminders
        : state.reminders.filter((r) => r.subject === filterSubject);
    return [...list].sort((a, b) => Number(a.completed) - Number(b.completed));
  }, [state.reminders, filterSubject]);

  // Deep Study progress towards next 5-minute drop
  const progressIntoInterval = deepStudyElapsedSeconds % deepStudyIntervalSeconds;
  const secondsToNextDrop = deepStudyIntervalSeconds - progressIntoInterval;
  const dropProgressPct = Math.min(
    100,
    (progressIntoInterval / deepStudyIntervalSeconds) * 100
  );
  const isBonusActive = deepStudyStreakSeconds >= deepStudyBonusThresholdSeconds;
  const nextDropAmount = isBonusActive ? 4 : 3;
  const bonusPct = Math.min(
    100,
    Math.round((deepStudyStreakSeconds / deepStudyBonusThresholdSeconds) * 100)
  );

  // Pomodoro circular progress
  const pomoTotalSeconds = state.settings.testMode
    ? pomodoro.phase === 'work'
      ? 10
      : 5
    : pomodoro.phase === 'work'
      ? pomodoro.preset === '50/10'
        ? 50 * 60
        : 25 * 60
      : pomodoro.preset === '50/10'
        ? 10 * 60
        : 5 * 60;
  const pomoRatio = Math.max(0, Math.min(1, 1 - pomodoro.remainingSeconds / pomoTotalSeconds));
  const ringCircumference = 2 * Math.PI * 66;

  const openAddReminder = () => {
    setTitle('');
    setSubject('Toán');
    setDateTimeISO(`${formatLocalDateKey()}T20:00`);
    setRemModal('add');
  };

  const openEditReminder = (rem: StudyReminder) => {
    setTitle(rem.title);
    setSubject(rem.subject);
    setDateTimeISO(rem.dateTimeISO);
    setRemModal(rem);
  };

  const handleSaveReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (remModal === 'add') {
      addReminder({ title: title.trim(), subject, dateTimeISO });
    } else if (remModal) {
      updateReminder({ ...remModal, title: title.trim(), subject, dateTimeISO });
    }
    setRemModal(null);
  };

  return (
    <div className="space-y-3.5 pb-4">
      {/* Ellen Joe Mascot */}
      <MascotCard
        mascotId="ellen"
        contextHint={deepStudy.isRunning || pomodoro.isRunning ? 'studying' : 'default'}
        overrideSpeech={deepStudy.lastStrictAlert}
      />

      {/* Strict Mode Warning Banner */}
      {deepStudy.lastStrictAlert && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-rose-400/50 bg-rose-500/15 p-3 text-xs text-rose-100">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <p className="flex-1 leading-relaxed">{deepStudy.lastStrictAlert}</p>
          <button
            type="button"
            onClick={clearStrictAlert}
            className="rounded-lg bg-white/10 p-1 text-rose-200"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Timer Mode Switcher Card */}
      <section className="glass-card-strong relative overflow-hidden rounded-3xl p-4">
        {/* Floating +3 ✨ Drop Animations */}
        <div className="pointer-events-none absolute inset-x-0 top-14 z-20 flex justify-center">
          {floatingDrops.map((drop) => (
            <span
              key={drop.id}
              className={`animate-float-primogem absolute left-1/2 whitespace-nowrap rounded-full border px-3 py-1 text-sm font-extrabold shadow-lg ${
                drop.isBonus
                  ? 'border-amber-300/70 bg-amber-400/25 text-amber-200 shadow-amber-500/30'
                  : 'border-cyan-300/70 bg-sky-400/25 text-cyan-100 shadow-sky-500/30'
              }`}
            >
              {drop.text}
            </span>
          ))}
        </div>

        {/* Mode Segmented Switcher */}
        <div className="mb-4 grid grid-cols-2 gap-1.5 rounded-2xl border border-white/10 bg-slate-950/70 p-1">
          <button
            type="button"
            id="btn-mode-deep"
            onClick={() => setStudyMode('deep')}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
              studyMode === 'deep'
                ? 'theme-btn-primary text-slate-950'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Chế độ Học Sâu</span>
          </button>
          <button
            type="button"
            id="btn-mode-pomodoro"
            onClick={() => setStudyMode('pomodoro')}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
              studyMode === 'pomodoro'
                ? 'theme-btn-primary text-slate-950'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Timer className="h-3.5 w-3.5" />
            <span>Pomodoro thường</span>
          </button>
        </div>

        {studyMode === 'deep' ? (
          <div>
            {/* Deep Study Sub-mode: Học trên giấy vs Chống thoát app */}
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex flex-1 gap-1.5">
                <button
                  type="button"
                  onClick={() => setDeepStudyMode('paper')}
                  className={`flex flex-1 items-center justify-center gap-1 rounded-xl border px-2 py-1.5 text-[11px] font-semibold transition ${
                    deepStudy.mode === 'paper'
                      ? 'border-sky-400/60 bg-sky-400/20 text-sky-100'
                      : 'border-white/10 bg-white/5 text-slate-400'
                  }`}
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Học trên giấy</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeepStudyMode('strict')}
                  className={`flex flex-1 items-center justify-center gap-1 rounded-xl border px-2 py-1.5 text-[11px] font-semibold transition ${
                    deepStudy.mode === 'strict'
                      ? 'border-rose-400/60 bg-rose-500/20 text-rose-100'
                      : 'border-white/10 bg-white/5 text-slate-400'
                  }`}
                >
                  <ShieldAlert className="h-3.5 w-3.5" />
                  <span>Chống thoát app</span>
                </button>
              </div>
            </div>

            <p className="mb-3 text-center text-[11px] text-slate-400">
              {deepStudy.mode === 'paper'
                ? 'Tính theo mốc thời gian thực — khóa màn hình học giấy vẫn cộng dồn ✨ khi quay lại.'
                : `Rời app >15s sẽ tự dừng · Châm chước giữ chuỗi 90p: ${
                    deepStudy.awayViolations === 0 ? 'Còn 1 lần' : 'Đã hết (lần tới reset chuỗi)'
                  }`}
            </p>

            {/* Giant Deep Study Timer */}
            <div className="my-2 flex flex-col items-center">
              <div className="tabular-nums text-[46px] font-extrabold leading-none tracking-tight text-white">
                {formatHHMMSS(deepStudyElapsedSeconds)}
              </div>
              <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-full border border-cyan-400/35 bg-cyan-400/12 px-2.5 py-0.5 text-[11px] font-bold text-cyan-200">
                  +{nextDropAmount} ✨ / {state.settings.testMode ? '5 giây' : '5 phút'}
                </span>
                {wakeLockManager.isSupported() && deepStudy.isRunning && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/35 bg-amber-400/12 px-2 py-0.5 text-[10.5px] font-semibold text-amber-200">
                    <Sun className="h-3 w-3" />
                    Giữ sáng màn hình
                  </span>
                )}
              </div>
            </div>

            {/* 5-Minute Mini Progress Bar toward next Primogem drop */}
            <div className="mt-4 space-y-2.5 rounded-2xl border border-white/10 bg-slate-950/60 p-3">
              <div>
                <div className="mb-1 flex items-center justify-between text-[11px]">
                  <span className="font-medium text-slate-300">
                    Đợt rơi tiếp theo (+{nextDropAmount} ✨)
                  </span>
                  <span className="font-bold text-sky-300 tabular-nums">
                    Còn {formatMMSS(secondsToNextDrop)}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-900">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${dropProgressPct}%`,
                      background: isBonusActive
                        ? 'linear-gradient(90deg, #facc15, #fb7185)'
                        : 'linear-gradient(90deg, #38bdf8, #67e8f9)',
                      boxShadow: isBonusActive
                        ? '0 0 10px rgba(250, 204, 21, 0.7)'
                        : '0 0 10px rgba(56, 189, 248, 0.7)',
                    }}
                  />
                </div>
              </div>

              {/* 90-Minute Bonus Streak Tracker */}
              <div>
                <div className="mb-1 flex items-center justify-between text-[10.5px]">
                  <span className="text-slate-400">
                    {isBonusActive
                      ? '🔥 Đã kích hoạt Bonus +1 ✨/5p (Tổng +4 ✨)'
                      : `Mốc Bonus +4 ✨ sau ${state.settings.testMode ? '15 giây' : '90 phút'} liên tục`}
                  </span>
                  <span className="font-bold text-amber-300 tabular-nums">{bonusPct}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-900">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-amber-300 transition-all duration-500"
                    style={{ width: `${bonusPct}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Deep Study Controls */}
            <div className="mt-4 flex items-center gap-2">
              <button
                type="button"
                id="btn-toggle-deep-study"
                onClick={toggleDeepStudy}
                className={`flex flex-1 items-center justify-center gap-2 rounded-2xl py-3 text-sm font-extrabold transition active:scale-[0.98] ${
                  deepStudy.isRunning
                    ? 'border border-amber-400/50 bg-amber-400/20 text-amber-100'
                    : 'theme-btn-primary text-slate-950'
                }`}
              >
                {deepStudy.isRunning ? (
                  <>
                    <Pause className="h-4 w-4" />
                    <span>Tạm dừng</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 fill-current" />
                    <span>{deepStudyElapsedSeconds > 0 ? 'Tiếp tục Học Sâu' : 'Bắt đầu Học Sâu'}</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={resetDeepStudy}
                aria-label="Đặt lại đồng hồ Học Sâu"
                className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/12 bg-white/5 text-slate-300 transition active:scale-95"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : (
          /* POMODORO MODE */
          <div className="flex flex-col items-center">
            <div className="mb-3 flex gap-2">
              {(['25/5', '50/10'] as const).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setPomodoroPreset(preset)}
                  className={`rounded-xl border px-3.5 py-1.5 text-xs font-bold transition ${
                    pomodoro.preset === preset
                      ? 'border-rose-400/60 bg-rose-500/20 text-rose-100'
                      : 'border-white/10 bg-white/5 text-slate-400'
                  }`}
                >
                  {preset} ({preset === '25/5' ? '+15 ✨' : '+30 ✨'})
                </button>
              ))}
            </div>

            {/* SVG Circular Pomodoro Ring */}
            <div className="relative my-1 flex h-40 w-40 items-center justify-center">
              <svg className="h-full w-full -rotate-90" viewBox="0 0 150 150">
                <circle
                  cx="75"
                  cy="75"
                  r="66"
                  fill="none"
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth="8"
                />
                <circle
                  cx="75"
                  cy="75"
                  r="66"
                  fill="none"
                  stroke={pomodoro.phase === 'work' ? '#fb7185' : '#67e8f9'}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringCircumference * (1 - pomoRatio)}
                  className="transition-all duration-500"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[10.5px] font-bold uppercase tracking-widest text-slate-400">
                  {pomodoro.phase === 'work' ? 'Tập trung' : 'Nghỉ ngơi'}
                </span>
                <span className="tabular-nums text-3xl font-extrabold text-white">
                  {formatMMSS(pomodoro.remainingSeconds)}
                </span>
                <span className="mt-0.5 text-[10.5px] text-rose-300">
                  {pomodoro.phase === 'work'
                    ? `Xong nhận +${pomodoro.preset === '50/10' ? 30 : 15} ✨`
                    : 'Thư giãn mắt nhé'}
                </span>
              </div>
            </div>

            <div className="mt-3 flex w-full items-center gap-2">
              <button
                type="button"
                onClick={togglePomodoro}
                className={`flex flex-1 items-center justify-center gap-2 rounded-2xl py-3 text-sm font-extrabold transition active:scale-[0.98] ${
                  pomodoro.isRunning
                    ? 'border border-amber-400/50 bg-amber-400/20 text-amber-100'
                    : 'bg-gradient-to-r from-rose-400 to-pink-500 text-slate-950 shadow-lg shadow-rose-500/25'
                }`}
              >
                {pomodoro.isRunning ? (
                  <>
                    <Pause className="h-4 w-4" />
                    <span>Tạm dừng</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 fill-current" />
                    <span>Bắt đầu Pomodoro</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={resetPomodoro}
                aria-label="Đặt lại Pomodoro"
                className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/12 bg-white/5 text-slate-300 transition active:scale-95"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Study Reminders List */}
      <section className="glass-card rounded-3xl p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-white">Nhắc nhở học tập</h3>
            <p className="text-[11px] text-slate-400">
              Hoàn thành nhận +5 ✨ · 1 chạm thêm Lịch Google (60p)
            </p>
          </div>
          <button
            type="button"
            onClick={openAddReminder}
            className="flex items-center gap-1 rounded-xl border border-sky-400/45 bg-sky-400/15 px-3 py-1.5 text-xs font-bold text-sky-100 transition active:scale-95"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Thêm</span>
          </button>
        </div>

        {/* 5 Fixed Subject Filter Chips */}
        <div className="no-scrollbar mb-3 flex gap-1.5 overflow-x-auto pb-0.5">
          <button
            type="button"
            onClick={() => setFilterSubject('all')}
            className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
              filterSubject === 'all'
                ? 'border-sky-400/60 bg-sky-400/20 text-white'
                : 'border-white/10 bg-white/5 text-slate-400'
            }`}
          >
            Tất cả
          </button>
          {SUBJECTS.map((subj) => (
            <button
              key={subj}
              type="button"
              onClick={() => setFilterSubject(subj)}
              className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                filterSubject === subj
                  ? SUBJECT_STYLES[subj]
                  : 'border-white/10 bg-white/5 text-slate-400'
              }`}
            >
              {subj}
            </button>
          ))}
        </div>

        {/* Reminders */}
        <div className="space-y-2.5">
          {filteredReminders.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-white/10 py-6 text-center text-xs text-slate-400">
              Chưa có lịch học nào cho mục này. Bấm “Thêm” để lên kế hoạch nhé!
            </p>
          ) : (
            filteredReminders.map((rem) => (
              <div
                key={rem.id}
                className={`rounded-2xl border p-3 transition ${
                  rem.completed
                    ? 'border-white/6 bg-slate-950/35 opacity-70'
                    : 'border-white/10 bg-slate-950/60'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <button
                    type="button"
                    onClick={() => toggleReminder(rem.id)}
                    aria-label={rem.completed ? 'Đánh dấu chưa xong' : 'Đánh dấu hoàn thành'}
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                      rem.completed
                        ? 'border-emerald-400 bg-emerald-400 text-slate-950'
                        : 'border-slate-500 bg-transparent text-transparent'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5 stroke-[3]" />
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`rounded-md border px-1.5 py-0.5 text-[10px] font-bold ${SUBJECT_STYLES[rem.subject]}`}
                      >
                        {rem.subject}
                      </span>
                      <span className="text-[11px] text-slate-400 tabular-nums">
                        {formatDateTimeVi(rem.dateTimeISO)}
                      </span>
                      {!rem.rewarded && (
                        <span className="rounded-full bg-sky-400/15 px-1.5 py-0.5 text-[10px] font-bold text-sky-300">
                          +5 ✨
                        </span>
                      )}
                    </div>
                    <p
                      className={`mt-1 text-[13px] font-semibold leading-snug ${
                        rem.completed ? 'text-slate-400 line-through' : 'text-slate-100'
                      }`}
                    >
                      {rem.title}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditReminder(rem)}
                      aria-label="Sửa nhắc nhở"
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-white/5 hover:text-white"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteReminder(rem.id)}
                      aria-label="Xóa nhắc nhở"
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="mt-2.5 flex justify-end border-t border-white/6 pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      openGoogleCalendar({
                        title: `[${rem.subject}] ${rem.title}`,
                        startDate: parseLocalDateTime(rem.dateTimeISO),
                        durationMinutes: 60,
                        details: `Buổi ôn tập môn ${rem.subject} (60 phút) từ FocusFlow`,
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/30 bg-sky-400/10 px-2.5 py-1 text-[11px] font-semibold text-sky-200 transition active:scale-95"
                  >
                    <CalendarPlus className="h-3.5 w-3.5" />
                    <span>Thêm vào Lịch Google</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Add/Edit Reminder Modal */}
      {remModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-3 backdrop-blur-sm sm:items-center">
          <form
            onSubmit={handleSaveReminder}
            className="glass-card-strong w-full max-w-[400px] rounded-3xl p-4"
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-base font-bold text-white">
                {remModal === 'add' ? 'Thêm nhắc nhở học tập' : 'Sửa nhắc nhở'}
              </h3>
              <button
                type="button"
                onClick={() => setRemModal(null)}
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Nội dung ôn tập
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="VD: Giải đề thi thử môn Toán số 5"
                  className="w-full rounded-xl border border-white/15 bg-slate-950/75 px-3 py-2 text-sm text-white outline-none focus:border-sky-400"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Môn học
                </label>
                <div className="grid grid-cols-5 gap-1.5">
                  {SUBJECTS.map((subj) => (
                    <button
                      key={subj}
                      type="button"
                      onClick={() => setSubject(subj)}
                      className={`rounded-xl border py-1.5 text-xs font-bold transition ${
                        subject === subj
                          ? SUBJECT_STYLES[subj]
                          : 'border-white/10 bg-white/5 text-slate-400'
                      }`}
                    >
                      {subj}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Ngày & giờ bắt đầu (Lịch Google mặc định 60 phút)
                </label>
                <input
                  type="datetime-local"
                  required
                  value={dateTimeISO}
                  onChange={(e) => setDateTimeISO(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-slate-950/75 px-3 py-2 text-sm text-white outline-none focus:border-sky-400"
                />
              </div>
            </div>

            <button
              type="submit"
              className="theme-btn-primary mt-4 w-full rounded-xl py-2.5 text-xs font-bold text-slate-950"
            >
              Lưu nhắc nhở
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
