import { useState } from 'react';
import { BookOpen } from 'lucide-react';
import type { StoryLogEntry } from '../types/game';

interface ChronicleLogPageProps {
  logs: StoryLogEntry[];
}

type LogFilter = 'all' | 'important' | 'normal';

export function ChronicleLogPage({ logs }: ChronicleLogPageProps) {
  const [filter, setFilter] = useState<LogFilter>('all');

  const filteredLogs =
    filter === 'all' ? logs : logs.filter((entry) => entry.importance === filter);

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-end justify-between gap-4 border-b border-[#232b36] pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-amber-400" aria-hidden="true" />
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-100">
              Chronicle Log
            </h1>
          </div>
          <p className="text-sm text-slate-400">
            Complete record of story milestones, expedition encounters, and workshop activity.
          </p>
        </div>

        <div
          className="inline-flex items-center gap-1 rounded-lg border border-[#232b36] bg-[#12161e] p-1"
          role="tablist"
          aria-label="Filter chronicle messages"
        >
          {(
            [
              { id: 'all', label: `All (${logs.length})` },
              {
                id: 'important',
                label: `Important (${logs.filter((l) => l.importance === 'important').length})`,
              },
              {
                id: 'normal',
                label: `Normal (${logs.filter((l) => l.importance === 'normal').length})`,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={filter === tab.id}
              onClick={() => setFilter(tab.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                filter === tab.id
                  ? 'bg-[#1e2633] text-amber-300'
                  : 'text-slate-400 hover:bg-[#171d27] hover:text-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-lg border border-[#232b36] bg-[#121720] divide-y divide-[#1d242f]">
        {filteredLogs.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No log messages match this filter yet.
          </div>
        ) : (
          filteredLogs.map((entry) => {
            const isImportant = entry.importance === 'important';
            return (
              <article
                key={entry.id}
                className={`px-5 py-4 space-y-1.5 ${isImportant ? 'bg-[#171b24]' : ''}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span
                      className={`font-semibold ${
                        isImportant
                          ? 'text-amber-300'
                          : entry.category === 'combat'
                            ? 'text-rose-300'
                            : 'text-sky-300'
                      }`}
                    >
                      {entry.title
                        ? entry.title
                        : isImportant
                          ? 'Story Progression'
                          : entry.category === 'combat'
                            ? 'Combat Log'
                            : entry.category === 'forge'
                              ? 'Workshop Log'
                              : 'Log'}
                    </span>
                    <span className="text-slate-600" aria-hidden="true">·</span>
                    <span className="text-slate-400 capitalize">
                      {isImportant ? 'Important Story' : 'Normal'}
                    </span>
                  </div>
                  <span className="font-mono-num text-slate-500">{entry.timestamp}</span>
                </div>

                <p
                  className={`leading-relaxed ${
                    isImportant ? 'text-sm text-slate-100 font-medium' : 'text-sm text-slate-300'
                  }`}
                >
                  {entry.message}
                </p>
              </article>
            );
          })
        )}
      </section>
    </div>
  );
}
