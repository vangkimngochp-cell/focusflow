import React, { useEffect, useMemo, useState } from 'react';
import { FastForward, Gamepad2, Moon, Sparkles, Star, Ticket } from 'lucide-react';
import type { WishReward } from '../types';
import { useApp } from '../context/AppContext';
import { getHighestRarity, RARITY_ORDER, RARITY_VISUAL } from '../data/gacha';
import { ELLEN_ADULT_PORTRAIT } from '../data/mascots';
import { soundEngine } from '../utils/audio';

export const GachaOverlay: React.FC = () => {
  const { activeWishReveal, clearWishReveal } = useApp();
  if (!activeWishReveal || activeWishReveal.length === 0) return null;
  return (
    <GachaOverlaySession
      key={activeWishReveal[0].id}
      rewards={activeWishReveal}
      onClose={clearWishReveal}
    />
  );
};

const GachaOverlaySession: React.FC<{
  rewards: WishReward[];
  onClose: () => void;
}> = ({ rewards, onClose }) => {
  const activeWishReveal = rewards;
  const clearWishReveal = onClose;
  const [stage, setStage] = useState<'meteor' | 'reveal' | 'summary'>('meteor');
  const [cardIndex, setCardIndex] = useState(0);
  const [bursting, setBursting] = useState(false);

  const stars = useMemo(
    () =>
      Array.from({ length: 34 }, (_, i) => {
        const s = (i * 7919 + 104729) % 1000;
        const s2 = (i * 4253 + 29173) % 1000;
        return {
          id: i,
          left: (s / 1000) * 100,
          top: (s2 / 1000) * 100,
          size: i % 5 === 0 ? 3 : 1.8,
          delay: (i % 7) * 0.35,
        };
      }),
    []
  );

  const highestRarity = useMemo(
    () => getHighestRarity(activeWishReveal),
    [activeWishReveal]
  );

  useEffect(() => {
    soundEngine.playWishMeteor(highestRarity);

    const burstTimer = window.setTimeout(() => {
      setBursting(true);
    }, 1250);

    const revealTimer = window.setTimeout(() => {
      setStage('reveal');
    }, 1800);

    return () => {
      clearTimeout(burstTimer);
      clearTimeout(revealTimer);
    };
  }, [highestRarity]);

  const isMulti = activeWishReveal.length > 1;
  const meteorVis = RARITY_VISUAL[highestRarity];
  const currentCard = activeWishReveal[cardIndex] ?? activeWishReveal[0];
  const cardVis = RARITY_VISUAL[currentCard.rarity];

  const handleSkip = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isMulti) {
      setStage('summary');
    } else if (stage === 'meteor') {
      setStage('reveal');
    } else {
      clearWishReveal();
    }
  };

  const handleNextCard = () => {
    if (stage === 'meteor') return;
    if (stage === 'summary') {
      clearWishReveal();
      return;
    }
    if (cardIndex + 1 < activeWishReveal.length) {
      const next = activeWishReveal[cardIndex + 1];
      setCardIndex((i) => i + 1);
      if (RARITY_ORDER[next.rarity] >= 4) {
        soundEngine.playPrimogemDrop(true);
      } else {
        soundEngine.playTickReward();
      }
    } else if (isMulti) {
      setStage('summary');
    } else {
      clearWishReveal();
    }
  };

  const sortedSummary = [...activeWishReveal].sort(
    (a, b) => RARITY_ORDER[b.rarity] - RARITY_ORDER[a.rarity]
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Hiệu ứng Cầu Nguyện"
      onClick={handleNextCard}
      className="fixed inset-0 z-[70] flex flex-col items-center justify-center overflow-hidden bg-[#030510] select-none"
    >
      {/* Starry Night Background */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div
          className="absolute inset-0 opacity-60"
          style={{
            background:
              stage === 'meteor'
                ? `radial-gradient(circle at 50% 45%, ${meteorVis.color}28 0%, #030510 68%)`
                : `radial-gradient(circle at 50% 45%, ${cardVis.color}32 0%, #030510 70%)`,
          }}
        />
        {stars.map((st) => (
          <span
            key={st.id}
            className="absolute rounded-full bg-white"
            style={{
              left: `${st.left}%`,
              top: `${st.top}%`,
              width: `${st.size}px`,
              height: `${st.size}px`,
              animation: `twinkle 2.4s ease-in-out ${st.delay}s infinite`,
            }}
          />
        ))}
      </div>

      {/* Top-Right Skip / See All Button */}
      <button
        type="button"
        id="btn-gacha-skip"
        onClick={handleSkip}
        className="pt-safe absolute right-4 top-3 z-30 flex items-center gap-1.5 rounded-full border border-white/25 bg-black/55 px-3.5 py-1.5 text-xs font-bold text-white backdrop-blur-md transition active:scale-95"
      >
        <span>{isMulti && stage !== 'summary' ? 'Bỏ qua / Xem tất cả' : 'Bỏ qua'}</span>
        <FastForward className="h-3.5 w-3.5" />
      </button>

      {/* PHASE 1: SHOOTING METEOR & BURST */}
      {stage === 'meteor' && (
        <div className="relative flex h-full w-full items-center justify-center">
          {/* Shooting Star with Glowing Tail */}
          <div className="animate-meteor relative flex items-center">
            <div
              className="h-2.5 w-64 rounded-full blur-[1px]"
              style={{
                background: `linear-gradient(90deg, ${meteorVis.color}, ${meteorVis.glow}, transparent)`,
                boxShadow: `0 0 28px 6px ${meteorVis.glow}`,
              }}
            />
            <div
              className="absolute -left-3 h-7 w-7 rounded-full bg-white"
              style={{
                boxShadow: `0 0 32px 14px ${meteorVis.color}, 0 0 70px 26px ${meteorVis.glow}`,
              }}
            />
          </div>

          {/* Center Starburst Explosion */}
          {bursting && (
            <div
              className="animate-starburst pointer-events-none absolute h-72 w-72 rounded-full"
              style={{
                background: `radial-gradient(circle, #ffffff 0%, ${meteorVis.color} 35%, transparent 72%)`,
                boxShadow: `0 0 120px 40px ${meteorVis.glow}`,
              }}
            />
          )}

          <p className="absolute bottom-14 text-xs font-semibold tracking-widest uppercase text-slate-300/80">
            Đang triệu hồi ánh sao...
          </p>
        </div>
      )}

      {/* PHASE 2: CARD-BY-CARD REVEAL */}
      {stage === 'reveal' && (
        <div
          key={currentCard.id}
          className="animate-card-reveal relative z-20 flex w-full max-w-[370px] flex-col items-center px-5 text-center"
        >
          {/* Rotating Celestial Rays Behind Card */}
          <div
            aria-hidden="true"
            className="animate-slow-spin pointer-events-none absolute -z-10 h-80 w-80 rounded-full opacity-45 blur-md"
            style={{
              background: `conic-gradient(from 0deg, transparent, ${cardVis.color}, transparent 30%, ${cardVis.color} 55%, transparent 80%)`,
            }}
          />

          {/* Progress Pill for Multi-Pull */}
          {isMulti && (
            <span className="mb-3 rounded-full border border-white/20 bg-black/50 px-3 py-1 text-[11px] font-bold text-slate-200 tabular-nums">
              Thẻ {cardIndex + 1} / {activeWishReveal.length}
            </span>
          )}

          {/* Reward Display Card */}
          <div
            className="w-full overflow-hidden rounded-3xl border-2 bg-slate-950/90 p-5 shadow-2xl backdrop-blur-xl"
            style={{
              borderColor: cardVis.color,
              boxShadow: `0 0 42px -4px ${cardVis.glow}, inset 0 0 28px -12px ${cardVis.color}`,
            }}
          >
            {/* Rarity Label + Stars */}
            <div className="mb-2 flex flex-col items-center">
              <span
                className="rounded-full px-3 py-0.5 text-[10.5px] font-extrabold uppercase tracking-widest"
                style={{
                  backgroundColor: `${cardVis.color}24`,
                  color: cardVis.color,
                  border: `1px solid ${cardVis.color}66`,
                }}
              >
                {cardVis.label}
              </span>
              <div className="mt-2 flex items-center justify-center gap-1">
                {Array.from({ length: cardVis.stars }).map((_, idx) => (
                  <Star
                    key={idx}
                    className="h-4 w-4 fill-current"
                    style={{ color: cardVis.color }}
                  />
                ))}
              </div>
            </div>

            {/* Artwork / Icon Hero */}
            {currentCard.isZzzTroll ? (
              <div className="relative my-2 flex flex-col items-center">
                <div className="relative h-60 w-52 overflow-hidden rounded-2xl border border-rose-400/50 bg-gradient-to-b from-purple-950/60 via-rose-950/40 to-slate-950">
                  <img
                    src={ELLEN_ADULT_PORTRAIT}
                    alt="Ellen Joe Lệch Rate Zzz"
                    className="h-full w-full object-contain object-top drop-shadow-[0_10px_24px_rgba(251,113,133,0.55)]"
                  />
                  <span className="absolute right-2 top-2 rounded-full bg-purple-500/80 px-2.5 py-0.5 text-xs font-black text-white shadow">
                    Zzz... 💤
                  </span>
                </div>
              </div>
            ) : currentCard.isNetWishToken ? (
              <div className="my-5 flex flex-col items-center">
                <div className="flex h-24 w-24 items-center justify-center rounded-3xl border-2 border-rose-400 bg-gradient-to-br from-rose-500/35 to-amber-400/30 shadow-[0_0_40px_rgba(251,113,133,0.65)]">
                  <Ticket className="h-12 w-12 text-amber-200" />
                </div>
              </div>
            ) : currentCard.rarity === 'net-2h' ? (
              <div className="my-4 flex flex-col items-center">
                <div className="flex h-28 w-28 flex-col items-center justify-center rounded-3xl border-2 border-amber-300 bg-gradient-to-br from-red-600/45 via-rose-500/35 to-amber-400/35 shadow-[0_0_45px_rgba(250,204,21,0.75)]">
                  <Gamepad2 className="h-11 w-11 text-amber-200" />
                  <span className="mt-1 text-sm font-black text-white">120 PHÚT</span>
                </div>
              </div>
            ) : (
              <div className="my-5 flex flex-col items-center">
                <div
                  className="flex h-24 w-24 flex-col items-center justify-center rounded-3xl border-2"
                  style={{
                    borderColor: cardVis.color,
                    background: `${cardVis.color}20`,
                    boxShadow: `0 0 34px -4px ${cardVis.glow}`,
                  }}
                >
                  <Sparkles className="h-8 w-8" style={{ color: cardVis.color }} />
                  <span className="mt-1 tabular-nums text-lg font-black text-white">
                    {currentCard.minutes}p
                  </span>
                </div>
              </div>
            )}

            <h2 className="text-xl font-black tracking-tight text-white">
              {currentCard.name}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              {currentCard.subtitle}
            </p>
          </div>

          <p className="mt-5 animate-pulse text-xs font-semibold text-slate-300">
            {cardIndex + 1 < activeWishReveal.length
              ? 'Chạm màn hình để mở thẻ tiếp theo →'
              : isMulti
                ? 'Chạm để xem tổng kết toàn bộ lượt quay'
                : 'Chạm màn hình để nhận thưởng'}
          </p>
        </div>
      )}

      {/* PHASE 3: MULTI-PULL SUMMARY GRID */}
      {stage === 'summary' && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative z-20 flex max-h-[86dvh] w-full max-w-[400px] flex-col px-4"
        >
          <div className="mb-3 text-center">
            <span className="rounded-full border border-amber-400/40 bg-amber-400/15 px-3 py-1 text-[10.5px] font-extrabold uppercase tracking-widest text-amber-200">
              Tổng kết {activeWishReveal.length} lượt Cầu Nguyện
            </span>
          </div>

          <div className="no-scrollbar grid flex-1 grid-cols-2 gap-2.5 overflow-y-auto pb-3">
            {sortedSummary.map((item) => {
              const vis = RARITY_VISUAL[item.rarity];
              return (
                <div
                  key={item.id}
                  className="flex flex-col items-center rounded-2xl border bg-slate-950/85 p-3 text-center"
                  style={{
                    borderColor: vis.color,
                    boxShadow: `0 0 18px -6px ${vis.glow}`,
                  }}
                >
                  {item.isZzzTroll ? (
                    <img
                      src={ELLEN_ADULT_PORTRAIT}
                      alt="Ellen Joe Zzz"
                      className="mb-1.5 h-16 w-16 rounded-xl object-contain object-top"
                    />
                  ) : item.isNetWishToken ? (
                    <Ticket className="mb-1.5 h-8 w-8 text-rose-400" />
                  ) : item.rarity === 'net-2h' ? (
                    <Gamepad2 className="mb-1.5 h-8 w-8 text-amber-300" />
                  ) : (
                    <span
                      className="mb-1.5 flex h-10 w-10 items-center justify-center rounded-xl text-sm font-black"
                      style={{
                        backgroundColor: `${vis.color}22`,
                        color: vis.color,
                      }}
                    >
                      {item.minutes}p
                    </span>
                  )}
                  <p className="text-xs font-extrabold text-white">{item.name}</p>
                  <span
                    className="mt-0.5 text-[10px] font-bold"
                    style={{ color: vis.color }}
                  >
                    {item.isZzzTroll ? (
                      <span className="inline-flex items-center gap-0.5">
                        <Moon className="h-3 w-3" /> Lệch 50/50
                      </span>
                    ) : (
                      vis.label
                    )}
                  </span>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={clearWishReveal}
            className="theme-btn-primary mt-2 w-full rounded-2xl py-3 text-sm font-extrabold text-slate-950 shadow-lg"
          >
            Nhận toàn bộ vào Túi Vé
          </button>
        </div>
      )}
    </div>
  );
};
