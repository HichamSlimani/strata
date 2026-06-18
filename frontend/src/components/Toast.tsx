'use client';

import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, X, TriangleAlert, Info, ExternalLink } from 'lucide-react';

type ToastKind = 'loading' | 'success' | 'error' | 'info';

interface Toast {
  id: number;
  kind: ToastKind;
  message: string;
  href?: string;
  hrefLabel?: string;
}

interface ToastApi {
  push: (t: Omit<Toast, 'id'>) => number;
  dismiss: (id: number) => void;
}

const Ctx = createContext<ToastApi | null>(null);

export function useToast(): ToastApi {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const seq = useRef(1);

  const dismiss = useCallback((id: number) => {
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (t: Omit<Toast, 'id'>) => {
      const id = seq.current++;
      setToasts((list) => [...list, { ...t, id }]);
      if (t.kind === 'success' || t.kind === 'info') {
        setTimeout(() => dismiss(id), 8000);
      }
      return id;
    },
    [dismiss],
  );

  const api = useMemo(() => ({ push, dismiss }), [push, dismiss]);

  return (
    <Ctx.Provider value={api}>
      {children}
      <div className="fixed bottom-5 right-5 z-[80] flex w-[min(92vw,380px)] flex-col gap-2.5">
        <AnimatePresence initial={false}>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, x: 24, scale: 0.98 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 24, scale: 0.98 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden rounded-sm border bg-paper shadow-[0_10px_30px_rgba(42,36,28,0.12)] hairline"
            >
              <div className="flex items-start gap-3 p-3.5">
                <span className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-xs ${badge(t.kind)}`}>
                  {icon(t.kind)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm leading-snug text-ink">{t.message}</p>
                  {t.href && (
                    <a
                      href={t.href}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1.5 inline-flex items-center gap-1 font-mono text-xs text-teal underline decoration-teal/40 underline-offset-2 hover:decoration-teal"
                    >
                      {t.hrefLabel ?? 'View'} <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
                <button
                  onClick={() => dismiss(t.id)}
                  aria-label="Dismiss notification"
                  className="focus-ring -m-1 rounded-xs p-1 text-faint transition-colors hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {t.kind === 'loading' && (
                <div className="h-0.5 w-full overflow-hidden bg-vellum">
                  <div className="h-full w-1/3 animate-[core-scan_1.6s_linear_infinite] bg-clay" />
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  );
}

function badge(kind: ToastKind): string {
  switch (kind) {
    case 'success':
      return 'bg-teal/15 text-teal';
    case 'error':
      return 'bg-rust/15 text-rust';
    case 'loading':
      return 'bg-clay/15 text-clay';
    default:
      return 'bg-ink/10 text-ink';
  }
}

function icon(kind: ToastKind) {
  switch (kind) {
    case 'success':
      return <Check className="h-4 w-4" />;
    case 'error':
      return <TriangleAlert className="h-4 w-4" />;
    case 'loading':
      return <span className="block h-3 w-3 animate-spin rounded-full border-2 border-clay/30 border-t-clay" />;
    default:
      return <Info className="h-4 w-4" />;
  }
}
