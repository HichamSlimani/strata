# Strata

A field survey of time, run on-chain. Strata treats a shared timeline as a geological core sample: contributors inscribe events, and a Chronologist AI determines the year each one belongs to, settling that point in time under GenLayer validator consensus. Events that fit the established order settle into the core like sediment, in strict chronological order. Events that contradict it drop to a rejected survey log instead of corrupting the record.

## The problem it answers

A naive "shared history" app stores whatever anyone submits, in the order they click submit. That is not history, it is a feed. The hard part is placement: does a claim actually fit the sequence already laid down, and if so, where? That judgment is subjective enough to resist a fixed rule, yet consequential enough that no single server should own it. Strata puts the judgment under consensus.

## What the chain decides

The settlement value is a **year**, a concrete point in time, never a rating or a quality grade. When an event is inscribed, the Chronologist reads the timeline's established, time-ordered events plus the new one and returns a single determined year (negative integers for BCE), or a sentinel value meaning the event is an anachronism that cannot be coherently placed.

Validators do not trust the leader. Each one independently re-runs the placement and the transaction only settles if a quorum agrees on the determined year within a tolerance band that widens for years further from the origin. The contract then derives the outcome deterministically from the agreed year: a real year inserts the event into the list, re-sorted ascending so the core stays in order; the sentinel logs an anachronism without inserting it. The prose reasoning shown in the UI is the lead chronologist's draft; only the year is what the network commits to.

## Contract surface

`Strata` (GenVM Python, pinned runner) exposes:

| Method | Kind | What it does |
| --- | --- | --- |
| `found_timeline(title, seed_event, seed_year)` | write | Deterministic. Opens a core with one seed band as its datum, returns `tl-<n>`. |
| `inscribe(timeline_id, event_text)` | write | The AI consensus write. Determines a year and either sorts the event into the core or logs it as an anachronism. |
| `get_timelines(start)` | view | Newest-first page of up to 20 timelines, each with its ordered events and recent rejects. |
| `get_timeline(timeline_id)` | view | One timeline's full record. |
| `get_stats()` | view | `{ timelines, placed }`, derived from on-chain counters. |

Design notes that matter: deterministic guards run before any model call, the event text is treated strictly as untrusted data inside the prompt, integers are clamped, the validator anchors agreement only on the year with a both-reject gate so a placement and an anachronism never agree, and a deterministic backstop keeps the event list sorted and the reject log capped at the twelve most recent. No floats, no value transfer.

## Frontend

Next.js 14 with static export, `genlayer-js` for all chain reads and writes, Framer Motion for the choreography. The page is not a card grid with a modal. It is a stratigraphic survey: a clipboard header strip, an instrument readout of live stats, then a master-detail split where the survey index sits beside the live core sample. The core reads recent-at-top to ancient-at-bottom, each accepted event a sediment band toned by its depth. The signature screen stages the real transaction lifecycle as the Chronologist locating a year and a new band sliding into the right depth, or a stamp dropping an anachronism into the reject log, with the leader draft peeked mid-consensus. Reads poll slowly and pause during a write; stats are derived client-side; the data panel is wrapped in an error boundary with retry and a diagnostic.

## Run it locally

```bash
cd frontend
npm install
npm run dev
```

Reading the core needs no wallet. To found a timeline or inscribe an event, connect a browser wallet on GenLayer Bradbury Testnet and claim test GEN from the faucet (network fees are mostly refunded after an AI write).

## Build, lint, test

```bash
genvm-lint lint contracts/contract.py            # AST + structure
gltest tests/integration/ -v -s --network studionet   # real leader+validator consensus
cd frontend && npm run build                      # static export to out/
node scripts/no-emoji.js                           # emoji gate
```

The consensus logic is validated on StudioNet before any Bradbury deploy, so a slow testnet write is never where a validator bug is discovered.

## Design

Art direction: a geological core sample under field-survey light. Pale sediment-paper ground (`#f0ebe1`), ochre-clay rule lines (`#a6552c`), teal verified layers (`#3f7d74`). Type is Roboto Slab for display, IBM Plex Sans for body, JetBrains Mono for figures and addresses. Style system: Immersive Scrollytelling, Generative Background Art, and Reactive Kinetic Typography. Built with the create-genlayer-project pipeline and the design-taste-frontend, gpt-taste, and minimalist-ui craft skills.

## Coordinates

```
live      https://hichamslimani.github.io/strata/
contract  see frontend/src/lib/contract.ts (CONTRACT_ADDRESS) on the Bradbury explorer
explorer  https://explorer-bradbury.genlayer.com
faucet    https://testnet-faucet.genlayer.foundation/
```

Strata keeps only two things on-chain: the timelines it accepted and the claims it refused. Both are the record.
