import React, { useMemo, useState } from 'react';
import { ImageOff, MessageCircle, Sparkles } from 'lucide-react';
import type { MascotId } from '../types';
import { MASCOTS, MASCOT_QUOTES } from '../data/mascots';
import { useApp } from '../context/AppContext';

interface MascotCardProps {
  mascotId: MascotId;
  contextHint?: 'default' | 'studying' | 'night' | 'exam-near' | 'ticket-active';
  overrideSpeech?: string | null;
  compact?: boolean;
}

export const MascotCard: React.FC<MascotCardProps> = ({
  mascotId,
  contextHint = 'default',
  overrideSpeech,
  compact = false,
}) => {
  const { state, setSettingsOpen } = useApp();
  const [tapIndex, setTapIndex] = useState<number | null>(null);
  const [imgError, setImgError] = useState(false);

  const meta = MASCOTS[mascotId];
  const customUrl = state.settings.customMascotImages[mascotId];
  const presetIndex = state.settings.selectedPresetIndex[mascotId] ?? 0;
  const preset = meta.presets[presetIndex] ?? meta.presets[0];
  const activeSrc = customUrl || preset.src;

  const unlockedForMascot = useMemo(
    () =>
      MASCOT_QUOTES.filter(
        (q) => q.mascotId === mascotId && state.settings.unlockedQuotes.includes(q.id)
      ),
    [mascotId, state.settings.unlockedQuotes]
  );

  const currentQuote = useMemo(() => {
    if (overrideSpeech) return overrideSpeech;
    if (tapIndex !== null && unlockedForMascot.length > 0) {
      return unlockedForMascot[tapIndex % unlockedForMascot.length].text;
    }
    const pinnedId = state.settings.pinnedQuotes[mascotId];
    if (pinnedId) {
      const pinned = unlockedForMascot.find((q) => q.id === pinnedId);
      if (pinned) return pinned.text;
    }
    const hour = new Date().getHours();
    const effectiveContext =
      contextHint !== 'default'
        ? contextHint
        : hour >= 22 || hour < 5
          ? 'night'
          : 'default';

    const contextual = unlockedForMascot.find((q) => q.context === effectiveContext);
    return contextual?.text ?? unlockedForMascot[0]?.text ?? '';
  }, [
    overrideSpeech,
    tapIndex,
    unlockedForMascot,
    state.settings.pinnedQuotes,
    mascotId,
    contextHint,
  ]);

  const handleTapMascot = () => {
    if (unlockedForMascot.length <= 1) return;
    setTapIndex((prev) => (prev === null ? 1 : prev + 1));
  };

  return (
    <div
      className={`glass-card relative flex items-center gap-3 rounded-2xl ${
        compact ? 'p-3' : 'p-3.5'
      }`}
    >
      <button
        type="button"
        onClick={handleTapMascot}
        aria-label={`Chạm ${meta.name} để đổi câu thoại`}
        className="group relative shrink-0 focus:outline-none"
      >
        <div
          className={`relative overflow-hidden rounded-2xl border bg-[#0c1124]/90 shadow-lg transition-transform active:scale-95 ${
            compact ? 'h-16 w-16' : 'h-20 w-20'
          }`}
          style={{
            borderColor: `${meta.accent}66`,
            boxShadow: `0 0 18px -4px ${meta.accent}55`,
          }}
        >
          {!imgError ? (
            <img
              key={activeSrc}
              src={activeSrc}
              alt={meta.name}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover animate-mascot-float"
              style={{ objectPosition: customUrl ? 'center' : preset.objectPosition ?? 'center' }}
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-1 p-1 text-center text-[10px] text-slate-400">
              <ImageOff className="h-4 w-4 text-rose-400" />
              <span>Lỗi ảnh</span>
            </div>
          )}
        </div>
        <span
          className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border border-slate-900 bg-slate-950/90 text-[10px] shadow"
          style={{ color: meta.accent }}
        >
          <MessageCircle className="h-3 w-3" />
        </span>
      </button>

      <div className="min-w-0 flex-1">
        <div className="mb-1 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span
              className="text-xs font-bold tracking-wide"
              style={{ color: meta.accent }}
            >
              {meta.name}
            </span>
            <span className="rounded-full bg-white/5 px-1.5 py-0.5 text-[10px] text-slate-400">
              Chạm để đổi thoại
            </span>
          </div>
          {imgError && (
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="rounded-md bg-rose-500/20 px-2 py-0.5 text-[10px] font-medium text-rose-300"
            >
              Đổi ảnh
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={handleTapMascot}
          className="relative w-full rounded-xl rounded-tl-sm border border-white/10 bg-slate-950/55 px-3 py-2 text-left text-[12.5px] leading-relaxed text-slate-200 transition active:bg-slate-900/75"
        >
          <span>“{currentQuote}”</span>
          {unlockedForMascot.length > 1 && (
            <Sparkles
              className="ml-1 inline-block h-3 w-3 opacity-60"
              style={{ color: meta.accent }}
            />
          )}
        </button>
      </div>
    </div>
  );
};
