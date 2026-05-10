@AGENTS.md

# Intake — Hackathon Context (20 min remaining)

You are continuing a hackathon build. Everything below is current as of handoff. Read this whole file before touching code.

## What this is

A demo of an **adaptive medical/vet intake receptionist**. A Tavus video avatar talks to the user; what they say drives a Gemini-backed agent that emits A2UI tool calls; each tool call mutates a live canvas of "organism" components (BodyMap, SymptomChips, TriageResult, AppointmentFinder, etc.). The completed intake is appended to `data/intakes.csv`. Deployed on Daytona.

Originally a static mockup with hardcoded scenes — already converted to live mode.

## Stack

- **Framework:** Next.js 16 (App Router), React 19, Tailwind 4, TypeScript, Zustand
- **LLM:** Gemini (`@google/generative-ai`) — model `gemini-2.0-flash-exp` w/ fallback to `gemini-1.5-flash`
- **Avatar:** Tavus CVI (Conversational Video Interface) — iframe embed
- **Storage:** CSV append at `data/intakes.csv` (Notion is a TODO stretch)
- **Deploy:** Daytona — `.daytona/devcontainer.json` configured

## Run it (locally)

```bash
cd /Users/lordamdal/Developer/Hackathon/intake
npm install            # idempotent
npm run dev            # http://localhost:3000
```

Env vars live in `.env.local` (already populated, gitignored). See `.env.example` for the schema.

## Architecture — 4 moving parts and their contracts

```
[Tavus iframe] ──speaks to user──┐
                                 │ (parallel paths into the same store)
[Chat input box] ──text──► POST /api/agent ──► Gemini ──tool calls──┐
                                                                     ▼
                                                  [useDemoStore.applyToolResult]
                                                                     │
                                                                     ▼
                                              [CanvasPane re-renders organisms]
                                                                     │
                                       on `complete_intake` ──► appendIntake() ──► data/intakes.csv
```

### 1. Live store — `lib/demo/store.ts`

Single Zustand store, `useDemoStore`. Shape:

```ts
interface IntakeStore {
  canvas: CanvasState;            // mutable; what CanvasPane reads
  protocol: ProtocolState;        // append-only A2UI message log; what ProtocolPane reads
  history: ChatMessage[];         // chat history; what ChatPane reads
  transcript: string;             // current live caption
  conversationUrl: string | null; // Tavus conversation URL
  pushUserSay(text): void;
  pushAgentSay(text): void;
  setTranscript(text): void;
  applyToolResult(name, args): void;  // ⭐ central mutation point
  setConversationUrl(url): void;
  reset(): void;
}
```

Seeded from `SCENES[0]` so the page boots into the existing first screen. The original `SCENES` array still lives in `lib/demo/scenes.ts` — keep it untouched as a backup demo path.

### 2. Gemini route — `app/api/agent/route.ts`

`POST { userText, history } → { agentText, toolCalls: [{name, args}] }`

Five tool names (must match `applyToolResult` cases exactly):
- `set_patient(mode, patient?, narrator?)` → updates PatientCard
- `mark_symptoms(species, marked?, vocabulary?, selected?)` → BodyMap + SymptomChips
- `assess_triage(urgencyLabel, sevLevel, assessment, recommendation)` → TriageResult
- `book_appointment(clinicId, time, provider, ...)` → AppointmentFinder + NextStepsCard
- `complete_intake(...)` → triggers CSV append, no canvas change

Tool arg shapes mirror the Zod schemas in `lib/a2ui/schema.ts` and the organism prop shapes in `lib/demo/scenes.ts` — when adding/changing a tool, update both.

**Mock fallback:** if `GEMINI_API_KEY` is missing OR `@google/generative-ai` import fails, the route returns deterministic scripted tool calls keyed off `history.length` + keywords. The demo runs offline.

After `complete_intake`, the route does `await import('@/lib/storage/csv').then(m => m.appendIntake(args))` inside try/catch.

### 3. Tavus avatar — `app/api/tavus/conversation/route.ts` + `components/molecules/TavusFrame.tsx`

`POST /api/tavus/conversation → { conversationUrl }` calls Tavus `POST /v2/conversations` server-side. `TavusFrame` fetches once on mount and renders an iframe with `allow="camera; microphone; autoplay; display-capture; fullscreen"`.

If Tavus envs missing → server returns `{ mock: true }` and `TavusFrame` falls back to the static SVG `<Avatar>` + `<Waveform>` so the demo still shows something.

CSP for the iframe is in `next.config.ts` (allows `*.tavus.io` and `*.daily.co`).

