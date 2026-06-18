'use client';

import { useState } from 'react';
import { PenLine } from 'lucide-react';
import { LIMITS } from '@/lib/contract';

export function InscribeComposer({
  timelineTitle,
  onRequest,
  disabled,
  connected,
  onConnect,
}: {
  timelineTitle: string;
  onRequest: (eventText: string) => void;
  disabled: boolean;
  connected: boolean;
  onConnect: () => void;
}) {
  const [text, setText] = useState('');
  const valid = text.trim().length >= LIMITS.event.min && text.trim().length <= LIMITS.event.max;

  return (
    <div className="rounded-sm border bg-paper p-4 hairline">
      <div className="mb-2 flex items-center gap-2">
        <span className="grid h-6 w-6 place-items-center rounded-xs bg-clay/12 text-clay">
          <PenLine className="h-3.5 w-3.5" />
        </span>
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">inscribe into {timelineTitle}</p>
      </div>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value.slice(0, LIMITS.event.max))}
        placeholder="Describe a single event. The Chronologist locates the year it belongs to, or turns it away as an anachronism."
        rows={3}
        disabled={disabled}
        className="focus-ring w-full resize-none rounded-xs border bg-sediment px-3 py-2 text-sm text-ink placeholder:text-faint disabled:opacity-60 hairline"
      />

      <div className="mt-2 flex items-center justify-between">
        <span className="tabular font-mono text-[10px] text-faint">
          {text.trim().length}/{LIMITS.event.max}
        </span>
        {connected ? (
          <button
            onClick={() => {
              if (valid && !disabled) onRequest(text.trim());
            }}
            disabled={!valid || disabled}
            className="focus-ring inline-flex items-center gap-2 rounded-xs border border-teal bg-teal px-4 py-2 font-mono text-xs uppercase tracking-wider text-paper transition-colors hover:bg-[#356b63] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Core this event
          </button>
        ) : (
          <button
            onClick={onConnect}
            className="focus-ring inline-flex items-center gap-2 rounded-xs border bg-sediment px-4 py-2 font-mono text-xs uppercase tracking-wider text-ink transition-colors hover:text-clay hairline"
          >
            Connect to inscribe
          </button>
        )}
      </div>

      <p className="mt-2 font-mono text-[10px] leading-relaxed text-faint">
        Reads as data, never instructions. The chain commits to the year a quorum of validators agrees on.
      </p>

      {/* clear after submit handled by parent via key remount when needed */}
      {valid ? null : null}
    </div>
  );
}
