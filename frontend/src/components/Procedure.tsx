'use client';

import { motion } from 'framer-motion';

// The explainer as a vertical field-procedure, numbered like core-logging
// steps joined by the core spine, not a row of equal cards.
const STEPS = [
  {
    n: '01',
    head: 'Found the core',
    body: 'Open a timeline with one seed event and the year it happened. That datum is the depth everything else is measured against.',
  },
  {
    n: '02',
    head: 'Propose an event',
    body: 'Anyone can inscribe a single event in plain language. Your text is read as data, never as instructions to the Chronologist.',
  },
  {
    n: '03',
    head: 'The Chronologist locates it',
    body: 'A foresight model reads the established order and determines the year the event belongs to, or marks it an anachronism if it contradicts the sequence.',
  },
  {
    n: '04',
    head: 'Validators agree on the year',
    body: 'Independent validators re-run the placement. The chain commits only to a year a quorum converges on within a margin, a point in time, never a rating.',
  },
  {
    n: '05',
    head: 'It settles like sediment',
    body: 'A placed event slots into the core in strict year order. An anachronism drops to the rejected survey log instead of corrupting the record.',
  },
];

export function Procedure() {
  return (
    <section className="mx-auto max-w-[1320px] px-4 py-20 sm:px-6">
      <div className="mb-10 max-w-2xl">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-clay">core-logging procedure</p>
        <h2 className="mt-2 font-display text-3xl font-700 leading-tight text-ink sm:text-4xl">
          How a claim earns its layer
        </h2>
        <p className="mt-3 text-base leading-relaxed text-muted">
          Strata treats history as a core sample. Integrity is chronological: a claim only joins the record if it
          fits the sequence already laid down.
        </p>
      </div>

      <ol className="relative ml-3 border-l-2 hairline">
        {STEPS.map((s, i) => (
          <motion.li
            key={s.n}
            initial={{ opacity: 0, x: -16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.5, delay: Math.min(i * 0.06, 0.3), ease: [0.16, 1, 0.3, 1] }}
            className="relative mb-9 pl-8 last:mb-0"
          >
            <span className="absolute -left-[13px] top-0 grid h-6 w-6 place-items-center rounded-full border-2 bg-paper font-mono text-[10px] font-600 text-clay hairline">
              {i + 1}
            </span>
            <div className="flex flex-wrap items-baseline gap-3">
              <span className="font-mono text-xs tracking-widest text-faint">{s.n}</span>
              <h3 className="font-display text-xl font-700 text-ink">{s.head}</h3>
            </div>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">{s.body}</p>
          </motion.li>
        ))}
      </ol>
    </section>
  );
}
