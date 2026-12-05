import { useEffect, useRef, useState } from 'react';
import { BookOpen, Hammer, Lock, Swords } from 'lucide-react';
import type { GameState } from '../types/game';

export type BottomTabId = 'craft' | 'expedition' | 'log';

interface BottomTabBarProps {
  activeBottomTab: BottomTabId;
  onSelectBottomTab: (tab: BottomTabId) => void;
  state: GameState;
}

export function BottomTabBar({
  activeBottomTab,
  onSelectBottomTab,
  state,
}: BottomTabBarProps) {
  const [lastSeenLogId, setLastSeenLogId] = useState<string | null>(() => state.logs[0]?.id ?? null);
  const [flashing, setFlashing] = useState(false);
  const prevNormalAtRef = useRef(state.lastNormalLogAt);

  useEffect(() => {
    if (activeBottomTab === 'log' && state.logs[0]) {
      setLastSeenLogId(state.logs[0].id);
      setFlashing(false);
    }
  }, [activeBottomTab, state.logs]);

  useEffect(() => {
    if (
      state.lastNormalLogAt > 0 &&
      state.lastNormalLogAt !== prevNormalAtRef.current &&
      activeBottomTab !== 'log'
    ) {
      setFlashing(true);
      const timer = setTimeout(() => setFlashing(false), 1600);
      prevNormalAtRef.current = state.lastNormalLogAt;
      return () => clearTimeout(timer);
    }
    prevNormalAtRef.current = state.lastNormalLogAt;
  }, [state.lastNormalLogAt, activeBottomTab]);

  const unreadCount =
    activeBottomTab === 'log'
      ? 0
      : lastSeenLogId
        ? (() => {
            const idx = state.logs.findIndex((entry) => entry.id === lastSeenLogId);
            return idx === -1 ? state.logs.length : idx;
          })()
        : state.logs.length;

  const expeditionUnlocked = state.unlockedTabs.expedition;

  return (
    <nav
      aria-label="Bottom navigation and chronicle log"
      className="fixed bottom-0 inset-x-0 z-40 w-full border-t border-[#232b36] bg-[#11151d]/95 backdrop-blur-sm"
    >
      <div className="flex h-12 w-full items-center justify-between gap-2 px-4 sm:px-6">
        {/* Left: Craft & Expedition tabs */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onSelectBottomTab('craft')}
            className={`inline-flex h-9 items-center gap-2 rounded-md border px-3.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-400 ${
              activeBottomTab === 'craft'
                ? 'border-[#334155] bg-[#1b222c] text-amber-300'
                : 'border-transparent text-slate-300 hover:bg-[#171d26] hover:text-white'
            }`}
          >
            <Hammer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Craft</span>
          </button>

          <button
            type="button"
            disabled={!expeditionUnlocked}
            title={expeditionUnlocked ? 'Expedition' : 'Locked — Requires 10 Heat'}
            onClick={() => expeditionUnlocked && onSelectBottomTab('expedition')}
            className={`inline-flex h-9 items-center gap-2 rounded-md border px-3.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-400 ${
              !expeditionUnlocked
                ? 'cursor-not-allowed border-transparent text-slate-600'
                : activeBottomTab === 'expedition'
                  ? 'border-[#334155] bg-[#1b222c] text-amber-300'
                  : 'border-transparent text-slate-300 hover:bg-[#171d26] hover:text-white'
            }`}
          >
            {expeditionUnlocked ? (
              <Swords className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Lock className="h-3.5 w-3.5 text-slate-600" aria-hidden="true" />
            )}
            <span>Expedition</span>
            {state.combat.active && (
              <span className="font-mono-num text-[11px] text-rose-400">· Combat</span>
            )}
          </button>
        </div>

        {/* Rightmost: Full-screen Chronicle Log page tab with flash on normal log */}
        <button
          type="button"
          onClick={() => onSelectBottomTab('log')}
          className={`inline-flex h-9 items-center gap-2 rounded-md border px-3.5 text-xs font-semibold transition-all duration-300 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-400 ${
            activeBottomTab === 'log'
              ? 'border-[#334155] bg-[#1b222c] text-amber-300'
              : flashing
                ? 'border-amber-400 bg-amber-500/25 text-amber-100 shadow-[0_0_12px_rgba(245,158,11,0.35)]'
                : 'border-[#232b36] bg-[#151a23] text-slate-200 hover:border-slate-500 hover:text-white'
          }`}
        >
          <BookOpen className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
          <span>Chronicle Log</span>
          {unreadCount > 0 ? (
            <span className="font-mono-num text-[11px] text-amber-300">· {unreadCount} new</span>
          ) : (
            <span className="font-mono-num text-[11px] text-slate-400">({state.logs.length})</span>
          )}
        </button>
      </div>
    </nav>
  );
}
