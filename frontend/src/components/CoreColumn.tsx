'use client';

import { motion } from 'framer-motion';
import { useMemo } from 'react';
import type { Timeline, StrataEvent } from '@/lib/contract';
import { formatYear, formatYearShort } from '@/lib/format';
import { shortAddr } from '@/lib/format';

// Tone a band by its depth in the core: shallower (recent) bands lean teal,
// deeper (ancient) bands lean clay, so the column reads as real stratigraphy.
function bandTone(depth: number): { bar: string; tint: string } {
  if (depth < 0.34) return { bar: 'bg-teal', tint: 'rgba(63,125,116,0.10)' };
  if (depth < 0.67) return { bar: 'bg-clay', tint: 'rgba(166,85,44,0.09)' };
  return { bar: 'bg-[#7a3f1f]', tint: 'rgba(122,63,31,0.12)' };
}

function Band({
  ev,
  depth,
  index,
  highlight,
}: {
  ev: StrataEvent;
  depth: number;
  index: number;
  highlight: boolean;
}) {
  const tone = bandTone(depth);
  return (
    <motion.li
      initial={{ opacity: 0, y: -14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.55, delay: Math.min(index * 0.05, 0.4), ease: [0.16, 1, 0.3, 1] }}
      className="relative grid grid-cols-[64px_22px_1fr] items-stretch gap-0 sm:grid-cols-[88px_26px_1fr]"
    >
      {/* depth axis: the year, as a tick on the core ruler */}
      <div className="flex flex-col items-end justify-center pr-2 text-right">
        <span className="tabular font-mono text-[11px] font-600 leading-none text-ink sm:text-xs">
          {ev.year < 0 ? Math.abs(ev.year) : ev.year}
        </span>
        <span className="font-mono text-[9px] uppercase tracking-wider text-faint">
          {ev.year < 0 ? 'bce' : 'ce'}
        </span>
      </div>

      {/* the core spine + node */}
      <div className="relative flex justify-center">
        <span className="absolute inset-y-0 w-px bg-rule" />
        <span className={`relative z-10 mt-[18px] h-2.5 w-2.5 rounded-full ${tone.bar} ring-4 ring-paper`} />
      </div>

      {/* the sediment band carrying the event text */}
      <div
        className={`mb-2 rounded-xs border px-3.5 py-2.5 transition-shadow hairline ${
          highlight ? 'animate-band-settle border-teal/50' : ''
        }`}
        style={{ background: tone.tint }}
      >
        <p className="text-sm leading-snug text-ink">{ev.text}</p>
        <div className="mt-1.5 flex items-center justify-between gap-2">
          <span className="tabular font-mono text-[10px] uppercase tracking-wider text-muted">
            {formatYear(ev.year)}
          </span>
          <span className="font-mono text-[10px] text-faint">{shortAddr(ev.by, 5, 4)}</span>
        </div>
      </div>
    </motion.li>
  );
}

export function CoreColumn({
  timeline,
  highlightYear,
}: {
  timeline: Timeline;
  highlightYear: number | null;
}) {
  // Stored ascending by year; the core reads recent-at-top to ancient-at-bottom.
  const ordered = useMemo(() => [...timeline.events].sort((a, b) => b.year - a.year), [timeline.events]);
  const years = ordered.map((e) => e.year);
  const maxY = years.length ? Math.max(...years) : 0;
  const minY = years.length ? Math.min(...years) : 0;

  return (
    <div className="core-strata rounded-sm border bg-paper p-4 sm:p-5 hairline">
      <div className="mb-3 flex items-end justify-between border-b pb-2 hairline">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">core sample</p>
          <h3 className="font-display text-lg font-700 leading-tight text-ink sm:text-xl">{timeline.title}</h3>
        </div>
        <div className="text-right">
          <p className="font-mono text-[10px] uppercase tracking-wider text-faint">span</p>
          <p className="tabular font-mono text-xs text-ink">
            {formatYearShort(maxY)} <span className="text-faint">top</span>
          </p>
          <p className="tabular font-mono text-xs text-muted">
            {formatYearShort(minY)} <span className="text-faint">base</span>
          </p>
        </div>
      </div>

      <p className="mb-3 font-mono text-[10px] uppercase tracking-wider text-faint">recent at surface, ancient at depth</p>

      <ul className="relative">
        {ordered.map((ev, i) => (
          <Band
            key={`${ev.year}-${i}-${ev.text.slice(0, 8)}`}
            ev={ev}
            depth={maxY === minY ? 0.5 : (maxY - ev.year) / (maxY - minY)}
            index={i}
            highlight={highlightYear !== null && ev.year === highlightYear}
          />
        ))}
      </ul>

      <div className="mt-1 grid grid-cols-[64px_22px_1fr] sm:grid-cols-[88px_26px_1fr]">
        <span />
        <span className="flex justify-center">
          <span className="h-3 w-px bg-rule" />
        </span>
        <span className="font-mono text-[10px] uppercase tracking-wider text-faint">base of core</span>
      </div>
    </div>
  );
}
