import { createClient } from 'genlayer-js';
import { testnetBradbury } from 'genlayer-js/chains';

// strata intelligent contract on GenLayer Bradbury Testnet.
// The contract address is wired in after deploy. Until then it is the zero
// address, IS_DEPLOYED is false, and the UI shows a survey-not-yet-cored state.
export const CONTRACT_ADDRESS = '0x8DFEdDc41a8c2E7ca4CF0D85CC100F066F510448';
// Deploy tx hash, typed string so the literal comparison below never trips TS2367.
export const DEPLOY_TX: string = '0x5769b27fb35cfcc03ac6d00e0cf534182b050a6bd6faa846d69b99af70ff6b43';

const ZERO: string = '0x0000000000000000000000000000000000000000';
export const IS_DEPLOYED: boolean = CONTRACT_ADDRESS !== ZERO;

export const EXPLORER = 'https://explorer-bradbury.genlayer.com';
export const FAUCET = 'https://testnet-faucet.genlayer.foundation/';

// Sentinel year the Chronologist returns to mean ANACHRONISM.
export const SENTINEL = -999999;

export const BRADBURY_PARAMS = {
  chainId: '0x107D', // 4221
  chainName: 'GenLayer Bradbury Testnet',
  nativeCurrency: { name: 'GEN', symbol: 'GEN', decimals: 18 },
  rpcUrls: ['https://rpc-bradbury.genlayer.com'],
  blockExplorerUrls: ['https://explorer-bradbury.genlayer.com/'],
};

export const readClient = createClient({ chain: testnetBradbury });

export const makeWalletClient = (account: `0x${string}`) =>
  createClient({ chain: testnetBradbury, account });

export type WalletClient = ReturnType<typeof makeWalletClient>;

const ADDRESS = CONTRACT_ADDRESS as `0x${string}`;

export const shortAddr = (a: string, lead = 6, tail = 4): string => {
  const s = String(a ?? '');
  if (s.length <= lead + tail + 1) return s;
  return `${s.slice(0, lead)}\u2026${s.slice(-tail)}`;
};

// ---- bounds mirrored from the contract -----------------------------------

export const LIMITS = {
  title: { min: 1, max: 100 },
  event: { min: 1, max: 200 },
} as const;

// ---- record shapes -------------------------------------------------------

export interface StrataEvent {
  year: number;
  text: string;
  by: string;
}

export interface Reject {
  text: string;
  reason: string;
  by: string;
}

export interface Timeline {
  id: string;
  title: string;
  author: string;
  created: string;
  events: StrataEvent[];
  rejects: Reject[];
}

export interface Stats {
  timelines: number;
  placed: number;
}

// ---- resilient reads -----------------------------------------------------

export async function withRpcRetry<T>(fn: () => Promise<T>, tries = 4): Promise<T> {
  let last: unknown;
  for (let i = 0; i < tries; i++) {
    try {
      return await fn();
    } catch (e) {
      last = e;
      // "not found" is included: a freshly deployed contract or a just-sent tx
      // can briefly read as missing while the node catches up.
      if (!/rate limit|429|timeout|network|fetch|too many|not found/i.test(String(e))) throw e;
      // backoff: 2.5s, 5s, 10s, 20s
      await new Promise((r) => setTimeout(r, 2500 * 2 ** i));
    }
  }
  throw last;
}

function toRecord<T>(value: unknown): T {
  if (value instanceof Map) {
    const obj: Record<string, unknown> = {};
    for (const [k, v] of value.entries()) obj[String(k)] = normalize(v);
    return obj as T;
  }
  return value as T;
}

function normalize(value: unknown): unknown {
  if (value instanceof Map) return toRecord(value);
  if (Array.isArray(value)) return value.map(normalize);
  if (typeof value === 'bigint') return value.toString();
  return value;
}

function num(v: unknown): number {
  if (typeof v === 'number') return v;
  if (typeof v === 'bigint') return Number(v);
  const n = Number(String(v ?? '0'));
  return Number.isFinite(n) ? n : 0;
}

function str(v: unknown): string {
  return String(v ?? '');
}

function asEvent(raw: unknown): StrataEvent {
  const r = toRecord<Record<string, unknown>>(raw);
  return { year: num(r.year), text: str(r.text), by: str(r.by) };
}

function asReject(raw: unknown): Reject {
  const r = toRecord<Record<string, unknown>>(raw);
  return { text: str(r.text), reason: str(r.reason), by: str(r.by) };
}

export function asTimeline(raw: unknown): Timeline {
  const r = toRecord<Record<string, unknown>>(raw);
  const events = Array.isArray(r.events)
    ? (normalize(r.events) as unknown[]).map(asEvent)
    : [];
  const rejects = Array.isArray(r.rejects)
    ? (normalize(r.rejects) as unknown[]).map(asReject)
    : [];
  // Keep events sorted ascending by year for a stable sediment read.
  events.sort((a, b) => a.year - b.year);
  return {
    id: str(r.id),
    title: str(r.title),
    author: str(r.author),
    created: str(r.created),
    events,
    rejects,
  };
}

export async function fetchTimelines(start = 0): Promise<Timeline[]> {
  const raw = await withRpcRetry(() =>
    readClient.readContract({ address: ADDRESS, functionName: 'get_timelines', args: [BigInt(start)] }),
  );
  const arr = (normalize(raw) as unknown[]) ?? [];
  return arr.map(asTimeline);
}

