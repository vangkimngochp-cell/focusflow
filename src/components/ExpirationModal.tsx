import React from 'react';
import { BellRing, BookOpen } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MASCOTS } from '../data/mascots';

export const ExpirationModal: React.FC = () => {
  const { state, expirationAlertOpen, dismissExpirationAlert, setActiveTab } = useApp();

  if (!expirationAlertOpen) return null;

  const mascotId = state.settings.expirationMascot;
  const mascot = MASCOTS[mascotId];
  const custom = state.settings.customMascotImages[mascotId];
  const preset = mascot.presets[state.settings.selectedPresetIndex[mascotId] ?? 0] ?? mascot.presets[0];
  const imgSrc = custom || preset.src;

  const handleBackToStudy = () => {
    dismissExpirationAlert();
    setActiveTab('study');
  };

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-label="Hết giờ chơi"
      className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-[#060812]/95 p-6 text-center backdrop-blur-xl"
    >
      {/* Pulsing Crimson-Cyan Warning Halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-80 w-80 animate-pulse rounded-full bg-rose-500/25 blur-3xl"
      />

      <div className="glass-card-strong relative w-full max-w-[360px] rounded-3xl border-rose-400/70 p-6 shadow-[0_0_60px_-8px_rgba(251,113,133,0.65)]">
        <div className="mx-auto mb-3 inline-flex items-center gap-1.5 rounded-full border border-rose-400/50 bg-rose-500/20 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-rose-200 animate-bounce">
          <BellRing className="h-3.5 w-3.5" />
          <span>Hết giờ rồi · 00:00</span>
        </div>

        {/* Mascot Portrait (Einstein Sticking Out His Tongue or Furina) */}
        <div className="mx-auto my-3 h-44 w-44 overflow-hidden rounded-3xl border-2 border-rose-400/70 bg-slate-900 shadow-2xl">
          <img
            src={imgSrc}
            alt={mascot.name}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
            style={{ objectPosition: custom ? 'center' : preset.objectPosition ?? 'center' }}
          />
        </div>

        <h2 className="mt-2 text-xl font-black leading-snug text-white">
          Hết giờ chơi rồi nha!
          <br />
          <span className="text-rose-300">Quay lại bàn học thôi!</span>
        </h2>

        <p className="mt-2 text-xs text-slate-300">
          {mascotId === 'einstein'
            ? 'Albert Einstein đang lè lưỡi nhắc bạn đó — tắt game và cày tiếp Nguyên Thạch nào!'
            : 'Furina đang chờ bạn trên sân khấu học tập đó — quay lại bàn học thôi!'}
        </p>

        <div className="mt-5 space-y-2">
          <button
            type="button"
            onClick={handleBackToStudy}
            className="theme-btn-primary flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-extrabold text-slate-950 shadow-lg active:scale-95"
          >
            <BookOpen className="h-4 w-4" />
            <span>Quay lại bàn học ngay!</span>
          </button>

          <button
            type="button"
            onClick={dismissExpirationAlert}
            className="w-full rounded-xl border border-white/12 bg-white/5 py-2.5 text-xs font-semibold text-slate-300 active:scale-95"
          >
            Đã hiểu, tắt chuông
          </button>
        </div>
      </div>
    </div>
  );
};
