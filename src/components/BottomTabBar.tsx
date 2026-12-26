import React from 'react';
import { BookOpen, Flame, LayoutGrid, MoonStar, Sparkles } from 'lucide-react';
import type { TabId } from '../types';
import { useApp } from '../context/AppContext';

const TABS: { id: TabId; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'overview', label: 'Tổng quan', icon: LayoutGrid },
  { id: 'study', label: 'Học tập', icon: BookOpen },
  { id: 'wish', label: 'Cầu Nguyện', icon: Sparkles },
  { id: 'sleep', label: 'Giấc ngủ', icon: MoonStar },
  { id: 'habits', label: 'Thói quen', icon: Flame },
];

export const BottomTabBar: React.FC = () => {
  const { activeTab, setActiveTab, state, deepStudy, pomodoro } = useApp();
  const hasStudyRunning = deepStudy.isRunning || pomodoro.isRunning;
  const hasTicketRunning = Boolean(state.activeTicket);

  return (
    <nav
      aria-label="Điều hướng chính"
      className="glass-bar pb-safe relative z-30 shrink-0 border-t px-1.5 pt-1.5"
    >
      <div className="grid grid-cols-5 gap-0.5">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          const showDot =
            (tab.id === 'study' && hasStudyRunning) ||
            (tab.id === 'wish' && hasTicketRunning);

          return (
            <button
              key={tab.id}
              id={`tab-${tab.id}`}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 transition-all active:scale-95 ${
                isActive ? 'text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {isActive && (
                <span
                  className="absolute inset-x-2 top-0.5 h-0.5 rounded-full"
                  style={{
                    background: 'linear-gradient(90deg, var(--theme-accent), var(--theme-accent-2))',
                    boxShadow: '0 0 10px var(--theme-accent)',
                  }}
                />
              )}
              <span className="relative">
                <Icon
                  className={`h-5 w-5 transition-transform ${isActive ? 'scale-105' : ''}`}
                />
                {showDot && (
                  <span className="absolute -right-1 -top-0.5 h-2 w-2 rounded-full bg-rose-400 shadow-[0_0_8px_#fb7185] animate-pulse" />
                )}
              </span>
              <span
                className={`text-[10.5px] leading-tight ${
                  isActive ? 'font-bold' : 'font-medium'
                }`}
                style={isActive ? { color: 'var(--theme-accent)' } : undefined}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
