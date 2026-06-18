'use client';

import { RefreshCw, ExternalLink, Compass } from 'lucide-react';
import { CONTRACT_ADDRESS, EXPLORER } from '@/lib/contract';
import { shortAddr } from '@/lib/format';

export function CoreSkeleton() {
  return (
    <div className="core-strata relative rounded-sm border bg-paper p-5 hairline" aria-hidden="true">
      <div className="absolute left-[86px] top-5 bottom-5 w-px bg-rule" />
      <div className="space-y-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex items-center gap-4">
            <div className="h-3 w-16 animate-pulse rounded-xs bg-vellum" />
            <div className="h-2.5 w-2.5 rounded-full bg-vellum" />
            <div
              className="h-12 flex-1 animate-pulse rounded-xs bg-vellum"
              style={{ animationDelay: `${i * 90}ms` }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export function EmptyCore({ onFound }: { onFound: () => void }) {
  return (
    <div className="survey-grid flex flex-col items-center rounded-sm border bg-paper px-6 py-16 text-center hairline">
      <svg width="92" height="120" viewBox="0 0 92 120" fill="none" className="mb-5" aria-hidden="true">
        <rect x="30" y="6" width="32" height="108" rx="3" className="fill-vellum stroke-clay" strokeOpacity="0.4" />
        <rect x="30" y="78" width="32" height="36" className="fill-clay" fillOpacity="0.18" />
        <rect x="30" y="54" width="32" height="24" className="fill-teal" fillOpacity="0.16" />
        <line x1="14" y1="6" x2="26" y2="6" className="stroke-faint" strokeWidth="1" />
        <line x1="14" y1="60" x2="26" y2="60" className="stroke-faint" strokeWidth="1" />
        <line x1="14" y1="114" x2="26" y2="114" className="stroke-faint" strokeWidth="1" />
        <circle cx="46" cy="40" r="5" className="fill-clay" />
      </svg>
      <h3 className="font-display text-xl font-700 text-ink">No core has been pulled yet</h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
        The ground is undisturbed. Found the first timeline with a seed event and a known year, then let
        contributors core new events down into their proper layers.
      </p>
      <button
        onClick={onFound}
        className="focus-ring mt-6 inline-flex items-center gap-2 rounded-xs border border-clay bg-clay px-5 py-2.5 font-mono text-xs uppercase tracking-wider text-paper transition-colors hover:bg-[#8f4623]"
      >
        <Compass className="h-4 w-4" /> Found the first timeline
      </button>
    </div>
  );
}

export function CoreError({ message, onRetry }: { message: string; onRetry: () => void }) {
  const dead = /not found|reverted/i.test(message);
  return (
    <div className="rounded-sm border border-rust/40 bg-rust/5 px-6 py-10 text-center">
      <h3 className="font-display text-lg font-700 text-rust">Could not reach the core log</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
        {dead
          ? 'No contract responds at the configured address on Bradbury. The survey record may need to be re-cored (redeployed).'
          : 'The network did not answer in time. The chain may be congested or rate limiting reads.'}
      </p>
      <p className="mt-2 font-mono text-[11px] text-faint">{message.slice(0, 140)}</p>
      <div className="mt-5 flex items-center justify-center gap-3">
        <button
          onClick={onRetry}
          className="focus-ring inline-flex items-center gap-2 rounded-xs border bg-paper px-4 py-2 font-mono text-xs uppercase tracking-wider text-ink transition-colors hover:text-clay hairline"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Retry read
        </button>
        <a
          href={`${EXPLORER}/address/${CONTRACT_ADDRESS}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 font-mono text-xs text-teal underline decoration-teal/40 underline-offset-2 hover:decoration-teal"
        >
          Inspect {shortAddr(CONTRACT_ADDRESS)} <ExternalLink className="h-3 w-3" />
        </a>
      </div>
    </div>
  );
}
