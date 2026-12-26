import React, { useMemo, useState } from 'react';
import { Check, Edit3, Flame, Plus, Trash2, X } from 'lucide-react';
import type { HabitItem } from '../../types';
import { useApp } from '../../context/AppContext';
import { MascotCard } from '../MascotCard';
import { calculateHabitStreak, getLast7Days } from '../../utils/time';
import { formatLocalDateKey } from '../../data/seed';

const EMOJI_PRESETS = ['💧', '🌙', '📚', '🏃', '✍️', '🧘', '🎧', '🥗', '🎯', '💪'];

export const HabitsTab: React.FC = () => {
  const { state, addHabit, updateHabit, deleteHabit, toggleHabitToday } = useApp();
  const [modal, setModal] = useState<'add' | HabitItem | null>(null);
  const [title, setTitle] = useState('');
  const [icon, setIcon] = useState('💧');

  const todayKey = formatLocalDateKey();
  const last7Days = useMemo(() => getLast7Days(), []);

  const doneCount = state.habits.filter((h) => h.completedDates.includes(todayKey)).length;
  const completionPct =
    state.habits.length > 0 ? Math.round((doneCount / state.habits.length) * 100) : 0;

  const openAdd = () => {
    setTitle('');
    setIcon('🎯');
    setModal('add');
  };

  const openEdit = (habit: HabitItem) => {
    setTitle(habit.title);
    setIcon(habit.icon);
    setModal(habit);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (modal === 'add') {
      addHabit(title.trim(), icon);
    } else if (modal) {
      updateHabit(modal.id, title.trim(), icon);
    }
    setModal(null);
  };

  return (
    <div className="space-y-3.5 pb-4">
      {/* Albert Einstein Sticking His Tongue Out Mascot */}
      <MascotCard mascotId="einstein" />

      {/* Daily Progress Summary Bar */}
      <section className="glass-card-strong rounded-3xl p-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
              Thói quen hằng ngày
            </p>
            <h2 className="text-lg font-extrabold text-white">
              Hoàn thành {doneCount}/{state.habits.length} mục hôm nay
            </h2>
          </div>
          <button
            type="button"
            onClick={openAdd}
            className="flex shrink-0 items-center gap-1 whitespace-nowrap rounded-xl border border-emerald-400/45 bg-emerald-400/15 px-3 py-2 text-xs font-bold text-emerald-100 transition active:scale-95"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Thêm mới</span>
          </button>
        </div>

        <div className="mt-3">
          <div className="mb-1 flex items-center justify-between text-[11px]">
            <span className="text-slate-400">Hoàn thành mỗi thói quen thưởng +10 ✨/ngày</span>
            <span className="font-bold text-emerald-300 tabular-nums">{completionPct}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-900">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-cyan-300 to-sky-400 transition-all duration-500"
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>
      </section>

      {/* Habits Checklist */}
      <div className="space-y-2.5">
        {state.habits.map((habit) => {
          const isDoneToday = habit.completedDates.includes(todayKey);
          const rewardedToday = habit.rewardedDates.includes(todayKey);
          const streak = calculateHabitStreak(habit);

          return (
            <div
              key={habit.id}
              className={`glass-card rounded-3xl p-3.5 transition ${
                isDoneToday ? 'border-emerald-400/45 bg-emerald-950/20' : ''
              }`}
            >
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => toggleHabitToday(habit.id)}
                  aria-label={`Tick thói quen ${habit.title}`}
                  className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border text-xl transition active:scale-90 ${
                    isDoneToday
                      ? 'border-emerald-400 bg-emerald-400/25 shadow-[0_0_16px_-3px_rgba(52,211,153,0.6)]'
                      : 'border-white/15 bg-slate-950/65'
                  }`}
                >
                  <span>{habit.icon}</span>
                  {isDoneToday && (
                    <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#060812] bg-emerald-400 text-slate-950">
                      <Check className="h-3 w-3 stroke-[3]" />
                    </span>
                  )}
                </button>

                <div className="min-w-0 flex-1">
                  <h3
                    className={`truncate text-sm font-bold ${
                      isDoneToday
                        ? 'text-emerald-100 line-through decoration-emerald-400/60'
                        : 'text-white'
                    }`}
                  >
                    {habit.title}
                  </h3>

                  <div className="mt-1 flex items-center gap-2 text-[11px]">
                    <span className="inline-flex items-center gap-1 font-bold text-amber-300 tabular-nums">
                      <Flame className="h-3.5 w-3.5 text-orange-400" />
                      {streak} ngày
                    </span>
                    {!rewardedToday ? (
                      <span className="rounded-full bg-sky-400/15 px-2 py-0.5 text-[10px] font-bold text-sky-300">
                        +10 ✨ hôm nay
                      </span>
                    ) : (
                      <span className="text-[10.5px] text-emerald-300/80">Đã nhận +10 ✨</span>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => openEdit(habit)}
                    aria-label="Sửa thói quen"
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-white/5 hover:text-white"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteHabit(habit.id)}
                    aria-label="Xóa thói quen"
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* 7-day Mini Completion Strip */}
              <div className="mt-3 grid grid-cols-7 gap-1.5 border-t border-white/8 pt-2.5">
                {last7Days.map((day) => {
                  const done = habit.completedDates.includes(day.key);
                  return (
                    <div key={day.key} className="flex flex-col items-center gap-1">
                      <span
                        className={`text-[9.5px] font-semibold ${
                          day.isToday ? 'text-sky-300' : 'text-slate-500'
                        }`}
                      >
                        {day.shortLabel}
                      </span>
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-md border text-[10px] transition ${
                          done
                            ? 'border-emerald-400/70 bg-emerald-400/30 text-emerald-200'
                            : day.isToday
                              ? 'border-sky-400/45 bg-slate-900/80 text-slate-600'
                              : 'border-white/8 bg-slate-950/60 text-transparent'
                        }`}
                      >
                        {done ? '✓' : '·'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add/Edit Habit Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-3 backdrop-blur-sm sm:items-center">
          <form
            onSubmit={handleSubmit}
            className="glass-card-strong w-full max-w-[400px] rounded-3xl p-4"
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-base font-bold text-white">
                {modal === 'add' ? 'Thêm thói quen mới' : 'Chỉnh sửa thói quen'}
              </h3>
              <button
                type="button"
                onClick={() => setModal(null)}
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Chọn biểu tượng
                </label>
                <div className="grid grid-cols-5 gap-1.5">
                  {EMOJI_PRESETS.map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => setIcon(em)}
                      className={`rounded-xl border py-2 text-lg transition ${
                        icon === em
                          ? 'border-emerald-400 bg-emerald-400/20'
                          : 'border-white/10 bg-white/5'
                      }`}
                    >
                      {em}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Tên thói quen
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="VD: Ôn 20 từ vựng Tiếng Anh mỗi sáng"
                  className="w-full rounded-xl border border-white/15 bg-slate-950/75 px-3 py-2 text-sm text-white outline-none focus:border-emerald-400"
                />
              </div>
            </div>

            <button
              type="submit"
              className="theme-btn-primary mt-4 w-full rounded-xl py-2.5 text-xs font-bold text-slate-950"
            >
              Lưu thói quen
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
