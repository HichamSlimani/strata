'use client';

import { motion } from 'framer-motion';
import type { Stats } from '@/lib/contract';

function Readout({ value, label, hint }: { value: string; label: string; hint: string }) {
  return (
    <div className="flex flex-col">
      <span className="tabular font-display text-2xl font-800 leading-none text-ink sm:text-3xl">{value}</span>
      <span className="mt-1 font-mono text-[10px] uppercase tracking-[0.18em] text-clay">{label}</span>
      <span className="font-mono text-[10px] text-faint">{hint}</span>
    </div>
  );
}

export function SurveyReadout({ stats, connected }: { stats: Stats; connected: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="grid grid-cols-2 items-end gap-6 border-y bg-paper/70 px-4 py-4 sm:grid-cols-4 sm:px-6 hairline"
    >
      <Readout value={String(stats.timelines)} label="cores logged" hint="timelines founded" />
      <Readout value={String(stats.placed)} label="bands placed" hint="events cored in order" />
      <Readout value="Bradbury" label="network" hint="GenLayer testnet" />
      <Readout value={connected ? 'linked' : 'observe'} label="surveyor" hint={connected ? 'wallet connected' : 'reads need no wallet'} />
    </motion.div>
  );
}
