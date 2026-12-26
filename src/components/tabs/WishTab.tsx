import React, { useState } from 'react';
import {
  CalendarPlus,
  ChevronDown,
  ChevronUp,
  Gamepad2,
  History,
  Info,
  Lock,
  Moon,
  Sparkles,
  StopCircle,
  Ticket,
  Trophy,
  X,
} from 'lucide-react';
import type { TicketKind } from '../../types';
import { useApp } from '../../context/AppContext';
import {
  BANNER1_RATES_INFO,
  HARD_PITY_AT,
  RARITY_VISUAL,
  SOFT_PITY_START,
  TICKET_CATALOG,
} from '../../data/gacha';
import { ELLEN_ADULT_PORTRAIT, ELLEN_ADULT_RECORD } from '../../data/mascots';
import { formatHHMMSS } from '../../utils/time';
import { openGoogleCalendar } from '../../utils/calendar';

const TICKET_ORDER: TicketKind[] = [
  '120m-net',
  '55m',
  '30m',
  '25m',
  '20m',
  '15m',
  '10m',
];

export const WishTab: React.FC = () => {
  const {
    state,
    nowMs,
    pullBanner1,
    pullBanner2Net,
    activatePlayTicket,
    endPlayTicketEarly,
    setSettingsOpen,
  } = useApp();

  const [banner, setBanner] = useState<'play-tickets' | 'net-zzz'>('play-tickets');
  const [showRates, setShowRates] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showZzzGallery, setShowZzzGallery] = useState(false);
  const [confirmEarlyStop, setConfirmEarlyStop] = useState(false);

  const activeTicketRemainingSec = state.activeTicket
    ? Math.max(0, Math.ceil((state.activeTicket.endTimestamp - nowMs) / 1000))
    : 0;

  const totalOwnedTickets = Object.values(state.tickets).reduce((a, b) => a + b, 0);

  return (
    <div className="space-y-3.5 pb-4">
      {/* Banner Switcher (2 Banners) */}
      <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-white/10 bg-slate-950/75 p-1">
        <button
          type="button"
          id="btn-banner-1"
          onClick={() => setBanner('play-tickets')}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
            banner === 'play-tickets'
              ? 'theme-btn-primary text-slate-950'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>Vé Thời Gian</span>
        </button>
        <button
          type="button"
          id="btn-banner-2"
          onClick={() => setBanner('net-zzz')}
          className={`relative flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
            banner === 'net-zzz'
              ? 'bg-gradient-to-r from-rose-500 to-amber-400 text-slate-950 shadow-lg shadow-rose-500/30'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Ticket className="h-3.5 w-3.5" />
          <span>Net 2H / Zzz</span>
          {state.netWishTokens > 0 && (
            <span className="rounded-full bg-slate-950/80 px-1.5 py-0.2 text-[10px] font-extrabold text-rose-300">
              {state.netWishTokens}
            </span>
          )}
        </button>
      </div>

      {/* BANNER 1: VÉ THỜI GIAN CHƠI */}
      {banner === 'play-tickets' ? (
        <section className="glass-card-strong relative overflow-hidden rounded-3xl p-4">
          {/* Decorative cosmic gradient */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-sky-400/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-12 -left-10 h-40 w-40 rounded-full bg-indigo-500/20 blur-3xl"
          />

          <div className="relative flex items-start justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full border border-sky-400/40 bg-sky-400/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-sky-200">
                Banner 1 · Cầu Nguyện Vé Chơi
              </span>
              <h2 className="mt-1.5 text-lg font-extrabold tracking-tight text-white">
                Ánh Sao Giải Trí
              </h2>
              <p className="mt-0.5 text-xs text-slate-300">
                160 ✨ / lần · Có <strong className="text-rose-300">5%</strong> rơi{' '}
                <strong className="text-rose-200">🎟️ Vé Quay Net</strong>!
              </p>
            </div>
            <img
              src="./mascots/furina-sticker-3.webp"
              alt="Furina Cầu Nguyện"
              className="h-16 w-16 shrink-0 object-contain drop-shadow-[0_4px_14px_rgba(56,189,248,0.45)]"
            />
          </div>

          {/* Pity Progress Bar */}
          <div className="relative mt-3 rounded-2xl border border-white/10 bg-slate-950/60 p-2.5">
            <div className="mb-1 flex items-center justify-between text-[11px]">
              <span className="text-slate-300">
                Bảo hiểm Vàng/Đỏ/Vé Net{' '}
                {state.pityCount >= SOFT_PITY_START && (
                  <span className="ml-1 font-bold text-amber-300">(Soft Pity!)</span>
                )}
              </span>
              <span className="font-extrabold text-amber-300 tabular-nums">
                {state.pityCount} / {HARD_PITY_AT}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-900">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-400 via-purple-400 to-amber-300 transition-all"
                style={{ width: `${Math.min(100, (state.pityCount / HARD_PITY_AT) * 100)}%` }}
              />
            </div>
          </div>

          {/* Pull Buttons: x1 primary + x5 / x10 fast pulls */}
          <div className="relative mt-3.5 space-y-2">
            <button
              type="button"
              id="btn-wish-x1"
              disabled={state.primogems < 160}
              onClick={() => pullBanner1(1)}
              className={`flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-extrabold transition active:scale-[0.98] ${
                state.primogems >= 160
                  ? 'theme-btn-primary text-slate-950 shadow-lg'
                  : 'cursor-not-allowed border border-white/10 bg-slate-900/70 text-slate-500'
              }`}
            >
              {state.primogems < 160 ? (
                <Lock className="h-4 w-4" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              <span>Cầu Nguyện x1 (160 ✨)</span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={state.primogems < 800}
                onClick={() => pullBanner1(5)}
                className={`whitespace-nowrap rounded-xl border px-2 py-2 text-[11.5px] font-bold transition active:scale-[0.98] ${
                  state.primogems >= 800
                    ? 'border-purple-400/50 bg-purple-500/20 text-purple-100'
                    : 'cursor-not-allowed border-white/8 bg-slate-950/50 text-slate-500'
                }`}
              >
                Quay x5 (800 ✨)
              </button>
              <button
                type="button"
                disabled={state.primogems < 1600}
                onClick={() => pullBanner1(10)}
                className={`whitespace-nowrap rounded-xl border px-2 py-2 text-[11.5px] font-bold transition active:scale-[0.98] ${
                  state.primogems >= 1600
                    ? 'border-amber-400/55 bg-amber-400/20 text-amber-100'
                    : 'cursor-not-allowed border-white/8 bg-slate-950/50 text-slate-500'
                }`}
              >
                Quay x10 (1600 ✨)
              </button>
            </div>
          </div>

          {/* Rates + History + Cosmetics Shop shortcuts */}
          <div className="relative mt-3 flex items-center justify-between gap-2 border-t border-white/8 pt-2.5 text-[11px]">
            <button
              type="button"
              onClick={() => setShowRates((v) => !v)}
              className="inline-flex items-center gap-1 font-semibold text-sky-300"
            >
              <Info className="h-3.5 w-3.5" />
              <span>Tỷ lệ rơi</span>
              {showRates ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
            </button>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="font-semibold text-cyan-200 underline decoration-cyan-400/40 underline-offset-2"
            >
              Đổi Khung & Câu thoại ✨
            </button>
            <button
              type="button"
              onClick={() => setShowHistory(true)}
              className="inline-flex items-center gap-1 font-semibold text-slate-300"
            >
              <History className="h-3.5 w-3.5" />
              <span>Lịch sử</span>
            </button>
          </div>

          {showRates && (
            <div className="mt-2.5 space-y-1.5 rounded-2xl border border-white/10 bg-slate-950/70 p-3 text-[11.5px]">
              {BANNER1_RATES_INFO.map((item) => (
                <div key={item.label} className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{
                        backgroundColor: item.color,
                        boxShadow: `0 0 8px ${item.color}`,
                      }}
                    />
                    <span className="text-slate-200">{item.label}</span>
                  </div>
                  <span className="font-bold text-slate-300 tabular-nums">{item.rate}</span>
                </div>
              ))}
              <p className="pt-1 text-[10.5px] text-slate-400">
                * Soft Pity tăng mạnh từ lượt 11 không ra Vàng/Đỏ/Vé Net, chắc chắn nổ ở lượt 15.
              </p>
            </div>
          )}
        </section>
      ) : (
        /* BANNER 2: NET 2 TIẾNG / ZZZ (50/50 ELLEN JOE ADULT) */
        <section className="glass-card-strong relative overflow-hidden rounded-3xl border-rose-400/45 p-4">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-6 -top-8 h-52 w-52 rounded-full bg-rose-500/25 blur-3xl"
          />

          <div className="relative flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <span className="inline-flex items-center gap-1 rounded-full border border-rose-400/50 bg-rose-500/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-rose-200">
                Banner 2 · 50 / 50 Đặc Biệt
              </span>
              <h2 className="mt-1.5 text-lg font-extrabold leading-tight text-white">
                Net 2 Tiếng hay Zzz?
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                Dùng <strong className="text-rose-300">1 🎟️ Vé Quay Net</strong> (rơi 5% từ Banner 1):
              </p>
              <div className="mt-2 space-y-1.5 text-[11.5px]">
                <div className="flex items-start gap-1.5 font-bold text-amber-300">
                  <span className="shrink-0 whitespace-nowrap">🔥 50%</span>
                  <span>Vé Chơi Net 2 tiếng (120 phút)</span>
                </div>
                <div className="flex items-start gap-1.5 font-bold text-purple-300">
                  <span className="shrink-0 whitespace-nowrap">💤 50%</span>
                  <span>Lệch rate Zzz (Ellen Joe đuổi đi ngủ)</span>
                </div>
              </div>
            </div>

            {/* Official Full-Grown In-Game Ellen Joe Portrait */}
            <div className="relative h-36 w-28 shrink-0 overflow-hidden rounded-2xl border border-rose-400/40 bg-gradient-to-b from-rose-950/60 to-slate-950/90">
              <img
                src={ELLEN_ADULT_PORTRAIT}
                alt="Ellen Joe trưởng thành"
                className="h-full w-full object-contain object-top drop-shadow-[0_6px_16px_rgba(251,113,133,0.45)]"
              />
            </div>
          </div>

          {/* Owned Net Tokens & Zzz Trophy counter */}
          <div className="relative mt-3 flex items-center justify-between rounded-2xl border border-white/10 bg-slate-950/65 px-3 py-2 text-xs">
            <div className="flex items-center gap-1.5 font-bold text-rose-200">
              <Ticket className="h-4 w-4 text-rose-400" />
              <span>Vé Quay Net hiện có:</span>
              <span className="tabular-nums text-sm text-white">{state.netWishTokens}</span>
            </div>
            <button
              type="button"
              onClick={() => setShowZzzGallery(true)}
              className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-purple-400/35 bg-purple-500/15 px-2 py-1 text-[11px] font-bold text-purple-200"
            >
              <Trophy className="h-3 w-3 text-amber-300" />
              <span>Zzz: {state.zzzTrophyCount}</span>
            </button>
          </div>

          {/* Pull buttons */}
          <div className="relative mt-3 flex gap-2">
            <button
              type="button"
              id="btn-wish-net-x1"
              disabled={state.netWishTokens < 1}
              onClick={() => pullBanner2Net(1)}
              className={`flex flex-1 items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-extrabold transition active:scale-[0.98] ${
                state.netWishTokens >= 1
                  ? 'bg-gradient-to-r from-rose-500 via-red-500 to-amber-400 text-slate-950 shadow-lg shadow-rose-500/30'
                  : 'cursor-not-allowed border border-white/10 bg-slate-900/70 text-slate-500'
              }`}
            >
              {state.netWishTokens < 1 ? (
                <Lock className="h-4 w-4" />
              ) : (
                <Ticket className="h-4 w-4" />
              )}
              <span>Quay 50/50 (1 🎟️)</span>
            </button>

            {state.netWishTokens >= 5 && (
              <button
                type="button"
                onClick={() => pullBanner2Net(5)}
                className="rounded-2xl border border-amber-400/60 bg-amber-400/20 px-4 py-3 text-xs font-extrabold text-amber-100 transition active:scale-95"
              >
                x5 (5 🎟️)
              </button>
            )}
          </div>

          <div className="mt-2.5 flex justify-end">
            <button
              type="button"
              onClick={() => setShowHistory(true)}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-300"
            >
              <History className="h-3.5 w-3.5" />
              <span>Xem Lịch sử Cầu Nguyện</span>
            </button>
          </div>
        </section>
      )}

      {/* ACTIVE FREE TIME TICKET COUNTDOWN CARD */}
      {state.activeTicket && (
        <section className="glass-card-strong relative overflow-hidden rounded-3xl border-rose-400/60 bg-gradient-to-br from-rose-950/50 to-slate-950/85 p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-500/25 text-rose-300">
                <Gamepad2 className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-rose-300">
                  Đồng hồ Vé Chơi đang chạy
                </p>
                <p className="text-[11px] text-slate-300">
                  Đã ghép: {state.activeTicket.labels.join(' + ')}
                  {state.activeTicket.isTestSpeed ? ' · (Tốc độ Test)' : ''}
                </p>
              </div>
            </div>
            <span className="shrink-0 whitespace-nowrap rounded-full bg-rose-500/20 px-2 py-0.5 text-[10px] font-bold text-rose-200">
              Lưu timestamp
            </span>
          </div>

          <div className="my-3 text-center">
            <div className="tabular-nums text-5xl font-extrabold tracking-tight text-white drop-shadow-[0_0_20px_rgba(251,113,133,0.45)]">
              {formatHHMMSS(activeTicketRemainingSec)}
            </div>
            <p className="mt-1 text-[11px] text-slate-400">
              Hết giờ lúc{' '}
              {new Date(state.activeTicket.endTimestamp).toLocaleTimeString('vi-VN', {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
              })}{' '}
              · Có thể dùng thêm vé để cộng dồn!
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() =>
                openGoogleCalendar({
                  title: '⏰ Hết giờ chơi! Quay lại bàn học thôi!',
                  startDate: new Date(state.activeTicket!.endTimestamp),
                  durationMinutes: 15,
                  details: `Nhắc hết giờ Vé Chơi (${state.activeTicket!.totalMinutes} phút) từ FocusFlow`,
                })
              }
              className="flex items-center justify-center gap-1.5 rounded-xl border border-sky-400/40 bg-sky-400/15 py-2.5 text-[11.5px] font-bold text-sky-100 transition active:scale-95"
            >
              <CalendarPlus className="h-3.5 w-3.5" />
              <span>Nhắc Lịch Google</span>
            </button>

            {!confirmEarlyStop ? (
              <button
                type="button"
                onClick={() => setConfirmEarlyStop(true)}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/8 py-2.5 text-[11.5px] font-bold text-slate-200 transition active:scale-95"
              >
                <StopCircle className="h-3.5 w-3.5 text-emerald-300" />
                <span>Quay lại học sớm</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  endPlayTicketEarly();
                  setConfirmEarlyStop(false);
                }}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-400/60 bg-emerald-500/25 py-2.5 text-[11.5px] font-extrabold text-emerald-100 transition active:scale-95"
              >
                <span>Xác nhận dừng vé</span>
              </button>
            )}
          </div>
        </section>
      )}

      {/* TÚI VÉ CHƠI (TICKET INVENTORY) */}
      <section className="glass-card rounded-3xl p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-white">Túi Vé Chơi</h3>
            <p className="text-[11px] text-slate-400">
              Bấm “Dùng vé” để bắt đầu hoặc cộng dồn vào đồng hồ đang chạy
            </p>
          </div>
          <span className="shrink-0 whitespace-nowrap rounded-full border border-white/12 bg-white/5 px-2.5 py-0.5 text-xs font-bold text-sky-200 tabular-nums">
            {totalOwnedTickets} vé
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {[...TICKET_ORDER]
            .sort((a, b) => Number((state.tickets[b] ?? 0) > 0) - Number((state.tickets[a] ?? 0) > 0))
            .map((kind) => {
            const meta = TICKET_CATALOG[kind];
            const qty = state.tickets[kind] ?? 0;
            const isNet2h = kind === '120m-net';

            return (
              <div
                key={kind}
                className={`relative flex flex-col justify-between rounded-2xl border p-3 transition ${
                  isNet2h ? 'col-span-2' : ''
                } ${qty > 0 ? '' : 'opacity-45'}`}
                style={{
                  background: qty > 0 ? meta.bgTint : 'rgba(15, 23, 42, 0.45)',
                  borderColor: qty > 0 ? meta.borderTint : 'rgba(255, 255, 255, 0.08)',
                }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span
                      className="inline-block rounded-full px-2 py-0.5 text-[9.5px] font-extrabold uppercase tracking-wider"
                      style={{
                        backgroundColor: `${meta.color}22`,
                        color: meta.color,
                      }}
                    >
                      {meta.badge}
                    </span>
                    <p className="mt-1 text-xs font-extrabold text-white">{meta.label}</p>
                  </div>
                  <span
                    className="rounded-xl border px-2 py-0.5 text-xs font-extrabold tabular-nums"
                    style={{
                      borderColor: `${meta.color}55`,
                      color: meta.color,
                      background: 'rgba(6, 8, 18, 0.65)',
                    }}
                  >
                    x{qty}
                  </span>
                </div>

                <button
                  type="button"
                  disabled={qty <= 0}
                  onClick={() => activatePlayTicket(kind)}
                  className={`mt-2.5 w-full rounded-xl py-1.5 text-[11.5px] font-bold transition active:scale-95 ${
                    qty > 0
                      ? 'bg-white/15 text-white hover:bg-white/25'
                      : 'cursor-not-allowed bg-white/5 text-slate-500'
                  }`}
                >
                  {state.activeTicket ? '+ Cộng dồn vé' : 'Dùng vé'}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Wish History Modal */}
      {showHistory && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-3 backdrop-blur-sm sm:items-center">
          <div className="glass-card-strong flex max-h-[80dvh] w-full max-w-[400px] flex-col rounded-3xl p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Lịch sử Cầu Nguyện</h3>
              <button
                type="button"
                onClick={() => setShowHistory(false)}
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="no-scrollbar flex-1 space-y-2 overflow-y-auto">
              {state.wishHistory.length === 0 ? (
                <p className="py-10 text-center text-xs text-slate-400">
                  Chưa có lượt Cầu Nguyện nào. Hãy thử vận may ngay!
                </p>
              ) : (
                state.wishHistory.map((item) => {
                  const vis = RARITY_VISUAL[item.rarity];
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 rounded-2xl border border-white/10 bg-slate-950/65 px-3 py-2.5"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="h-3 w-3 shrink-0 rounded-full"
                          style={{
                            backgroundColor: vis.color,
                            boxShadow: `0 0 10px ${vis.color}`,
                          }}
                        />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-white">{item.name}</p>
                          <p className="text-[10.5px] text-slate-400">
                            {item.banner === 'net-zzz' ? 'Banner Net/Zzz' : 'Banner Vé Chơi'} ·{' '}
                            {vis.label}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 text-[10.5px] text-slate-400 tabular-nums">
                        {new Date(item.timestamp).toLocaleTimeString('vi-VN', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* Ellen Joe Zzz Commemorative Collection Modal */}
      {showZzzGallery && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
          <div className="glass-card-strong w-full max-w-[380px] rounded-3xl border-rose-400/50 p-4 text-center">
            <div className="mb-2 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-200">
                <Moon className="h-4 w-4 text-rose-400" />
                Bộ sưu tập Lệch Rate Ellen Joe Zzz
              </span>
              <button
                type="button"
                onClick={() => setShowZzzGallery(false)}
                className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/10 text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <img
              src={ELLEN_ADULT_RECORD}
              alt="Ellen Joe Agent Record"
              className="mx-auto my-2 h-56 w-56 rounded-2xl border border-rose-400/35 object-cover shadow-xl"
            />
            <p className="text-sm font-extrabold text-white">
              Số lần bị Ellen Joe đuổi đi ngủ:{' '}
              <span className="text-rose-400">{state.zzzTrophyCount} lần</span>
            </p>
            <p className="mt-1 text-xs text-slate-400">
              “Phiền phức thật đấy... Lệch 50/50 rồi thì cất máy đi ngủ sớm cho khỏe nhé.”
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
