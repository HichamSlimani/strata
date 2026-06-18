'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { LIMITS } from '@/lib/contract';

export interface FoundValues {
  title: string;
  seedEvent: string;
  seedYear: number;
}

export function FoundTimelineModal({
  open,
  onClose,
  onRequest,
  disabled,
}: {
  open: boolean;
  onClose: () => void;
  onRequest: (v: FoundValues) => void;
  disabled: boolean;
}) {
  const [title, setTitle] = useState('');
  const [seedEvent, setSeedEvent] = useState('');
  const [yearStr, setYearStr] = useState('');

  const yearNum = Number(yearStr);
  const yearValid = yearStr.trim() !== '' && Number.isInteger(yearNum);
  const titleValid = title.trim().length >= LIMITS.title.min && title.trim().length <= LIMITS.title.max;
  const eventValid = seedEvent.trim().length >= LIMITS.event.min && seedEvent.trim().length <= LIMITS.event.max;
  const valid = titleValid && eventValid && yearValid;

  function submit() {
    if (!valid || disabled) return;
    onRequest({ title: title.trim(), seedEvent: seedEvent.trim(), seedYear: Math.trunc(yearNum) });
  }

  function reset() {
    setTitle('');
    setSeedEvent('');
    setYearStr('');
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[65] grid place-items-end bg-ink/30 p-0 backdrop-blur-sm sm:place-items-center sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Found a new timeline"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="survey-grid w-full max-w-lg rounded-t-sm border bg-paper p-6 shadow-[0_24px_70px_rgba(42,36,28,0.24)] hairline sm:rounded-sm"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-clay">open a new core</p>
                <h3 className="mt-1 font-display text-xl font-700 text-ink">Found a timeline</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">
                  Lay the first sediment band. This seed sets the datum every later event is placed against.
                </p>
              </div>
              <button
                onClick={onClose}
                aria-label="Close"
                className="focus-ring -m-1 rounded-xs p-1 text-faint transition-colors hover:text-ink"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <Field
                label="Timeline title"
                value={title}
                onChange={setTitle}
                placeholder="History of Flight"
                max={LIMITS.title.max}
                invalid={title.length > 0 && !titleValid}
              />
              <div>
                <label className="mb-1 block font-mono text-[11px] uppercase tracking-wider text-muted">
                  Seed event
                </label>
                <textarea
                  value={seedEvent}
                  onChange={(e) => setSeedEvent(e.target.value.slice(0, LIMITS.event.max))}
                  placeholder="First powered flight at Kitty Hawk"
                  rows={2}
                  className="focus-ring w-full resize-none rounded-xs border bg-sediment px-3 py-2 text-sm text-ink placeholder:text-faint hairline"
                />
                <div className="mt-1 flex justify-end">
                  <span className="tabular font-mono text-[10px] text-faint">
                    {seedEvent.trim().length}/{LIMITS.event.max}
                  </span>
                </div>
              </div>
              <div>
                <label className="mb-1 block font-mono text-[11px] uppercase tracking-wider text-muted">
                  Seed year (negative for BCE)
                </label>
                <input
                  inputMode="numeric"
                  value={yearStr}
                  onChange={(e) => setYearStr(e.target.value.replace(/[^0-9-]/g, '').slice(0, 12))}
                  placeholder="1903"
                  className="focus-ring tabular w-40 rounded-xs border bg-sediment px-3 py-2 font-mono text-sm text-ink placeholder:text-faint hairline"
                />
                {yearStr.length > 0 && !yearValid && (
                  <p className="mt-1 text-xs text-rust">Enter a whole year, e.g. 1903 or -300 for 300 BCE.</p>
                )}
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                onClick={() => {
                  reset();
                  onClose();
                }}
                className="focus-ring rounded-xs border bg-sediment px-4 py-2 font-mono text-xs uppercase tracking-wider text-muted transition-colors hover:text-ink hairline"
              >
                Cancel
              </button>
              <button
                onClick={submit}
                disabled={!valid || disabled}
                className="focus-ring rounded-xs border border-clay bg-clay px-5 py-2 font-mono text-xs uppercase tracking-wider text-paper transition-colors hover:bg-[#8f4623] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Lay the seed band
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  max,
  invalid,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  max: number;
  invalid: boolean;
}) {
  return (
    <div>
      <label className="mb-1 block font-mono text-[11px] uppercase tracking-wider text-muted">{label}</label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value.slice(0, max))}
        placeholder={placeholder}
        className={`focus-ring w-full rounded-xs border bg-sediment px-3 py-2 text-sm text-ink placeholder:text-faint hairline ${
          invalid ? 'border-rust/50' : ''
        }`}
      />
      <div className="mt-1 flex justify-end">
        <span className="tabular font-mono text-[10px] text-faint">
          {value.trim().length}/{max}
        </span>
      </div>
    </div>
  );
}
