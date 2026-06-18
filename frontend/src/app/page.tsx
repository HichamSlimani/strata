'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, Clock } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { BackgroundArt } from '@/components/BackgroundArt';
import { SurveyReadout } from '@/components/SurveyReadout';
import { TimelineRail } from '@/components/TimelineRail';
import { CoreColumn } from '@/components/CoreColumn';
import { RejectLog } from '@/components/RejectLog';
import { InscribeComposer } from '@/components/InscribeComposer';
import { FoundTimelineModal, type FoundValues } from '@/components/FoundTimelineModal';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { ConsensusStage } from '@/components/ConsensusStage';
import { Procedure } from '@/components/Procedure';
import { CoreSkeleton, EmptyCore, CoreError } from '@/components/States';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { ToastProvider, useToast } from '@/components/Toast';
import { useWallet } from '@/hooks/useWallet';
import { useContractData } from '@/hooks/useContractData';
import { useTransaction } from '@/hooks/useTransaction';
import {
  foundTimeline,
  inscribeEvent,
  IS_DEPLOYED,
  SENTINEL,
  FAUCET,
  type WalletClient,
} from '@/lib/contract';

type Pending =
  | { type: 'found'; values: FoundValues }
  | { type: 'inscribe'; timelineId: string; text: string }
  | null;

