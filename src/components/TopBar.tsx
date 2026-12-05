import { Volume2, VolumeX } from 'lucide-react';
import type { GameState } from '../types/game';

interface TopBarProps {
  state: GameState;
  idleWorkers: number;
  onToggleMute: () => void;
}

export function TopBar({ state, idleWorkers, onToggleMute }: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 w-full border-b border-[#232b36] bg-[#0d1015]/95 backdrop-blur-sm">
      <div className="flex w-full items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="font-display text-lg font-bold tracking-tight text-slate-100 whitespace-nowrap shrink-0">
          Cinderworks
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {state.workers.total > 0 && (
            <div
              className="flex items-center gap-2 text-xs text-slate-300 pr-3 border-r border-[#232b36]"
              title="Idle workers / Total workers"
            >
              <img
                src="/assets/aistudio/worker256_6df59a69.png"
                alt="Worker emblem"
                referrerPolicy="no-referrer"
                className="h-6 w-6 rounded-full object-cover bg-[#181f28]"
              />
              <span className="font-mono-num whitespace-nowrap">
                {idleWorkers} / {state.workers.total} idle
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={state.soundMuted ? 'Unmute sound effects' : 'Mute sound effects'}
            title={state.soundMuted ? 'Unmute sound' : 'Mute sound'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#232b36] bg-[#141921] text-slate-300 transition-colors hover:border-slate-500 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-400"
          >
            {state.soundMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
