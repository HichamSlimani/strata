'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Check, Ban, ExternalLink, X } from 'lucide-react';
import type { TxState } from '@/hooks/useTransaction';
import { EXPLORER, DEPLOY_TX, SENTINEL } from '@/lib/contract';
import { formatYear, shortAddr } from '@/lib/format';

type Kind = 'found' | 'inscribe';

const PHASES: { key: string; label: string; note: string }[] = [
  { key: 'sign', label: 'Sign', note: 'Confirm in your wallet' },
  { key: 'submit', label: 'Submitted', note: 'Event entered the queue' },
  { key: 'read', label: 'Chronologist reads', note: 'Lead reviews the established order' },
  { key: 'consensus', label: 'Validators re-run', note: 'Each locates the year independently' },
  { key: 'seal', label: 'Sealed', note: 'A quorum agrees on the point in time' },
];

function phaseIndex(tx: TxState): number {
  if (tx.phase === 'wallet') return 0;
  if (tx.phase === 'submitted') return 1;
  if (tx.phase === 'confirmed') return 4;
  if (tx.phase === 'consensus') {
    switch (tx.liveStatus) {
      case 'PENDING':
      case 'PROPOSING':
        return 2;
      case 'COMMITTING':
      case 'REVEALING':
        return 3;
      case 'LEADER_TIMEOUT':
      case 'VALIDATORS_TIMEOUT':
        return 3;
      default:
        return 3;
    }
  }
  return 0;
}

