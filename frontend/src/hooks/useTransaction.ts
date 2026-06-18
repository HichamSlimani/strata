'use client';

import { useCallback, useRef, useState } from 'react';
import {
  makeWalletClient,
  pollUntilDecided,
  friendlyError,
  type LeaderDraft,
  type WalletClient,
} from '@/lib/contract';

export type TxPhase = 'idle' | 'wallet' | 'submitted' | 'consensus' | 'confirmed' | 'error';

export interface TxState {
  phase: TxPhase;
  liveStatus: string;
  draft: LeaderDraft | null;
  hash: `0x${string}` | null;
  error: string | null;
}

const INITIAL: TxState = { phase: 'idle', liveStatus: '', draft: null, hash: null, error: null };

export function useTransaction(account: `0x${string}` | null) {
  const [tx, setTx] = useState<TxState>(INITIAL);
  const busy = useRef(false);

  const reset = useCallback(() => {
    busy.current = false;
    setTx(INITIAL);
  }, []);

  const run = useCallback(
    async (
      send: (client: WalletClient) => Promise<`0x${string}` | { hash: `0x${string}` } | string>,
    ): Promise<{ ok: boolean; status: string; draft: LeaderDraft | null }> => {
      if (busy.current || !account) return { ok: false, status: 'IDLE', draft: null };
      busy.current = true;
      setTx({ ...INITIAL, phase: 'wallet' });
      try {
        const client = makeWalletClient(account);
        const res = await send(client);
        const hash = (typeof res === 'string' ? res : (res as { hash: `0x${string}` }).hash) as `0x${string}`;
        setTx((s) => ({ ...s, phase: 'submitted', hash }));

        const out = await pollUntilDecided(client, hash, (status, draft) => {
          setTx((s) => ({ ...s, phase: 'consensus', liveStatus: status, draft: draft ?? s.draft }));
        });

        if (out.status === 'ACCEPTED' || out.status === 'FINALIZED') {
          setTx((s) => ({ ...s, phase: 'confirmed', liveStatus: out.status, draft: out.draft ?? s.draft }));
          busy.current = false;
          return { ok: true, status: out.status, draft: out.draft };
        }
        setTx((s) => ({
          ...s,
          phase: 'error',
          liveStatus: out.status,
          error:
            out.status === 'UNDETERMINED'
              ? 'Validators could not converge on a year for this event. Try rephrasing it.'
              : out.status === 'TIMEOUT'
                ? 'The network is congested. Your inscription may still settle, check back shortly.'
                : `The transaction ended as ${out.status}.`,
        }));
        busy.current = false;
        return { ok: false, status: out.status, draft: out.draft };
      } catch (e) {
        setTx((s) => ({ ...s, phase: 'error', error: friendlyError(e) }));
        busy.current = false;
        return { ok: false, status: 'ERROR', draft: null };
      }
    },
    [account],
  );

  return { tx, run, reset };
}
