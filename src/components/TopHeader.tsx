import React from 'react';
import { Settings, Sparkles, Ticket, Volume2, VolumeX, FlaskConical } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const TopHeader: React.FC = () => {
  const { state, setSettingsOpen, updateSettings, setActiveTab } = useApp();

  return (
    <header className="glass-bar pt-safe relative z-30 shrink-0 border-b px-4 pb-2.5">
      <div className="flex items-center justify-between gap-2">
        {/* Brand Title */}
        <div className="flex items-center gap-2.5">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-xl border text-sky-300 shadow-inner"
            style={{
              background:
                'linear-gradient(135deg, rgba(56,189,248,0.22), rgba(99,102,241,0.28))',
              borderColor: 'var(--theme-border-strong)',
              boxShadow: '0 0 16px -4px var(--theme-glow)',
            }}
          >
            <Sparkles className="h-4.5 w-4.5" style={{ color: 'var(--theme-accent)' }} />
          </div>
          <div className="leading-tight">
            <div className="flex items-center gap-1.5">
              <h1 className="text-[16px] font-extrabold tracking-tight text-white">
                FocusFlow
              </h1>
              {state.settings.testMode && (
                <span className="inline-flex items-center gap-0.5 rounded-full border border-amber-400/40 bg-amber-400/15 px-1.5 py-0.5 text-[9.5px] font-bold uppercase tracking-wider text-amber-300">
                  <FlaskConical className="h-2.5 w-2.5" />
                  Test
                </span>
              )}
            </div>
            <p className="text-[10.5px] text-slate-400">Cryo · Hydro Study PWA</p>
          </div>
        </div>

        {/* Right Controls: Primogem Counter + Net Tokens + Sound + Settings */}
        <div className="flex items-center gap-1.5">
          {state.netWishTokens > 0 && (
            <button
              type="button"
              onClick={() => setActiveTab('wish')}
              title="Vé Quay Chơi Net (dùng cho Banner 2)"
              className="flex items-center gap-1 rounded-full border border-rose-400/45 bg-rose-500/15 px-2 py-1 text-xs font-bold text-rose-200 tabular-nums transition active:scale-95"
            >
              <Ticket className="h-3.5 w-3.5 text-rose-400" />
              <span>{state.netWishTokens}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setActiveTab('wish')}
            title="Nguyên Thạch hiện có"
            className="flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold text-sky-100 tabular-nums shadow-sm transition active:scale-95"
            style={{
              background:
                'linear-gradient(135deg, rgba(56,189,248,0.18), rgba(99,102,241,0.22))',
              borderColor: 'var(--theme-border-strong)',
            }}
          >
            <span className="text-[13px] leading-none">✨</span>
            <span>{state.primogems.toLocaleString('vi-VN')}</span>
          </button>

          <button
            type="button"
            onClick={() => updateSettings({ soundEnabled: !state.settings.soundEnabled })}
            aria-label={state.settings.soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition active:scale-95"
          >
            {state.settings.soundEnabled ? (
              <Volume2 className="h-4 w-4 text-sky-300" />
            ) : (
              <VolumeX className="h-4 w-4 text-slate-500" />
            )}
          </button>

          <button
            type="button"
            id="btn-open-settings"
            onClick={() => setSettingsOpen(true)}
            aria-label="Mở Cài đặt"
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-200 transition active:scale-95"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
