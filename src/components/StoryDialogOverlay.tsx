import { ChevronRight } from 'lucide-react';
import type { StoryLogEntry } from '../types/game';

interface StoryDialogOverlayProps {
  dialogQueue: StoryLogEntry[];
  onAdvance: () => void;
}

export function StoryDialogOverlay({ dialogQueue, onAdvance }: StoryDialogOverlayProps) {
  if (dialogQueue.length === 0) return null;

  const current = dialogQueue[0];
  const remaining = dialogQueue.length - 1;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-end bg-black/55 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="story-dialog-title"
    >
      {/* Bottom 30% screen height dialog panel */}
      <div className="h-[30vh] min-h-[200px] w-full border-t border-amber-500/45 bg-[#10141c] shadow-2xl">
        <div className="mx-auto flex h-full max-w-[1100px] flex-col justify-between px-6 py-5 sm:px-10 sm:py-6">
          <div className="flex items-center justify-between gap-4 border-b border-[#222a36] pb-3">
            <div id="story-dialog-title" className="font-display text-sm font-semibold text-amber-300">
              {current.title ?? 'Important Story Progression'}
            </div>
            {remaining > 0 && (
              <span className="font-mono-num text-xs text-slate-400">
                +{remaining} more
              </span>
            )}
          </div>

          <div className="flex flex-1 items-center py-3 overflow-y-auto">
            <p className="text-base sm:text-xl leading-relaxed text-slate-100 font-medium">
              {current.message}
            </p>
          </div>

          <div className="flex items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onAdvance}
              className="inline-flex h-10 items-center gap-1.5 rounded-md border border-amber-500/50 bg-amber-500 px-5 text-xs font-bold text-slate-950 transition-colors hover:bg-amber-400 focus-visible:outline-2 focus-visible:outline-amber-300 whitespace-nowrap"
            >
              <span>{remaining > 0 ? 'Continue' : 'Close'}</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
