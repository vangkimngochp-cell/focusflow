import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { SnowParticles } from './components/SnowParticles';
import { TopHeader } from './components/TopHeader';
import { BottomTabBar } from './components/BottomTabBar';
import { SettingsModal } from './components/SettingsModal';
import { GachaOverlay } from './components/GachaOverlay';
import { ExpirationModal } from './components/ExpirationModal';
import { BedsideMode } from './components/BedsideMode';
import { OverviewTab } from './components/tabs/OverviewTab';
import { StudyTab } from './components/tabs/StudyTab';
import { WishTab } from './components/tabs/WishTab';
import { SleepTab } from './components/tabs/SleepTab';
import { HabitsTab } from './components/tabs/HabitsTab';

const FocusFlowShell: React.FC = () => {
  const { activeTab, toasts } = useApp();

  return (
    <div className="app-shell">
      <SnowParticles />

      <TopHeader />

      {/* Toast Notifications */}
      {toasts.length > 0 && (
        <div className="pointer-events-none fixed left-1/2 top-20 z-[60] flex w-full max-w-[390px] -translate-x-1/2 flex-col items-center gap-1.5 px-4">
          {toasts.map((t) => (
            <div
              key={t.id}
              className={`rounded-2xl border px-3.5 py-2 text-center text-xs font-bold shadow-xl backdrop-blur-xl ${
                t.tone === 'success'
                  ? 'border-emerald-400/50 bg-emerald-950/90 text-emerald-100'
                  : t.tone === 'warning'
                    ? 'border-amber-400/50 bg-amber-950/90 text-amber-100'
                    : 'border-sky-400/50 bg-slate-900/90 text-sky-100'
              }`}
            >
              {t.text}
            </div>
          ))}
        </div>
      )}

      {/* Main Scrollable Viewport */}
      <main className="no-scrollbar relative z-10 flex-1 overflow-y-auto px-3.5 pt-3.5">
        {activeTab === 'overview' && <OverviewTab />}
        {activeTab === 'study' && <StudyTab />}
        {activeTab === 'wish' && <WishTab />}
        {activeTab === 'sleep' && <SleepTab />}
        {activeTab === 'habits' && <HabitsTab />}
      </main>

      <BottomTabBar />

      {/* Overlays & Modals */}
      <SettingsModal />
      <GachaOverlay />
      <ExpirationModal />
      <BedsideMode />
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <FocusFlowShell />
    </AppProvider>
  );
}

export default App;
