import React, { useMemo, useState } from 'react';
import {
  AlarmClock,
  BookCheck,
  CalendarPlus,
  ChevronRight,
  Clock,
  Edit3,
  Flame,
  Gamepad2,
  MoonStar,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type { ExamItem } from '../../types';
import { useApp } from '../../context/AppContext';
import { MascotCard } from '../MascotCard';
import {
  formatHHMMSS,
  formatStudyDurationVi,
  getCountdownParts,
  getNextAlarmOccurrence,
} from '../../utils/time';
import {
  getNextOccurrenceOfTime,
  openGoogleCalendar,
  parseLocalDateTime,
} from '../../utils/calendar';
import { formatLocalDateKey } from '../../data/seed';

export const OverviewTab: React.FC = () => {
  const {
    state,
    nowMs,
    setActiveTab,
    addExam,
    updateExam,
    deleteExam,
    setPrimaryExam,
    deepStudy,
    deepStudyElapsedSeconds,
    pomodoro,
  } = useApp();

  const [examModal, setExamModal] = useState<'add' | ExamItem | null>(null);
  const [formName, setFormName] = useState('');
  const [formDateISO, setFormDateISO] = useState('2027-06-26T07:30');
  const [formStartISO, setFormStartISO] = useState('2026-09-05');
  const [formNote, setFormNote] = useState('');

  const primaryExam = useMemo(
    () => state.exams.find((e) => e.id === state.primaryExamId) ?? state.exams[0],
    [state.exams, state.primaryExamId]
  );

  const examDate = useMemo(
    () => (primaryExam ? parseLocalDateTime(primaryExam.dateISO) : new Date(nowMs)),
    [primaryExam, nowMs]
  );

  const countdown = useMemo(
    () => getCountdownParts(examDate, nowMs),
    [examDate, nowMs]
  );

  const examProgress = useMemo(() => {
    if (!primaryExam) return 0;
    const start = parseLocalDateTime(`${primaryExam.startDateISO}T00:00`).getTime();
    const end = examDate.getTime();
    if (end <= start) return 100;
    const pct = ((nowMs - start) / (end - start)) * 100;
    return Math.min(100, Math.max(2, Math.round(pct)));
  }, [primaryExam, examDate, nowMs]);

  // Today summary metrics
  const todayKey = formatLocalDateKey(new Date(nowMs));
  const completedRemindersCount = state.reminders.filter((r) => r.completed).length;
  const completedHabitsToday = state.habits.filter((h) =>
    h.completedDates.includes(todayKey)
  ).length;

  // Next bedtime & next alarm
  const bedtimeCountdown = useMemo(() => {
    const nextBed = getNextOccurrenceOfTime(state.settings.targetBedtime);
    return getCountdownParts(nextBed, nowMs);
  }, [state.settings.targetBedtime, nowMs]);

  const nextAlarm = useMemo(
    () => getNextAlarmOccurrence(state.alarms, new Date(nowMs)),
    [state.alarms, nowMs]
  );

  const activeTicketSeconds = state.activeTicket
    ? Math.max(0, Math.ceil((state.activeTicket.endTimestamp - nowMs) / 1000))
    : 0;

  const openAddExam = () => {
    setFormName('');
    setFormDateISO('2027-06-26T07:30');
    setFormStartISO(formatLocalDateKey());
    setFormNote('');
    setExamModal('add');
  };

  const openEditExam = (exam: ExamItem) => {
    setFormName(exam.name);
    setFormDateISO(exam.dateISO);
    setFormStartISO(exam.startDateISO);
    setFormNote(exam.note ?? '');
    setExamModal(exam);
  };

  const handleSaveExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;
    if (examModal === 'add') {
      addExam({
        name: formName.trim(),
        dateISO: formDateISO,
        startDateISO: formStartISO,
        note: formNote.trim(),
      });
    } else if (examModal) {
      updateExam({
        ...examModal,
        name: formName.trim(),
        dateISO: formDateISO,
        startDateISO: formStartISO,
        note: formNote.trim(),
      });
    }
    setExamModal(null);
  };

  const furinaContext = state.activeTicket
    ? 'ticket-active'
    : countdown.days <= 30
      ? 'exam-near'
      : 'default';

  return (
    <div className="space-y-3.5 pb-4">
      {/* Furina Mascot Card */}
      <MascotCard mascotId="furina" contextHint={furinaContext} />

      {/* Active Countdown Pill Banner */}
      <div className="space-y-2">
        {state.activeTicket && (
          <button
            type="button"
            onClick={() => setActiveTab('wish')}
            className="glass-card-strong flex w-full items-center justify-between gap-2 rounded-2xl border-rose-400/50 bg-rose-500/15 px-3.5 py-2.5 text-left transition active:scale-[0.99]"
          >
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-500/25 text-rose-300">
                <Gamepad2 className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-rose-300">
                  Vé Chơi Đang Chạy
                </p>
                <p className="text-xs text-slate-200">
                  {state.activeTicket.labels.join(' + ')}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="tabular-nums text-lg font-extrabold text-rose-200">
                {formatHHMMSS(activeTicketSeconds)}
              </span>
              <ChevronRight className="h-4 w-4 text-rose-300" />
            </div>
          </button>
        )}

        {(deepStudy.isRunning || pomodoro.isRunning) && (
          <button
            type="button"
            onClick={() => setActiveTab('study')}
            className="glass-card flex w-full items-center justify-between gap-2 rounded-2xl border-sky-400/45 bg-sky-500/12 px-3.5 py-2.5 text-left transition active:scale-[0.99]"
          >
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-500/20 text-sky-300">
                <Sparkles className="h-4 w-4 animate-pulse" />
              </span>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-sky-300">
                  {deepStudy.isRunning ? 'Đang Học Sâu' : `Pomodoro ${pomodoro.preset}`}
                </p>
                <p className="text-xs text-slate-300">
                  {deepStudy.isRunning
                    ? 'Đang tích lũy Nguyên Thạch...'
                    : pomodoro.phase === 'work'
                      ? 'Phiên tập trung'
                      : 'Giờ nghỉ giải lao'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="tabular-nums text-base font-extrabold text-sky-200">
                {deepStudy.isRunning
                  ? formatHHMMSS(deepStudyElapsedSeconds)
                  : formatHHMMSS(pomodoro.remainingSeconds)}
              </span>
              <ChevronRight className="h-4 w-4 text-sky-300" />
            </div>
          </button>
        )}

        {/* Bedtime + Next Alarm compact status pills */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('sleep')}
            className="glass-card flex items-center gap-2.5 rounded-2xl px-3 py-2.5 text-left transition active:scale-[0.98]"
          >
            <MoonStar className="h-4 w-4 shrink-0 text-cyan-300" />
            <div className="min-w-0">
              <p className="text-[10px] font-medium text-slate-400">Giờ ngủ tối nay</p>
              <p className="truncate text-xs font-bold text-cyan-100 tabular-nums">
                {state.settings.targetBedtime}{' '}
                <span className="font-normal text-slate-400">
                  ({bedtimeCountdown.hours}g {bedtimeCountdown.minutes}p)
                </span>
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('sleep')}
            className="glass-card flex items-center gap-2.5 rounded-2xl px-3 py-2.5 text-left transition active:scale-[0.98]"
          >
            <AlarmClock className="h-4 w-4 shrink-0 text-indigo-300" />
            <div className="min-w-0">
              <p className="text-[10px] font-medium text-slate-400">Báo thức tới</p>
              <p className="truncate text-xs font-bold text-indigo-100 tabular-nums">
                {nextAlarm ? `${nextAlarm.alarm.time} · ${nextAlarm.alarm.label}` : 'Chưa bật'}
              </p>
            </div>
          </button>
        </div>
      </div>

      {/* Hero Exam Countdown Card */}
      {primaryExam && (
        <section className="glass-card-strong relative overflow-hidden rounded-3xl p-4">
          {/* Exam Switcher Tabs + Add/Edit */}
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="no-scrollbar flex flex-1 items-center gap-1.5 overflow-x-auto">
              {state.exams.map((exam) => {
                const isSelected = exam.id === primaryExam.id;
                return (
                  <button
                    key={exam.id}
                    type="button"
                    onClick={() => setPrimaryExam(exam.id)}
                    className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                      isSelected
                        ? 'border-sky-400/60 bg-sky-400/20 text-sky-100'
                        : 'border-white/10 bg-white/5 text-slate-400'
                    }`}
                  >
                    {exam.name}
                  </button>
                );
              })}
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => openEditExam(primaryExam)}
                aria-label="Sửa kỳ thi"
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 transition active:scale-95"
              >
                <Edit3 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={openAddExam}
                aria-label="Thêm kỳ thi mới"
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-sky-400/40 bg-sky-400/15 text-sky-200 transition active:scale-95"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="mb-3">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-sky-300/90">
              Đếm ngược kỳ thi chính
            </p>
            <h2 className="mt-0.5 text-xl font-extrabold tracking-tight text-white">
              {primaryExam.name}
            </h2>
            {primaryExam.note && (
              <p className="mt-0.5 text-xs text-slate-300/90">{primaryExam.note}</p>
            )}
          </div>

          {/* 4-cell Tabular Countdown */}
          <div className="grid grid-cols-4 gap-2">
            {[
              { value: countdown.days, label: 'Ngày' },
              { value: countdown.hours, label: 'Giờ' },
              { value: countdown.minutes, label: 'Phút' },
              { value: countdown.seconds, label: 'Giây' },
            ].map((cell) => (
              <div
                key={cell.label}
                className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-slate-950/60 py-2.5"
              >
                <span
                  className="tabular-nums text-2xl font-extrabold leading-none tracking-tight text-white"
                  style={
                    cell.label === 'Ngày'
                      ? { color: 'var(--theme-accent)' }
                      : undefined
                  }
                >
                  {String(cell.value).padStart(2, '0')}
                </span>
                <span className="mt-1 text-[10px] font-medium uppercase tracking-wider text-slate-400">
                  {cell.label}
                </span>
              </div>
            ))}
          </div>

          {/* Progress bar */}
          <div className="mt-3.5">
            <div className="mb-1 flex items-center justify-between text-[11px]">
              <span className="text-slate-400">
                Tiến độ chặng ôn thi ({primaryExam.startDateISO.split('-').reverse().join('/')} →{' '}
                {primaryExam.dateISO.slice(0, 10).split('-').reverse().join('/')})
              </span>
              <span className="font-bold text-cyan-300 tabular-nums">{examProgress}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-900/90">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${examProgress}%`,
                  background:
                    'linear-gradient(90deg, var(--theme-accent), #67e8f9, var(--theme-accent-2))',
                  boxShadow: '0 0 12px var(--theme-accent)',
                }}
              />
            </div>
          </div>

          {/* 1-tap Google Calendar button */}
          <button
            type="button"
            onClick={() =>
              openGoogleCalendar({
                title: `🎯 ${primaryExam.name}`,
                startDate: examDate,
                durationMinutes: 180,
                details: primaryExam.note || 'Kỳ thi quan trọng được tạo từ FocusFlow',
              })
            }
            className="mt-3.5 flex w-full items-center justify-center gap-2 rounded-xl border border-sky-400/35 bg-sky-500/15 py-2.5 text-xs font-bold text-sky-100 transition active:scale-[0.98]"
          >
            <CalendarPlus className="h-4 w-4 text-sky-300" />
            <span>Lưu vào Lịch Google</span>
          </button>
        </section>
      )}

      {/* Today's Progress Summary */}
      <section className="glass-card rounded-3xl p-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-bold text-white">Tiến độ hôm nay</h3>
          <span className="rounded-full bg-sky-400/15 px-2.5 py-0.5 text-[11px] font-semibold text-sky-200 tabular-nums">
            +{state.dailyStats.primogemsEarned} ✨ hôm nay
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('study')}
            className="flex flex-col items-start rounded-2xl border border-white/8 bg-slate-950/50 p-3 text-left transition active:scale-[0.97]"
          >
            <BookCheck className="mb-1.5 h-4 w-4 text-sky-400" />
            <span className="tabular-nums text-lg font-extrabold text-white">
              {completedRemindersCount}/{state.reminders.length}
            </span>
            <span className="text-[10.5px] text-slate-400">Nhắc nhở học</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('habits')}
            className="flex flex-col items-start rounded-2xl border border-white/8 bg-slate-950/50 p-3 text-left transition active:scale-[0.97]"
          >
            <Flame className="mb-1.5 h-4 w-4 text-emerald-400" />
            <span className="tabular-nums text-lg font-extrabold text-white">
              {completedHabitsToday}/{state.habits.length}
            </span>
            <span className="text-[10.5px] text-slate-400">Thói quen</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('study')}
            className="flex flex-col items-start rounded-2xl border border-white/8 bg-slate-950/50 p-3 text-left transition active:scale-[0.97]"
          >
            <Clock className="mb-1.5 h-4 w-4 text-cyan-300" />
            <span className="tabular-nums text-lg font-extrabold text-white">
              {formatStudyDurationVi(state.dailyStats.deepStudySeconds)}
            </span>
            <span className="text-[10.5px] text-slate-400">Học Sâu</span>
          </button>
        </div>

        {/* Quick Actions */}
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('study')}
            className="theme-btn-primary flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold text-slate-950 transition active:scale-[0.98]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Vào Học Sâu ngay</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('wish')}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/8 py-2.5 text-xs font-bold text-white transition active:scale-[0.98]"
          >
            <span>✨ Cầu Nguyện</span>
          </button>
        </div>
      </section>

      {/* Exam Add/Edit Modal */}
      {examModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-3 backdrop-blur-sm sm:items-center">
          <form
            onSubmit={handleSaveExam}
            className="glass-card-strong w-full max-w-[400px] rounded-3xl p-4"
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-base font-bold text-white">
                {examModal === 'add' ? 'Thêm kỳ thi mới' : 'Chỉnh sửa kỳ thi'}
              </h3>
              <button
                type="button"
                onClick={() => setExamModal(null)}
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Tên kỳ thi
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="VD: Kỳ thi THPT Quốc gia"
                  className="w-full rounded-xl border border-white/15 bg-slate-950/75 px-3 py-2 text-sm text-white outline-none focus:border-sky-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    Ngày bắt đầu ôn
                  </label>
                  <input
                    type="date"
                    required
                    value={formStartISO}
                    onChange={(e) => setFormStartISO(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-slate-950/75 px-2.5 py-2 text-xs text-white outline-none focus:border-sky-400"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    Ngày & giờ thi
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={formDateISO}
                    onChange={(e) => setFormDateISO(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-slate-950/75 px-2.5 py-2 text-xs text-white outline-none focus:border-sky-400"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Ghi chú mục tiêu
                </label>
                <input
                  type="text"
                  value={formNote}
                  onChange={(e) => setFormNote(e.target.value)}
                  placeholder="VD: Mục tiêu 27+ điểm"
                  className="w-full rounded-xl border border-white/15 bg-slate-950/75 px-3 py-2 text-sm text-white outline-none focus:border-sky-400"
                />
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2">
              {examModal !== 'add' && state.exams.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    deleteExam(examModal.id);
                    setExamModal(null);
                  }}
                  className="flex items-center gap-1 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-2.5 text-xs font-bold text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Xóa
                </button>
              )}
              <button
                type="submit"
                className="theme-btn-primary flex-1 rounded-xl py-2.5 text-xs font-bold text-slate-950"
              >
                Lưu kỳ thi
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
