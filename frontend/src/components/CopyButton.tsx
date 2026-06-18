'use client';

import { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { copyToClipboard } from '@/lib/format';

export function CopyButton({ value, label }: { value: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        const ok = await copyToClipboard(value);
        if (ok) {
          setDone(true);
          setTimeout(() => setDone(false), 1400);
        }
      }}
      aria-label={label ?? 'Copy to clipboard'}
      className="focus-ring relative inline-flex items-center gap-1 rounded-xs px-1.5 py-0.5 text-faint transition-colors hover:text-clay"
    >
      {done ? <Check className="h-3.5 w-3.5 text-teal" /> : <Copy className="h-3.5 w-3.5" />}
      {done && <span className="font-mono text-[10px] uppercase tracking-wider text-teal">logged</span>}
    </button>
  );
}
