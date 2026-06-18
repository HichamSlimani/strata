'use client';

import { CONTRACT_ADDRESS, DEPLOY_TX, EXPLORER, FAUCET, IS_DEPLOYED } from '@/lib/contract';
import { shortAddr } from '@/lib/format';

// A single survey baseline: one slim status line, no columns.
export function Footer() {
  return (
    <footer className="mt-8 border-t bg-paper/70 hairline">
      <div className="mx-auto flex max-w-[1320px] flex-col items-center gap-2 px-4 py-5 sm:flex-row sm:justify-between sm:px-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-faint">
          strata, a field survey of time on GenLayer Bradbury
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 font-mono text-[11px] text-faint">
          {IS_DEPLOYED && (
            <a
              href={`${EXPLORER}/address/${CONTRACT_ADDRESS}`}
              target="_blank"
              rel="noreferrer"
              className="tabular text-muted underline decoration-faint/40 underline-offset-2 hover:text-clay"
            >
              contract {shortAddr(CONTRACT_ADDRESS)}
            </a>
          )}
          {DEPLOY_TX ? (
            <a
              href={`${EXPLORER}/tx/${DEPLOY_TX}`}
              target="_blank"
              rel="noreferrer"
              className="tabular text-muted underline decoration-faint/40 underline-offset-2 hover:text-clay"
            >
              deploy tx
            </a>
          ) : null}
          <a
            href={FAUCET}
            target="_blank"
            rel="noreferrer"
            className="text-muted underline decoration-faint/40 underline-offset-2 hover:text-teal"
          >
            faucet
          </a>
        </div>
      </div>
    </footer>
  );
}
