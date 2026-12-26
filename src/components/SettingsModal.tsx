import React, { useState } from 'react';
import {
  AlarmClock,
  Bell,
  Check,
  Copy,
  Download,
  FlaskConical,
  Image as ImageIcon,
  Palette,
  Pin,
  RotateCcw,
  Snowflake,
  Sparkles,
  Ticket,
  Timer,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import type { MascotId } from '../types';
import { useApp } from '../context/AppContext';
import { MASCOTS, MASCOT_QUOTES } from '../data/mascots';
import { APP_THEMES } from '../data/themes';
import { compressImageFile, exportStateJson } from '../utils/storage';

const MASCOT_LIST: MascotId[] = ['furina', 'ellen', 'tsaritsa', 'einstein'];

export const SettingsModal: React.FC = () => {
  const {
    state,
    settingsOpen,
    setSettingsOpen,
    updateSettings,
    setMascotCustomImage,
    setMascotPreset,
    buyAndEquipTheme,
    buyQuote,
    togglePinQuote,
    importBackupJson,
    resetAllData,
    addTestPrimogems,
    addTestNetToken,
    triggerTestExpiration5s,
    triggerTestAlarm,
    pushToast,
  } = useApp();

  const [section, setSection] = useState<'mascot' | 'shop' | 'system'>('mascot');
  const [selectedMascot, setSelectedMascot] = useState<MascotId>('furina');
  const [urlInput, setUrlInput] = useState('');
  const [jsonInput, setJsonInput] = useState('');
  const [notifStatus, setNotifStatus] = useState<string>(() =>
    typeof window !== 'undefined' && 'Notification' in window
      ? Notification.permission
      : 'unsupported'
  );

  if (!settingsOpen) return null;

  const mascotMeta = MASCOTS[selectedMascot];
  const currentCustomUrl = state.settings.customMascotImages[selectedMascot];
  const currentPresetIdx = state.settings.selectedPresetIndex[selectedMascot] ?? 0;

  const handleApplyUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    setMascotCustomImage(selectedMascot, trimmed);
    setUrlInput('');
    pushToast(`Đã cập nhật ảnh URL cho ${mascotMeta.name}`, 'success');
  };

  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 360);
      setMascotCustomImage(selectedMascot, compressed);
      pushToast(`Đã tải ảnh iPhone cho ${mascotMeta.name}`, 'success');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Lỗi tải ảnh', 'warning');
    }
    e.target.value = '';
  };

  const handleDownloadBackup = () => {
    const json = exportStateJson(state);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `focusflow-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('Đã tải xuống tệp sao lưu JSON!', 'success');
  };

  const handleCopyBackup = async () => {
    try {
      await navigator.clipboard.writeText(exportStateJson(state));
      pushToast('Đã sao chép JSON vào bộ nhớ tạm', 'success');
    } catch {
      pushToast('Không thể sao chép tự động, hãy dùng nút Tải tệp JSON', 'warning');
    }
  };

  const handleRestoreText = () => {
    if (!jsonInput.trim()) return;
    try {
      importBackupJson(jsonInput.trim());
      setJsonInput('');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'JSON không hợp lệ', 'warning');
    }
  };

  const handleRestoreFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        importBackupJson(String(reader.result));
      } catch (err) {
        pushToast(err instanceof Error ? err.message : 'File sao lưu không hợp lệ', 'warning');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleRequestNotification = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      pushToast('Trình duyệt chưa hỗ trợ Notification API', 'warning');
      return;
    }
    try {
      const perm = await Notification.requestPermission();
      setNotifStatus(perm);
      pushToast(
        perm === 'granted' ? 'Đã bật thông báo trình duyệt!' : 'Chưa được cấp quyền thông báo',
        perm === 'granted' ? 'success' : 'warning'
      );
    } catch {
      pushToast('Không thể xin quyền thông báo', 'warning');
    }
  };

  const shopQuotes = MASCOT_QUOTES.filter((q) => q.price > 0);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Cài đặt và Cửa hàng FocusFlow"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-md sm:items-center sm:p-4"
    >
      <div className="glass-card-strong flex max-h-[90dvh] w-full max-w-[430px] flex-col rounded-t-3xl sm:rounded-3xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3.5">
          <div>
            <h2 className="text-base font-extrabold text-white">Cài đặt & Cửa hàng ✨</h2>
            <p className="text-[11px] text-slate-400">
              Đang có <strong className="text-sky-300">{state.primogems} ✨</strong> ·{' '}
              <strong className="text-rose-300">{state.netWishTokens} 🎟️</strong>
            </p>
          </div>
          <button
            type="button"
            aria-label="Đóng Cài đặt"
            onClick={() => setSettingsOpen(false)}
            className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Sub-tabs */}
        <div className="grid grid-cols-3 gap-1.5 border-b border-white/8 px-4 py-2.5">
          {[
            { id: 'mascot', label: 'Đổi ảnh Mascot', icon: ImageIcon },
            { id: 'shop', label: 'Khung & Thoại', icon: Palette },
            { id: 'system', label: 'Sao lưu & Test', icon: FlaskConical },
          ].map((t) => {
            const Icon = t.icon;
            const active = section === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSection(t.id as typeof section)}
                className={`flex items-center justify-center gap-1 rounded-xl border py-2 text-[11px] font-bold transition ${
                  active
                    ? 'theme-btn-primary border-transparent text-slate-950'
                    : 'border-white/10 bg-white/5 text-slate-300'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Scrollable Body */}
        <div className="no-scrollbar flex-1 space-y-4 overflow-y-auto p-4 pb-safe">
          {/* SECTION 1: MASCOT SWITCHER & IMAGE UPLOAD */}
          {section === 'mascot' && (
            <>
              <div className="grid grid-cols-4 gap-1.5">
                {MASCOT_LIST.map((mid) => {
                  const m = MASCOTS[mid];
                  const active = selectedMascot === mid;
                  return (
                    <button
                      key={mid}
                      type="button"
                      onClick={() => setSelectedMascot(mid)}
                      className={`rounded-xl border px-1.5 py-2 text-center text-[11px] font-bold transition ${
                        active
                          ? 'border-sky-400 bg-sky-400/20 text-white'
                          : 'border-white/10 bg-white/5 text-slate-400'
                      }`}
                    >
                      {mid === 'tsaritsa'
                        ? 'Băng Thần'
                        : mid === 'einstein'
                          ? 'Einstein'
                          : m.name}
                    </button>
                  );
                })}
              </div>

              <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-3.5">
                <p className="text-xs font-bold text-white">{mascotMeta.name}</p>
                <p className="mb-3 text-[11px] text-slate-400">
                  Phụ trách: {mascotMeta.role}
                </p>

                {/* Preset official stickers */}
                <p className="mb-1.5 text-[11px] font-semibold text-slate-300">
                  Bộ sticker chính chủ có sẵn (chạy offline)
                </p>
                <div className="grid grid-cols-4 gap-2">
                  {mascotMeta.presets.map((preset, idx) => {
                    const isSelected = !currentCustomUrl && currentPresetIdx === idx;
                    return (
                      <button
                        key={preset.src}
                        type="button"
                        onClick={() => setMascotPreset(selectedMascot, idx)}
                        className={`relative overflow-hidden rounded-xl border p-1 transition ${
                          isSelected
                            ? 'border-sky-400 bg-sky-400/20'
                            : 'border-white/10 bg-slate-900/70'
                        }`}
                      >
                        <img
                          src={preset.src}
                          alt={preset.label}
                          className="h-14 w-full rounded-lg object-cover"
                          style={{ objectPosition: preset.objectPosition ?? 'center' }}
                        />
                        {isSelected && (
                          <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-sky-400 text-slate-950">
                            <Check className="h-2.5 w-2.5 stroke-[3]" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Paste direct URL */}
                <div className="mt-3.5">
                  <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                    Hoặc dán link ảnh trực tiếp từ web (PNG/WebP/JPG)
                  </label>
                  <div className="flex gap-1.5">
                    <input
                      type="url"
                      value={urlInput}
                      onChange={(e) => setUrlInput(e.target.value)}
                      placeholder="https://..."
                      className="flex-1 rounded-xl border border-white/15 bg-slate-900 px-3 py-2 text-xs text-white outline-none focus:border-sky-400"
                    />
                    <button
                      type="button"
                      onClick={handleApplyUrl}
                      className="rounded-xl bg-sky-400/25 px-3 py-2 text-xs font-bold text-sky-100"
                    >
                      Dùng
                    </button>
                  </div>
                </div>

                {/* Upload from iPhone gallery */}
                <div className="mt-3 flex items-center gap-2">
                  <label className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-cyan-400/40 bg-cyan-400/15 py-2 text-xs font-bold text-cyan-100">
                    <Upload className="h-3.5 w-3.5" />
                    <span>Chọn ảnh từ thư viện iPhone</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleUploadFile}
                      className="hidden"
                    />
                  </label>
                  {currentCustomUrl && (
                    <button
                      type="button"
                      onClick={() => setMascotCustomImage(selectedMascot, undefined)}
                      className="rounded-xl border border-rose-400/40 bg-rose-500/15 px-3 py-2 text-xs font-bold text-rose-200"
                    >
                      Về gốc
                    </button>
                  )}
                </div>
              </div>

              {/* Expiration Alert Mascot Preference */}
              <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-3">
                <p className="mb-2 text-xs font-bold text-white">
                  Mascot cảnh báo Hết giờ chơi
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'einstein', label: 'Einstein lè lưỡi' },
                    { id: 'furina', label: 'Furina nhắc học' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        updateSettings({
                          expirationMascot: opt.id as 'einstein' | 'furina',
                        })
                      }
                      className={`rounded-xl border py-2 text-xs font-bold ${
                        state.settings.expirationMascot === opt.id
                          ? 'border-sky-400 bg-sky-400/20 text-white'
                          : 'border-white/10 bg-white/5 text-slate-400'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* SECTION 2: COSMETICS SHOP (THEMES & QUOTES DIRECT BUY WITH ✨) */}
          {section === 'shop' && (
            <>
              <div>
                <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-sky-300">
                  Khung viền phát sáng toàn app (80 ✨)
                </h3>
                <div className="space-y-2">
                  {APP_THEMES.map((theme) => {
                    const owned = state.settings.unlockedThemes.includes(theme.id);
                    const equipped = state.settings.activeTheme === theme.id;
                    return (
                      <div
                        key={theme.id}
                        className="flex items-center justify-between gap-2 rounded-2xl border bg-slate-950/65 p-3"
                        style={{
                          borderColor: equipped ? theme.borderStrong : 'rgba(255,255,255,0.1)',
                          boxShadow: equipped ? `0 0 18px -4px ${theme.glow}` : undefined,
                        }}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className="h-8 w-8 shrink-0 rounded-xl border border-white/20"
                            style={{
                              background: `linear-gradient(135deg, ${theme.accent}, ${theme.accent2})`,
                            }}
                          />
                          <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-white">
                              {theme.name}
                            </p>
                            <p className="truncate text-[10.5px] text-slate-400">
                              {theme.subtitle}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => buyAndEquipTheme(theme.id)}
                          className={`shrink-0 rounded-xl px-3 py-1.5 text-[11px] font-extrabold transition active:scale-95 ${
                            equipped
                              ? 'bg-emerald-400/20 text-emerald-200'
                              : owned
                                ? 'bg-white/12 text-white'
                                : state.primogems >= theme.price
                                  ? 'bg-sky-400/25 text-sky-100'
                                  : 'bg-white/5 text-slate-500'
                          }`}
                        >
                          {equipped ? 'Đang dùng' : owned ? 'Trang bị' : `Đổi ${theme.price} ✨`}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-cyan-300">
                  Câu thoại động viên Mascot (40 ✨/câu)
                </h3>
                <div className="space-y-2">
                  {shopQuotes.map((q) => {
                    const owned = state.settings.unlockedQuotes.includes(q.id);
                    const pinned = state.settings.pinnedQuotes[q.mascotId] === q.id;
                    const mascot = MASCOTS[q.mascotId];
                    return (
                      <div
                        key={q.id}
                        className="rounded-2xl border border-white/10 bg-slate-950/60 p-3"
                      >
                        <div className="mb-1 flex items-center justify-between gap-2">
                          <span
                            className="text-[11px] font-bold"
                            style={{ color: mascot.accent }}
                          >
                            {mascot.name}
                          </span>
                          {owned ? (
                            <button
                              type="button"
                              onClick={() => togglePinQuote(q.mascotId, q.id)}
                              className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[10.5px] font-bold ${
                                pinned
                                  ? 'bg-amber-400/25 text-amber-200'
                                  : 'bg-white/10 text-slate-300'
                              }`}
                            >
                              <Pin className="h-3 w-3" />
                              {pinned ? 'Đang ghim' : 'Ghim câu này'}
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => buyQuote(q.id)}
                              className={`rounded-lg px-2.5 py-1 text-[10.5px] font-extrabold ${
                                state.primogems >= q.price
                                  ? 'bg-sky-400/25 text-sky-100'
                                  : 'bg-white/5 text-slate-500'
                              }`}
                            >
                              Mở khóa {q.price} ✨
                            </button>
                          )}
                        </div>
                        <p className="text-xs leading-relaxed text-slate-200">“{q.text}”</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {/* SECTION 3: SYSTEM, BACKUP & TEST MODE */}
          {section === 'system' && (
            <>
              {/* Visual & Sound Toggles */}
              <div className="space-y-2 rounded-2xl border border-white/10 bg-slate-950/60 p-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-semibold text-white">
                    <Snowflake className="h-4 w-4 text-cyan-300" />
                    <span>Hiệu ứng tuyết rơi nền (tắt để tiết kiệm pin)</span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateSettings({ particlesEnabled: !state.settings.particlesEnabled })
                    }
                    className={`relative h-6 w-11 rounded-full transition ${
                      state.settings.particlesEnabled ? 'bg-sky-400' : 'bg-slate-700'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${
                        state.settings.particlesEnabled ? 'left-5.5' : 'left-0.5'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between border-t border-white/8 pt-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-white">
                    <Volume2 className="h-4 w-4 text-sky-300" />
                    <span>Âm thanh hiệu ứng Web Audio</span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateSettings({ soundEnabled: !state.settings.soundEnabled })
                    }
                    className={`relative h-6 w-11 rounded-full transition ${
                      state.settings.soundEnabled ? 'bg-sky-400' : 'bg-slate-700'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${
                        state.settings.soundEnabled ? 'left-5.5' : 'left-0.5'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between border-t border-white/8 pt-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-white">
                    <Bell className="h-4 w-4 text-amber-300" />
                    <span>Thông báo hết giờ ({notifStatus})</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleRequestNotification}
                    className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-bold text-sky-200"
                  >
                    Cấp quyền
                  </button>
                </div>
              </div>

              {/* TEST MODE */}
              <div className="rounded-2xl border border-amber-400/35 bg-amber-400/8 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-200">
                      <FlaskConical className="h-4 w-4" />
                      <span>Chế độ Test (Tua nhanh 5p → 5s)</span>
                    </div>
                    <p className="mt-0.5 text-[10.5px] text-slate-300">
                      Học Sâu rơi ✨ mỗi 5s (Bonus sau 15s), Pomodoro 10s, Vé chơi đếm bằng giây.
                    </p>
                  </div>
                  <button
                    type="button"
                    id="toggle-test-mode"
                    onClick={() =>
                      updateSettings({ testMode: !state.settings.testMode })
                    }
                    className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                      state.settings.testMode ? 'bg-amber-400' : 'bg-slate-700'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${
                        state.settings.testMode ? 'left-5.5' : 'left-0.5'
                      }`}
                    />
                  </button>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => addTestPrimogems(160)}
                    className="flex items-center justify-center gap-1 rounded-xl border border-amber-400/35 bg-amber-400/15 py-2 text-[11px] font-bold text-amber-100 active:scale-95"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    +160 ✨ (1 lượt)
                  </button>
                  <button
                    type="button"
                    onClick={() => addTestPrimogems(1600)}
                    className="flex items-center justify-center gap-1 rounded-xl border border-amber-400/35 bg-amber-400/15 py-2 text-[11px] font-bold text-amber-100 active:scale-95"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    +1600 ✨ (x10)
                  </button>
                  <button
                    type="button"
                    onClick={() => addTestNetToken(1)}
                    className="flex items-center justify-center gap-1 rounded-xl border border-rose-400/40 bg-rose-500/15 py-2 text-[11px] font-bold text-rose-100 active:scale-95"
                  >
                    <Ticket className="h-3.5 w-3.5" />
                    +1 🎟️ Vé Net
                  </button>
                  <button
                    type="button"
                    onClick={triggerTestExpiration5s}
                    className="flex items-center justify-center gap-1 rounded-xl border border-sky-400/35 bg-sky-400/15 py-2 text-[11px] font-bold text-sky-100 active:scale-95"
                  >
                    <Timer className="h-3.5 w-3.5" />
                    Test hết giờ (5s)
                  </button>
                  <button
                    type="button"
                    onClick={triggerTestAlarm}
                    className="col-span-2 flex items-center justify-center gap-1 rounded-xl border border-cyan-400/35 bg-cyan-400/15 py-2 text-[11px] font-bold text-cyan-100 active:scale-95"
                  >
                    <AlarmClock className="h-3.5 w-3.5" />
                    Test Báo thức đầu giường ngay
                  </button>
                </div>
              </div>

              {/* JSON BACKUP / RESTORE */}
              <div className="space-y-2.5 rounded-2xl border border-white/10 bg-slate-950/60 p-3.5">
                <p className="text-xs font-bold text-white">
                  Sao lưu / Khôi phục dữ liệu (JSON)
                </p>
                <p className="text-[11px] text-slate-400">
                  Xuất file phòng trường hợp iOS Safari tự dọn cache.
                </p>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadBackup}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-sky-400/35 bg-sky-400/15 py-2 text-xs font-bold text-sky-100"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Tải file JSON
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyBackup}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-white/8 py-2 text-xs font-bold text-slate-200"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Sao chép JSON
                  </button>
                </div>

                <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-emerald-400/35 bg-emerald-500/15 py-2 text-xs font-bold text-emerald-100">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Chọn file JSON để khôi phục</span>
                  <input
                    type="file"
                    accept="application/json,.json"
                    onChange={handleRestoreFile}
                    className="hidden"
                  />
                </label>

                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={jsonInput}
                    onChange={(e) => setJsonInput(e.target.value)}
                    placeholder="Hoặc dán chuỗi JSON vào đây..."
                    className="flex-1 rounded-xl border border-white/12 bg-slate-900 px-3 py-2 text-xs text-white outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleRestoreText}
                    className="rounded-xl bg-emerald-400/25 px-3 py-2 text-xs font-bold text-emerald-100"
                  >
                    Nạp
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('Đặt lại toàn bộ dữ liệu FocusFlow về mặc định?')) {
                      resetAllData();
                    }
                  }}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 py-2 text-xs font-bold text-rose-300"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Đặt lại dữ liệu mẫu
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