**Important:** the Tavus persona has its OWN LLM context — it will speak independently. The chat input + Gemini route is what actually drives the canvas. Two separate paths, by design, for demo determinism. Don't try to wire Tavus transcripts into the agent route unless you have time; it's a known follow-up.

### 4. CSV persistence — `lib/storage/csv.ts`

`appendIntake(row: IntakeRow): Promise<void>`. Writes to `process.env.INTAKE_CSV_PATH ?? path.join(process.cwd(), 'data', 'intakes.csv')`. Auto-creates dir + header row. Pure node, no deps. Header order: `timestamp,patient_name,age,species,body_part,symptoms,urgency,recommendation,clinic,appointment_time,summary`.

## File map — read in this order if you're debugging

1. `lib/demo/store.ts` — live state shape + tool→canvas mapping
2. `app/api/agent/route.ts` — tool definitions + Gemini call + mock fallback
3. `app/page.tsx` — top-level wiring; `sendUserMessage()` is here
4. `components/panes/ChatPane.tsx` — input form; `<TavusFrame>` mounted at top
5. `components/molecules/TavusFrame.tsx` — iframe + mock fallback
6. `lib/a2ui/schema.ts` + `lib/a2ui/types.ts` — A2UI contract
7. `lib/demo/scenes.ts` — REFERENCE ONLY for organism prop shapes (don't drive UI from this anymore)

## Known issues / what may bite you

- **Next.js 16 quirks:** APIs differ from your training. `node_modules/next/dist/docs/` has the real reference. Don't trust memory.
- **`@google/generative-ai` import:** dynamic, wrapped in try/catch. If you add new direct imports of the SDK, do them dynamically too so the route always boots.
- **CSP:** if you add a new external iframe/script source, update `next.config.ts` headers.
- **Type loosening:** the agent route uses `any` in a few spots (tool args, history). Don't tighten until after the demo — Gemini's response shape is finicky.
- **`.git/index.lock`** may exist from a sandbox session that couldn't release it. If git complains: `rm -f .git/index.lock`.
- **`.env.local`** has live keys. Already gitignored. Do NOT commit it.

## What's left to ship (priority order, ~20 min)

In rough priority — cut from the bottom if running out:

1. **Smoke test the live flow.** `npm run dev`, type "ankle hurts from soccer yesterday", walk through 5 turns, confirm CSV row lands. If anything breaks, fix.
2. **Push to GitHub.** Repo: https://github.com/lordamdal/intake (may not exist yet — `gh repo create lordamdal/intake --public --source=. --remote=origin --push`).
3. **Daytona deploy.** Dashboard is open in browser. Paste the GitHub URL. Add the 4 env vars from `.env.local` to Secrets. Expose port 3000. See `../DAYTONA_DEPLOY.md`.
4. **(Stretch)** Pipe Tavus transcript events into `/api/agent` so speaking drives the canvas, not just typing. Tavus uses Daily.co under the hood; subscribe to `transcription-message` events. Risky in 20 min — skip if unsure.
5. **(Stretch)** Replace CSV with Notion. Schema is ready; `NOTION_TOKEN` + `NOTION_DB_ID` env vars exist. Swap implementation in `lib/storage/csv.ts` (rename module if you want).

## Demo script (60 seconds for judging)

1. Open http://localhost:3000 (or Daytona preview URL).
2. Tavus avatar greets the user. User clicks into the iframe to enable mic.
3. User types in chat: *"It's for me — I hurt my ankle yesterday playing soccer."*
4. Canvas updates: PatientCard → BodyMap (ankle marked) + SymptomChips (Swelling, Bruising) appear.
5. User: *"Pain is 6/10, can't bear weight, getting worse."*
6. Canvas: TriageResult (Moderate, see today, X-ray recommended).
7. User: *"Book it."*
8. Canvas: AppointmentFinder + NextStepsCard. Run `cat data/intakes.csv` to show the row was persisted.

## Env vars (already set in `.env.local`)

```
GEMINI_API_KEY
TAVUS_API_KEY
TAVUS_REPLICA_ID    # currently r621a6013477
TAVUS_PERSONA_ID    # currently p355f125f388
NOTION_TOKEN        # empty — stretch
NOTION_DB_ID        # empty — stretch
INTAKE_CSV_PATH     # optional override; default ./data/intakes.csv
```

## After demo

Rotate every key:
- Gemini: https://aistudio.google.com/app/apikey
- Tavus: https://platform.tavus.io
- Daytona: dashboard → API keys

## Companion docs at workspace root

- `../HACKATHON_PLAN.md` — original 40-min plan (historical, mostly done)
- `../SHIP.md` — copy-paste commands for the user to run on their Mac
- `../DAYTONA_DEPLOY.md` — Daytona-specific deploy steps