export async function fetchTimeline(timelineId: string): Promise<Timeline | null> {
  const raw = await withRpcRetry(() =>
    readClient.readContract({ address: ADDRESS, functionName: 'get_timeline', args: [timelineId] }),
  );
  const r = toRecord<Record<string, unknown>>(normalize(raw));
  if (!r || !r.id) return null;
  return asTimeline(r);
}

export async function fetchStats(): Promise<Stats> {
  const raw = await withRpcRetry(() =>
    readClient.readContract({ address: ADDRESS, functionName: 'get_stats', args: [] }),
  );
  const r = toRecord<Record<string, unknown>>(normalize(raw));
  return { timelines: num(r.timelines), placed: num(r.placed) };
}

// ---- writes --------------------------------------------------------------

export function foundTimeline(
  client: WalletClient,
  title: string,
  seedEvent: string,
  seedYear: number,
) {
  return client.writeContract({
    address: ADDRESS,
    functionName: 'found_timeline',
    args: [title, seedEvent, BigInt(Math.trunc(seedYear))],
    value: 0n,
  });
}

export function inscribeEvent(client: WalletClient, timelineId: string, eventText: string) {
  return client.writeContract({
    address: ADDRESS,
    functionName: 'inscribe',
    args: [timelineId, eventText],
    value: 0n,
  });
}

// ---- transaction polling -------------------------------------------------

const STATUS_NAME: Record<string, string> = {
  '1': 'PENDING',
  '2': 'PROPOSING',
  '3': 'COMMITTING',
  '4': 'REVEALING',
  '5': 'ACCEPTED',
  '6': 'UNDETERMINED',
  '7': 'FINALIZED',
  '8': 'CANCELED',
  '12': 'VALIDATORS_TIMEOUT',
  '13': 'LEADER_TIMEOUT',
};

export const statusName = (s: unknown): string =>
  STATUS_NAME[String(s)] ?? String(s ?? 'PENDING').toUpperCase();

// LEADER_TIMEOUT / VALIDATORS_TIMEOUT are intentionally absent: the network
// rotates the leader and retries, so keep polling through them.
const TERMINAL = new Set(['ACCEPTED', 'FINALIZED', 'UNDETERMINED', 'CANCELED']);

export interface LeaderDraft {
  year?: number;
  reason?: string;
}

function pick(obj: unknown, key: string): unknown {
  if (obj instanceof Map) return obj.get(key);
  if (obj && typeof obj === 'object') return (obj as Record<string, unknown>)[key];
  return undefined;
}

export function extractLeaderDraft(tx: unknown): LeaderDraft | null {
  try {
    const receipts = pick(pick(tx, 'consensus_data'), 'leader_receipt');
    const first = Array.isArray(receipts) ? receipts[0] : receipts;
    const b64 = pick(pick(first, 'eq_outputs'), '0');
    if (typeof b64 !== 'string' || b64.length === 0) return null;
    const text = atob(b64);
    for (let i = text.length - 1; i >= 0; i--) {
      if (text[i] !== '{') continue;
      try {
        const obj = JSON.parse(text.slice(i)) as Record<string, unknown>;
        if (obj && typeof obj === 'object' && ('year' in obj || 'reason' in obj)) {
          return {
            year: obj.year !== undefined ? num(obj.year) : undefined,
            reason: obj.reason !== undefined ? str(obj.reason) : undefined,
          };
        }
      } catch {
        /* keep scanning toward the start for a parseable object */
      }
    }
    return null;
  } catch {
    return null;
  }
}

export async function pollUntilDecided(
  client: WalletClient,
  hash: `0x${string}`,
  onUpdate?: (status: string, draft: LeaderDraft | null) => void,
): Promise<{ status: string; draft: LeaderDraft | null }> {
  let draft: LeaderDraft | null = null;
  for (let i = 0; i < 150; i++) {
    const tx = await client
      .getTransaction({ hash } as Parameters<typeof client.getTransaction>[0])
      .catch(() => null);
    const status = statusName(tx ? (tx as { status?: unknown }).status : 'PENDING');
    draft = extractLeaderDraft(tx) ?? draft;
    onUpdate?.(status, draft);
    if (TERMINAL.has(status)) return { status, draft };
    await new Promise((r) => setTimeout(r, 8000));
  }
  return { status: 'TIMEOUT', draft };
}

// ---- friendly error mapping ----------------------------------------------

export function friendlyError(e: unknown): string {
  const msg = String((e as { message?: string })?.message ?? e ?? '');
  if (/LackOfFundForMaxFee|insufficient funds|max fee/i.test(msg))
    return 'Your wallet is below the fee reserve for AI transactions (mostly refunded). Claim testnet GEN from the faucet and retry.';
  if (/reject|denied|4001|user rejected/i.test(msg)) return 'You cancelled the signature.';
  if (/rate limit|429|too many/i.test(msg)) return 'The network is rate limiting requests. Wait a moment and retry.';
  if (/timeout/i.test(msg)) return 'The network is congested. Your inscription is still being processed.';
  if (/not found/i.test(msg)) return 'No contract at the configured address yet. It may still be propagating.';
  if (/execution reverted|reverted/i.test(msg)) return 'The contract rejected this action. Check the rules and try again.';
  return msg.slice(0, 200) || 'Something went wrong. Please retry.';
}
