'use client';

import { motion } from 'framer-motion';
import { Ban } from 'lucide-react';
import type { Reject } from '@/lib/contract';
import { shortAddr } from '@/lib/format';

export function RejectLog({ rejects }: { rejects: Reject[] }) {
  return (
    <div className="rounded-sm border bg-vellum/60 p-4 hairline">
      <div className="mb-3 flex items-center justify-between">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-rust">rejected survey log</p>
        <span className="tabular font-mono text-[10px] text-faint">{rejects.length} turned away</span>
      </div>

      {rejects.length === 0 ? (
        <p className="py-3 text-sm leading-relaxed text-muted">
          Nothing has been turned away. Every event proposed so far found a layer it belonged to.
        </p>
      ) : (
        <ul className="space-y-2">
          {[...rejects].reverse().map((r, i) => (
            <motion.li
              key={`${i}-${r.text.slice(0, 10)}`}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: Math.min(i * 0.04, 0.3) }}
              className="rounded-xs border border-rust/25 bg-paper/70 px-3 py-2"
            >
              <div className="flex items-start gap-2">
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-xs bg-rust/12 text-rust">
                  <Ban className="h-3 w-3" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm leading-snug text-ink line-through decoration-rust/40">{r.text}</p>
                  <p className="mt-1 text-xs leading-snug text-rust">{r.reason || 'Anachronism: cannot be placed.'}</p>
                  <p className="mt-0.5 font-mono text-[10px] text-faint">{shortAddr(r.by, 5, 4)}</p>
                </div>
              </div>
            </motion.li>
          ))}
        </ul>
      )}
    </div>
  );
}