export function ConsensusStage({
  tx,
  kind,
  eventText,
  onClose,
}: {
  tx: TxState;
  kind: Kind;
  eventText: string;
  onClose: () => void;
}) {
  const active = tx.phase !== 'idle';
  const idx = phaseIndex(tx);
  const rotating = tx.liveStatus === 'LEADER_TIMEOUT' || tx.liveStatus === 'VALIDATORS_TIMEOUT';

  const draftYear = tx.draft?.year;
  const isAnachronism = draftYear !== undefined && draftYear === SENTINEL;
  const placed = draftYear !== undefined && draftYear !== SENTINEL;

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          className="fixed inset-0 z-[75] grid place-items-center bg-ink/45 p-4 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Consensus in progress"
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="survey-grid relative w-full max-w-xl overflow-hidden rounded-sm border bg-paper p-6 shadow-[0_30px_90px_rgba(42,36,28,0.32)] hairline"
          >
            {(tx.phase === 'confirmed' || tx.phase === 'error') && (
              <button
                onClick={onClose}
                aria-label="Close"
                className="focus-ring absolute right-4 top-4 rounded-xs p-1 text-faint transition-colors hover:text-ink"
              >
                <X className="h-5 w-5" />
              </button>
            )}

            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-clay">
              {kind === 'found' ? 'laying the seed band' : 'coring a new event'}
            </p>
            <h3 className="mt-1 font-display text-xl font-700 text-ink">
              {tx.phase === 'confirmed'
                ? isAnachronism
                  ? 'Turned away'
                  : 'Settled into the core'
                : tx.phase === 'error'
                  ? 'The core did not take'
                  : 'The Chronologist is at work'}
            </h3>

            {/* the proposed band */}
            <div className="mt-4 rounded-xs border bg-vellum/70 px-3.5 py-2.5 hairline">
              <p className="text-sm leading-snug text-ink">{eventText}</p>
            </div>

            {/* live verdict / depth */}
            <div className="mt-4 grid grid-cols-[1fr_120px] gap-4">
              {/* phases */}
              <ol className="space-y-2.5">
                {(kind === 'found' ? PHASES.slice(0, 2).concat(PHASES[4]) : PHASES).map((p, i, arr) => {
                  const reached =
                    tx.phase === 'confirmed' || i < (kind === 'found' ? Math.min(idx, arr.length - 1) : idx);
                  const current =
                    tx.phase !== 'confirmed' &&
                    i === (kind === 'found' ? Math.min(idx, arr.length - 1) : idx);
                  return (
                    <li key={p.key} className="flex items-center gap-3">
                      <span
                        className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-[10px] ${
                          reached
                            ? 'bg-teal text-paper'
                            : current
                              ? 'bg-clay text-paper animate-pulse-soft'
                              : 'bg-vellum text-faint'
                        }`}
                      >
                        {reached ? <Check className="h-3 w-3" /> : i + 1}
                      </span>
                      <div className="leading-tight">
                        <p className={`text-sm ${current ? 'font-600 text-ink' : 'text-muted'}`}>{p.label}</p>
                        <p className="font-mono text-[10px] text-faint">{p.note}</p>
                      </div>
                    </li>
                  );
                })}
              </ol>

              {/* mini core: where the band lands */}
              <div className="relative rounded-xs border bg-sediment core-strata hairline">
                <span className="absolute left-1/2 top-2 bottom-2 w-px -translate-x-1/2 bg-rule" />
                <AnimatePresence>
                  {placed && (
                    <motion.span
                      key="placed-band"
                      initial={{ opacity: 0, y: -30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ type: 'spring', stiffness: 120, damping: 16 }}
                      className="absolute left-1.5 right-1.5 top-1/2 h-7 -translate-y-1/2 rounded-xs border border-teal/50 bg-teal/15"
                    >
                      <span className="absolute inset-0 grid place-items-center font-mono text-[10px] text-teal">
                        {draftYear !== undefined ? formatYear(draftYear) : ''}
                      </span>
                    </motion.span>
                  )}
                </AnimatePresence>
                {isAnachronism && (
                  <motion.div
                    initial={{ opacity: 0, scale: 1.3, rotate: -8 }}
                    animate={{ opacity: 1, scale: 1, rotate: -8 }}
                    transition={{ duration: 0.3 }}
                    className="absolute inset-0 grid place-items-center"
                  >
                    <span className="rounded-xs border-2 border-rust px-2 py-1 font-mono text-[9px] uppercase tracking-widest text-rust">
                      anachronism
                    </span>
                  </motion.div>
                )}
                {!placed && !isAnachronism && (
                  <div className="absolute inset-0 grid place-items-center">
                    <Ban className="h-4 w-4 text-faint opacity-0" />
                    <span className="absolute bottom-2 left-0 right-0 text-center font-mono text-[9px] uppercase tracking-wider text-faint">
                      locating
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* leader draft peek */}
            {kind === 'inscribe' && tx.draft?.reason && tx.phase !== 'confirmed' && (
              <div className="mt-4 rounded-xs border border-clay/30 bg-clay/5 px-3 py-2">
                <p className="font-mono text-[10px] uppercase tracking-wider text-clay">
                  lead chronologist draft, sealing under consensus
                </p>
                <p className="mt-1 text-xs leading-snug text-muted">{tx.draft.reason}</p>
              </div>
            )}

            {rotating && tx.phase === 'consensus' && (
              <p className="mt-3 font-mono text-[11px] text-clay">
                Validators are rotating the leader and retrying. This is normal, still working.
              </p>
            )}

            {tx.liveStatus && tx.phase === 'consensus' && (
              <p className="mt-3 font-mono text-[10px] uppercase tracking-wider text-faint">
                network status: {tx.liveStatus}
              </p>
            )}

            {/* outcome / error footer */}
            {tx.phase === 'confirmed' && (
              <div className="mt-4 rounded-xs border bg-sediment px-3 py-2.5 hairline">
                <p className="text-sm text-ink">
                  {isAnachronism
                    ? 'The event contradicted the established order and was logged in the rejected survey, not the core.'
                    : placed
                      ? `Placed at ${draftYear !== undefined ? formatYear(draftYear) : 'its determined year'} and sorted into the sediment.`
                      : 'Recorded on chain. Reloading the core to show the result.'}
                </p>
              </div>
            )}

            {tx.phase === 'error' && (
              <div className="mt-4 rounded-xs border border-rust/40 bg-rust/5 px-3 py-2.5">
                <p className="text-sm text-rust">{tx.error}</p>
              </div>
            )}

            {tx.hash && (
              <a
                href={`${EXPLORER}/tx/${tx.hash}`}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 font-mono text-xs text-teal underline decoration-teal/40 underline-offset-2 hover:decoration-teal"
              >
                {shortAddr(tx.hash, 10, 8)} <ExternalLink className="h-3 w-3" />
              </a>
            )}

            {(tx.phase === 'confirmed' || tx.phase === 'error') && (
              <button
                onClick={onClose}
                className="focus-ring mt-5 inline-flex w-full items-center justify-center rounded-xs border border-clay bg-clay py-2.5 font-mono text-xs uppercase tracking-wider text-paper transition-colors hover:bg-[#8f4623]"
              >
                {tx.phase === 'confirmed' ? 'Return to the survey' : 'Close'}
              </button>
            )}

            {DEPLOY_TX ? null : null}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
