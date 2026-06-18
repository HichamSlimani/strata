'use client';

import { Plus } from 'lucide-react';
import type { Timeline } from '@/lib/contract';
import { formatYearShort } from '@/lib/format';

export function TimelineRail({
  timelines,
  selectedId,
  onSelect,
  onFound,
}: {
  timelines: Timeline[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onFound: () => void;
}) {
  return (
    <div className="flex h-full flex-col rounded-sm border bg-paper hairline">
      <div className="flex items-center justify-between border-b px-4 py-3 hairline">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">survey index</p>
          <p className="font-display text-sm font-700 text-ink">Cores on record</p>
        </div>
        <button
          onClick={onFound}
          aria-label="Found a new timeline"
          className="focus-ring grid h-8 w-8 place-items-center rounded-xs border border-clay bg-clay text-paper transition-colors hover:bg-[#8f4623]"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      <ul className="max-h-[460px] divide-y overflow-y-auto hairline lg:max-h-none">
        {timelines.map((t) => {
          const years = t.events.map((e) => e.year);
          const maxY = years.length ? Math.max(...years) : 0;
          const minY = years.length ? Math.min(...years) : 0;
          const active = t.id === selectedId;
          return (
            <li key={t.id}>
              <button
                onClick={() => onSelect(t.id)}
                className={`focus-ring block w-full px-4 py-3 text-left transition-colors ${
                  active ? 'bg-vellum' : 'hover:bg-sediment/60'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className={`h-6 w-1 rounded-full ${active ? 'bg-clay' : 'bg-rule'}`} />
                  <span className="flex-1 truncate font-display text-sm font-600 text-ink">{t.title}</span>
                </div>
                <div className="mt-1 flex items-center gap-3 pl-3 font-mono text-[10px] uppercase tracking-wider text-faint">
                  <span className="tabular">{formatYearShort(maxY)}</span>
                  <span className="text-rule">to</span>
                  <span className="tabular">{formatYearShort(minY)}</span>
                </div>
                <div className="mt-1 flex items-center gap-2 pl-3">
                  <span className="rounded-xs bg-teal/12 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-teal">
                    {t.events.length} bands
                  </span>
                  {t.rejects.length > 0 && (
                    <span className="rounded-xs bg-rust/12 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-rust">
                      {t.rejects.length} rejected
                    </span>
                  )}
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
