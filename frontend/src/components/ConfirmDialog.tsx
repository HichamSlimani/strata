'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { FAUCET } from '@/lib/contract';

export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[70] grid place-items-center bg-ink/30 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onCancel}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-sm border bg-paper p-6 shadow-[0_24px_70px_rgba(42,36,28,0.24)] hairline"
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-clay">field protocol</p>
            <h3 className="mt-1 font-display text-xl font-700 text-ink">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
            <p className="mt-3 rounded-xs bg-sediment px-3 py-2 text-xs leading-relaxed text-muted">
              This submits a transaction on Bradbury Testnet. Network fees apply (mostly refunded). Need
              GEN?{' '}
              <a
                href={FAUCET}
                target="_blank"
                rel="noreferrer"
                className="text-teal underline decoration-teal/40 underline-offset-2 hover:decoration-teal"
              >
                Claim from the faucet
              </a>
              .
            </p>
            <div className="mt-5 flex items-center justify-end gap-3">
              <button
                onClick={onCancel}
                className="focus-ring rounded-xs border bg-sediment px-4 py-2 font-mono text-xs uppercase tracking-wider text-muted transition-colors hover:text-ink hairline"
              >
                Cancel
              </button>
              <button
                onClick={onConfirm}
                className="focus-ring rounded-xs border border-clay bg-clay px-4 py-2 font-mono text-xs uppercase tracking-wider text-paper transition-colors hover:bg-[#8f4623]"
              >
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
