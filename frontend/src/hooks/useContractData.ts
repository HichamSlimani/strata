'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { fetchTimelines, fetchStats, IS_DEPLOYED, type Timeline, type Stats } from '@/lib/contract';

const POLL_MS = 90_000;

export interface ContractData {
  timelines: Timeline[];
  stats: Stats;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  setTxInFlight: (v: boolean) => void;
}

export function useContractData(): ContractData {
  const [timelines, setTimelines] = useState<Timeline[]>([]);
  const [stats, setStats] = useState<Stats>({ timelines: 0, placed: 0 });
  const [loading, setLoading] = useState<boolean>(IS_DEPLOYED);
  const [error, setError] = useState<string | null>(null);

  const alive = useRef(true);
  const txInFlight = useRef(false);

  const load = useCallback(async () => {
    if (!IS_DEPLOYED) {
      setLoading(false);
      return;
    }
    try {
      const list = await fetchTimelines(0);
      if (!alive.current) return;
      setTimelines(list);
      setError(null);
      try {
        const s = await fetchStats();
        if (alive.current) setStats(s);
      } catch {
        // Derive from the loaded page if the stats read is rate limited.
        if (alive.current) {
          const placed = list.reduce((acc, t) => acc + Math.max(0, t.events.length - 1), 0);
          setStats({ timelines: list.length, placed });
        }
      }
    } catch (e) {
      if (alive.current) setError(String((e as { message?: string })?.message ?? e ?? 'read failed'));
    } finally {
      if (alive.current) setLoading(false);
    }
  }, []);

  const refresh = useCallback(async () => {
    await load();
  }, [load]);

  const setTxInFlight = useCallback((v: boolean) => {
    txInFlight.current = v;
  }, []);

  useEffect(() => {
    alive.current = true;
    load();
    const id = setInterval(() => {
      if (!txInFlight.current) load();
    }, POLL_MS);
    return () => {
      alive.current = false;
      clearInterval(id);
    };
  }, [load]);

  // Stats derived client-side as a fallback view of the loaded list.
  const derived = useMemo<Stats>(() => {
    if (stats.timelines > 0 || stats.placed > 0) return stats;
    const placed = timelines.reduce((acc, t) => acc + Math.max(0, t.events.length - 1), 0);
    return { timelines: timelines.length, placed };
  }, [stats, timelines]);

  return { timelines, stats: derived, loading, error, refresh, setTxInFlight };
}
