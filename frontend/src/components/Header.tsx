'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Wallet, ChevronDown, LogOut, Layers } from 'lucide-react';
import { useWallet } from '@/hooks/useWallet';
import { shortAddr } from '@/lib/format';
import { CONTRACT_ADDRESS, EXPLORER, IS_DEPLOYED } from '@/lib/contract';
import { CopyButton } from './CopyButton';

// Field-survey clipboard header strip: site title clamped to the left like a
// survey sheet label, the wallet rendered as a clipped sample tag on the right.
export function Header({ wallet }: { wallet: ReturnType<typeof useWallet> }) {
  const [open, setOpen] = useState(false);
  const connected = !!wallet.address;

  return (
    <header className="sticky top-0 z-50 border-b bg-paper/85 backdrop-blur-md hairline">
      <div className="mx-auto flex max-w-[1320px] items-stretch justify-between gap-4 px-4 sm:px-6">
        {/* clipboard clasp + survey label */}
        <div className="flex items-center gap-3 py-3">
          <span className="grid h-9 w-9 place-items-center rounded-xs border bg-vellum text-clay hairline">
            <Layers className="h-5 w-5" strokeWidth={1.6} />
          </span>
          <div className="leading-tight">
            <p className="font-display text-[17px] font-700 tracking-tight text-ink">
              STRATA
            </p>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-faint">
              field survey of time
            </p>
          </div>
        </div>

        {/* sample tag: network + wallet */}
        <div className="flex items-center gap-2.5 py-3">
          <span className="hidden items-center gap-1.5 rounded-xs border bg-sediment px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-muted hairline sm:inline-flex">
            <span className={`h-1.5 w-1.5 rounded-full ${wallet.onTarget && connected ? 'bg-teal' : 'bg-faint'}`} />
            Bradbury
          </span>

          {!connected ? (
            <button
              onClick={wallet.connect}
              disabled={wallet.connecting}
              className="focus-ring clip-tag inline-flex items-center gap-2 border border-clay bg-clay px-3.5 py-2 font-mono text-xs uppercase tracking-wider text-paper transition-colors hover:bg-[#8f4623] disabled:opacity-60"
            >
              {wallet.connecting ? (
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-paper/40 border-t-paper" />
              ) : (
                <Wallet className="h-3.5 w-3.5" />
              )}
              {wallet.connecting ? 'Connecting' : 'Connect'}
            </button>
          ) : (
            <div className="relative">
              <button
                onClick={() => setOpen((v) => !v)}
                className="focus-ring clip-tag inline-flex items-center gap-2 border bg-vellum px-3 py-2 font-mono text-xs text-ink hairline"
              >
                <span className={`h-1.5 w-1.5 rounded-full ${wallet.onTarget ? 'bg-teal' : 'bg-rust'}`} />
                <span className="tabular">{shortAddr(wallet.address!)}</span>
                <ChevronDown className={`h-3.5 w-3.5 text-faint transition-transform ${open ? 'rotate-180' : ''}`} />
              </button>
              <AnimatePresence>
                {open && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18 }}
                    className="absolute right-0 top-[calc(100%+8px)] w-72 rounded-sm border bg-paper p-3 shadow-[0_14px_40px_rgba(42,36,28,0.16)] hairline"
                  >
                    <p className="font-mono text-[10px] uppercase tracking-wider text-faint">surveyor tag</p>
                    <div className="mt-1 flex items-center justify-between gap-2">
                      <code className="break-all font-mono text-xs text-ink">{wallet.address}</code>
                      <CopyButton value={wallet.address!} label="Copy wallet address" />
                    </div>
                    {!wallet.onTarget && (
                      <p className="mt-2 rounded-xs bg-rust/10 px-2 py-1.5 text-xs text-rust">
                        Wrong network. Switch to Bradbury Testnet to inscribe.
                      </p>
                    )}
                    <button
                      onClick={() => {
                        wallet.disconnect();
                        setOpen(false);
                      }}
                      className="focus-ring mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xs border bg-sediment py-2 font-mono text-xs uppercase tracking-wider text-muted transition-colors hover:text-rust hairline"
                    >
                      <LogOut className="h-3.5 w-3.5" /> Disconnect
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>

      {/* survey baseline tick row */}
      <div className="border-t bg-sediment/60 hairline">
        <div className="mx-auto flex max-w-[1320px] items-center justify-between px-4 py-1 sm:px-6">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">
            core log {IS_DEPLOYED ? 'active' : 'pending core'}
          </span>
          {IS_DEPLOYED && (
            <a
              href={`${EXPLORER}/address/${CONTRACT_ADDRESS}`}
              target="_blank"
              rel="noreferrer"
              className="font-mono text-[10px] tracking-wider text-faint underline decoration-faint/40 underline-offset-2 hover:text-clay"
            >
              {shortAddr(CONTRACT_ADDRESS, 8, 6)}
            </a>
          )}
        </div>
      </div>
    </header>
  );
}
