'use client';

import { useCallback, useEffect, useState } from 'react';
import { BRADBURY_PARAMS } from '@/lib/contract';

type Eip1193 = {
  request: (args: { method: string; params?: unknown[] | object }) => Promise<unknown>;
  on?: (event: string, handler: (...a: unknown[]) => void) => void;
  removeListener?: (event: string, handler: (...a: unknown[]) => void) => void;
};

function getProvider(): Eip1193 | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as { ethereum?: Eip1193 };
  return w.ethereum ?? null;
}

const TARGET_CHAIN = BRADBURY_PARAMS.chainId.toLowerCase();

export interface WalletState {
  address: `0x${string}` | null;
  chainId: string | null;
  connecting: boolean;
  hasProvider: boolean;
  onTarget: boolean;
  error: string | null;
}

export function useWallet() {
  const [state, setState] = useState<WalletState>({
    address: null,
    chainId: null,
    connecting: false,
    hasProvider: false,
    onTarget: false,
    error: null,
  });

  useEffect(() => {
    setState((s) => ({ ...s, hasProvider: !!getProvider() }));
  }, []);

  const refreshChain = useCallback(async () => {
    const p = getProvider();
    if (!p) return;
    try {
      const cid = (await p.request({ method: 'eth_chainId' })) as string;
      setState((s) => ({ ...s, chainId: cid, onTarget: String(cid).toLowerCase() === TARGET_CHAIN }));
    } catch {
      /* ignore */
    }
  }, []);

  const connect = useCallback(async () => {
    const p = getProvider();
    if (!p) {
      setState((s) => ({ ...s, error: 'No wallet detected. Install MetaMask to inscribe events.' }));
      return;
    }
    setState((s) => ({ ...s, connecting: true, error: null }));
    try {
      const accounts = (await p.request({ method: 'eth_requestAccounts' })) as string[];
      try {
        await p.request({ method: 'wallet_addEthereumChain', params: [BRADBURY_PARAMS] });
      } catch {
        /* chain may already exist */
      }
      try {
        await p.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: BRADBURY_PARAMS.chainId }],
        });
      } catch {
        /* user may decline switch */
      }
      const cid = (await p.request({ method: 'eth_chainId' })) as string;
      setState({
        address: (accounts?.[0] ?? null) as `0x${string}` | null,
        chainId: cid,
        connecting: false,
        hasProvider: true,
        onTarget: String(cid).toLowerCase() === TARGET_CHAIN,
        error: null,
      });
    } catch (e) {
      const msg = String((e as { message?: string })?.message ?? e ?? '');
      setState((s) => ({
        ...s,
        connecting: false,
        error: /reject|denied|4001/i.test(msg) ? 'You cancelled the connection.' : 'Could not connect the wallet.',
      }));
    }
  }, []);

  const disconnect = useCallback(() => {
    setState((s) => ({ ...s, address: null }));
  }, []);

  useEffect(() => {
    const p = getProvider();
    if (!p?.on) return;
    const onAccounts = (...a: unknown[]) => {
      const accs = (a[0] as string[]) ?? [];
      setState((s) => ({ ...s, address: (accs[0] ?? null) as `0x${string}` | null }));
    };
    const onChain = (...a: unknown[]) => {
      const cid = String(a[0] ?? '');
      setState((s) => ({ ...s, chainId: cid, onTarget: cid.toLowerCase() === TARGET_CHAIN }));
    };
    p.on('accountsChanged', onAccounts);
    p.on('chainChanged', onChain);
    return () => {
      p.removeListener?.('accountsChanged', onAccounts);
      p.removeListener?.('chainChanged', onChain);
    };
  }, []);

  return { ...state, connect, disconnect, refreshChain };
}