function Survey() {
  const wallet = useWallet();
  const data = useContractData();
  const toast = useToast();
  const { tx, run, reset } = useTransaction(wallet.address);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [foundOpen, setFoundOpen] = useState(false);
  const [pending, setPending] = useState<Pending>(null);
  const [composerKey, setComposerKey] = useState(0);
  const [highlightYear, setHighlightYear] = useState<number | null>(null);
  const [stageKind, setStageKind] = useState<'found' | 'inscribe'>('inscribe');
  const [stageEvent, setStageEvent] = useState('');
  const selectNewest = useRef(false);

  // Keep a valid selection as the list loads or changes.
  useEffect(() => {
    if (data.timelines.length === 0) return;
    if (selectNewest.current) {
      setSelectedId(data.timelines[0].id);
      selectNewest.current = false;
      return;
    }
    if (!selectedId || !data.timelines.some((t) => t.id === selectedId)) {
      setSelectedId(data.timelines[0].id);
    }
  }, [data.timelines, selectedId]);

  const selected = useMemo(
    () => data.timelines.find((t) => t.id === selectedId) ?? data.timelines[0] ?? null,
    [data.timelines, selectedId],
  );

  const connectedReady = !!wallet.address && wallet.onTarget;

  const requireConnect = useCallback(() => {
    if (!wallet.address) {
      wallet.connect();
      return false;
    }
    if (!wallet.onTarget) {
      toast.push({ kind: 'info', message: 'Switch your wallet to Bradbury Testnet to inscribe.' });
      return false;
    }
    return true;
  }, [wallet, toast]);

  const execute = useCallback(
    async (action: Exclude<Pending, null>) => {
      setPending(null);
      setFoundOpen(false);
      setHighlightYear(null);
      setStageKind(action.type);
      setStageEvent(action.type === 'found' ? action.values.seedEvent : action.text);
      data.setTxInFlight(true);
      const loadingId = toast.push({
        kind: 'loading',
        message:
          action.type === 'found'
            ? 'Laying the seed band, confirm in your wallet.'
            : 'The Chronologist is locating the year, confirm in your wallet.',
      });

      const res = await run(async (client: WalletClient) => {
        if (action.type === 'found') {
          return foundTimeline(client, action.values.title, action.values.seedEvent, action.values.seedYear);
        }
        return inscribeEvent(client, action.timelineId, action.text);
      });

      toast.dismiss(loadingId);

      if (res.ok) {
        if (action.type === 'found') {
          selectNewest.current = true;
          toast.push({ kind: 'success', message: 'Core founded. The seed band is laid.' });
        } else {
          const anach = res.draft?.year === SENTINEL;
          if (anach) {
            toast.push({ kind: 'info', message: 'Turned away as an anachronism, logged in the rejected survey.' });
          } else {
            toast.push({ kind: 'success', message: 'Event cored into the timeline in chronological order.' });
            if (res.draft?.year !== undefined) setHighlightYear(res.draft.year);
          }
          setComposerKey((k) => k + 1);
        }
        await data.refresh();
      } else {
        toast.push({ kind: 'error', message: tx.error ?? 'The transaction did not settle. Please retry.' });
      }
      data.setTxInFlight(false);
    },
    [data, run, toast, tx.error],
  );

  const onFoundRequest = useCallback((values: FoundValues) => {
    setPending({ type: 'found', values });
  }, []);

  const onInscribeRequest = useCallback(
    (text: string) => {
      if (!selected) return;
      if (!requireConnect()) return;
      setPending({ type: 'inscribe', timelineId: selected.id, text });
    },
    [selected, requireConnect],
  );

  const closeStage = useCallback(() => {
    reset();
    setHighlightYear((y) => y);
  }, [reset]);

  return (
    <div className="relative min-h-[100dvh]">
      <BackgroundArt />
      <Header wallet={wallet} />

      {/* survey masthead: the hero IS the live core, preceded by a thin instrument strip */}
      <SurveyReadout stats={data.stats} connected={!!wallet.address} />

      <main className="mx-auto max-w-[1320px] px-4 pb-10 pt-8 sm:px-6">
        <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-xs border bg-paper px-2.5 py-1 hairline">
              <Clock className="h-3.5 w-3.5 text-clay" />
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
                the live core
              </span>
            </div>
            <h1 className="mt-3 font-display text-3xl font-800 leading-[1.05] tracking-tight text-ink sm:text-[2.7rem]">
              History only holds if nothing<br className="hidden sm:block" /> sits in the wrong layer.
            </h1>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-muted">
              Read the chain as a core sample. A Chronologist places each inscribed event at the year it belongs
              and turns anachronisms away, settled by validator consensus.
            </p>
          </div>
          {!IS_DEPLOYED && (
            <div className="rounded-sm border border-clay/40 bg-clay/5 px-4 py-3 text-sm text-muted">
              The core is pending. The contract address is being wired in.
            </div>
          )}
        </div>

        {/* master-detail split: the survey index and the core sample */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[300px_1fr]">
          <aside className="lg:sticky lg:top-[112px] lg:self-start">
            <TimelineRail
              timelines={data.timelines}
              selectedId={selected?.id ?? null}
              onSelect={setSelectedId}
              onFound={() => setFoundOpen(true)}
            />
            {!wallet.address && data.timelines.length > 0 && (
              <p className="mt-3 px-1 font-mono text-[10px] leading-relaxed text-faint">
                Reading the core needs no wallet. Connect only to found a timeline or inscribe an event.
              </p>
            )}
          </aside>

          <section className="min-w-0">
            <ErrorBoundary>
              {data.loading && data.timelines.length === 0 ? (
                <CoreSkeleton />
              ) : data.error && data.timelines.length === 0 ? (
                <CoreError message={data.error} onRetry={data.refresh} />
              ) : !selected ? (
                <EmptyCore onFound={() => (requireConnect() ? setFoundOpen(true) : undefined)} />
              ) : (
                <div className="space-y-5">
                  <CoreColumn timeline={selected} highlightYear={highlightYear} />
                  <InscribeComposer
                    key={`${selected.id}-${composerKey}`}
                    timelineTitle={selected.title}
                    onRequest={onInscribeRequest}
                    disabled={tx.phase !== 'idle'}
                    connected={connectedReady}
                    onConnect={() => requireConnect()}
                  />
                  <RejectLog rejects={selected.rejects} />
                </div>
              )}
            </ErrorBoundary>

            {data.loading && data.timelines.length > 0 && (
              <p className="mt-3 font-mono text-[10px] uppercase tracking-wider text-faint">
                refreshing the core from chain
              </p>
            )}
          </section>
        </div>

        <div className="mt-10 flex items-center justify-center">
          <a
            href="#procedure"
            className="focus-ring inline-flex items-center gap-2 rounded-xs border bg-paper px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-faint transition-colors hover:text-clay hairline"
          >
            the logging procedure <ArrowDown className="h-3 w-3" />
          </a>
        </div>
      </main>

      <div id="procedure">
        <Procedure />
      </div>

      <Footer />

      {/* faucet helper for first-time surveyors */}
      {wallet.address && !wallet.onTarget && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed bottom-5 left-5 z-[60] max-w-xs rounded-sm border border-clay/40 bg-paper px-3 py-2 text-xs text-muted shadow-lg hairline"
        >
          Wrong network. Switch to Bradbury, then{' '}
          <a href={FAUCET} target="_blank" rel="noreferrer" className="text-teal underline underline-offset-2">
            claim test GEN
          </a>
          .
        </motion.div>
      )}

      <FoundTimelineModal
        open={foundOpen}
        onClose={() => setFoundOpen(false)}
        onRequest={onFoundRequest}
        disabled={tx.phase !== 'idle'}
      />

      <ConfirmDialog
        open={pending !== null}
        title={pending?.type === 'found' ? 'Found this timeline?' : 'Core this event?'}
        body={
          pending?.type === 'found'
            ? 'A new core will be opened with this seed band as its datum.'
            : 'The Chronologist will determine the year for this event and either settle it into the core or turn it away as an anachronism.'
        }
        confirmLabel={pending?.type === 'found' ? 'Found core' : 'Send to Chronologist'}
        onConfirm={() => pending && execute(pending)}
        onCancel={() => setPending(null)}
      />

      <ConsensusStage tx={tx} kind={stageKind} eventText={stageEvent} onClose={closeStage} />
    </div>
  );
}

export default function Page() {
  return (
    <ToastProvider>
      <Survey />
    </ToastProvider>
  );
}
