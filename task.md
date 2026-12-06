# JenyAI — Chat-Only + Nango Tools + Meko (Theme 05) — Implementation Plan

Cloned: `mastra-ai/mastra` @ `C:\Users\AKACHI\AppData\Local\Temp\opencode\mastra-src` (2026-12-03)
Live copy: `backend/` = `templates/template-agent-harness` (verified: `backend/src/mastra/index.ts:1`, `backend/src/mastra/agents/agent.ts:1`)
Template: general-purpose agent (research, multi-step, local files, shell, schedules, approval gates) + Mastra Gateway + LibSQL/DuckDB
Also analyzed: `examples/agent/src/mastra/agents/dynamic-tools-agent.ts` (ToolSearchProcessor 94% token cut), `tools/index.ts` (createTool + requestContext), `workflows/*`, `mcp/*`

> Mastra docs are canonical (per `backend/AGENTS.md`). Verified in `backend/node_modules/@mastra/core/dist/docs/SKILL.md:1`:
> - `createTool({id, description, inputSchema: zod, outputSchema?, execute(inputData, context)})` — `context = {requestContext, tracingContext, abortSignal}` (`docs-agents-tools.md:9`)
> - `new Agent({id, name, instructions, model: 'provider/model'})` — e.g. `openai/gpt-6.2-sol`, no provider import (`docs-agents-overview.md:70`)
> - `new RequestContext<T>()` + `.set(key, value)` passed to `agent.generate(msg, {requestContext})` (`docs-server-request-context.md:25`)
> - Memory requires storage provider: `LibSQLStore({id, url})` + `new Memory({...})` (`docs-memory-overview.md:83`)
> - Commands: use `backend/package.json` scripts (`pnpm dev` / `pnpm build`), not `mastra dev` directly.

> Scope: Chat-only (no bots yet), per-user tool activation via Nango. Bots later reuse same pattern with `bot_id` scope. Primary hackathon track: **05 The Planner That Remembers**, augmented with **02 collective research DB** + **08 token efficiency**.
>
> ⚠️ **2026-12-04 update — see `RESEARCH.md`:** no paid Nango (self-host FREE Auth+Proxy only), no `openai/gpt-6.1-sol` default (cheap Flash router + verifier), remove LocalSandbox/shell from `jenyai`, server-side `userId` only, jobs/approval-card pipeline (slow-but-correct). `RESEARCH.md` §9 supersedes conflicting phases below.

---

## 0. Decisions Locked (from prior arch)

- One conversation per user (`lib/app-context.tsx:83` `messages`), no chats to search
- Meko is single context layer: `conversations`, `memory (private→shared)`, `knowledge`, `traces`, `artifacts` via one MCP endpoint on YugabyteDB
- Nango owns OAuth: tools are `tool_registry` rows pointing to `nango_integration`; connection state in `nango_connections`
- Per-chat toggle table `chat_tool_config(user_id, chat_id, tool_id, enabled)` — `chat_id=user_id` for now
- Future bot = its own sandbox/runtime, same toggle table with `bot_id`, same MCP scope isolation

---

## 1. Project Layout (inside jenyai)

```
/backend/                       # live harness copy (template-agent-harness)
  src/mastra/
    index.ts                    # REGISTER agents/tools/workflows here per backend/AGENTS.md:4
    agents/
      agent.ts                  # rename to jenyai.ts (single agent, dynamic tools)
    tools/
      index.ts                  # createTool wrappers (execute(inputData, context))
      nango.ts                  # nango proxy helper
      meko.ts                   # Meko via MCPClient (not direct REST)
  workflows/
    planHousehold.ts            # optional: plan across areas (for 05 demo)
  mcp/
    meko.ts                     # MCPClient { meko: { command: npx meko-mcp, env: {MEKO_API_KEY}} }
  lib/
    toolLoader.ts               # getActiveTools(userId) → ToolSet

/app/api/
  chat/route.ts                 # chat turn handler
  tools/toggle/route.ts         # enable/disable per chat
  tools/list/route.ts           # list registry + connection status
  nango/webhook/route.ts        # Nango connection events

lib/
  nango.ts                      # Nango server client
  meko.ts                       # Meko REST fallback (if not via MCP)
  db.ts                         # Yugabyte / Postgres client (use Meko's Yugabyte instance)

/task.md                        # this file
ARCHITECTURE.md                 # (optional) save sandbox-per-bot diagram
```

Keep existing `app/app/*`, `components/chat/*`, `lib/app-context.tsx` — chat UI stays, but `handleSend` moves to `POST /api/chat`.

---

## 2. Phase 1 — Bootstrap Mastra harness (Day 1) — DONE: lives in `backend/`

- [x] Template copied to `backend/` (was `cp -r .../template-agent-harness ./backend`)
  - Keep `backend/src/mastra/index.ts:1`: `MastraCompositeStore { default: LibSQLStore({id:'mastra-storage', url: TURSO_DATABASE_URL || 'file:./mastra.db'}), observability: DuckDBStore }` + `Observability { MastraStorageExporter, MastraPlatformExporter }` — don't simplify
  - `backend/src/mastra/agents/agent.ts:1` is `Agent({ id:'agent', model:'openai/gpt-6.1-sol', memory: Memory({generateTitle:true, observationalMemory:{model:'openai/gpt-6-luna'}}), workspace: new Workspace({fs: LocalFilesystem(basePath:'workspace'), sandbox: LocalSandbox, tools: {WRITE_FILE: requireReadBeforeWrite, DELETE: requireApproval}}), tools: {ask_user, web_search, web_fetch, start_schedule, stop_schedule} })` — rename `agent` → `jenyai` in place
- [ ] Keep `backend/src/mastra/tools/schedule-tools.ts` (recurring schedules persist across restarts) — keep `maxSteps:100, autoResumeSuspendedTools:true`
- [ ] Edit `backend/src/mastra/index.ts` (register in place per `backend/AGENTS.md:4`) to add Meko MCP:

```ts
// backend/src/mastra/index.ts — add to existing Mastra({...}):
import { MCPClient } from '@mastra/mcp'
const mekoClient = new MCPClient({
  id: 'meko-client',
  servers: { meko: { command: 'npx', args: ['-y', '@meko/mcp', '--datapack', process.env.MEKO_DATAPACK_ID!] } },
})
// then: const mekoTools = await mekoClient.listTools()
// pass into jenyai: tools: { ...nangoTools, ...mekoTools }
```

- [ ] Verify with `backend/package.json` scripts only: `pnpm --dir backend dev` (Studio http://localhost:4111) + `workspace/` under `backend/src/mastra/public/workspace/` per README workspace safety notes
- [ ] Env (`backend/.env` from `backend/.env.example:1`): `OPENAI_API_KEY`, `MEKO_API_KEY`, `MEKO_DATAPACK_ID`, `NANGO_SECRET_KEY`

---

## 3. Phase 2 — Meko datapack + MCP (Day 1-2)

- [ ] Create free Meko account at `cloud.mekodata.ai` → create datapack `jenyai-household-001`
- [ ] Add MCP client in `src/mastra/mcp/meko.ts` — tools `context_search`, `memory_read`, `memory_write`, `knowledge_search`, `knowledge_ingest`, `trace_write`
- [ ] Test: `mcp.call('context_search', {query: 'dentist'})` returns `{used:3, rejected:1, tokens_sent: 2100}` — log it
- [ ] Define memory tiers: `private: household goals/budgets` vs `shared: scholarshipDB/artifacts` — Meko handles tier via datapack config

---

## 4. Phase 3 — Nango + Tool Registry (Day 2-3)

- [ ] `pnpm add nango` + set `NANGO_SECRET_KEY` + configure integrations in Nango dashboard: `google-calendar`, `gmail`, `notion`, `google-drive` (add `scholarship-scrape` as custom later)
- [ ] Create `tool_registry` table (or JSON for MVP):

```ts
// lib/constants-tools.ts
export const TOOL_REGISTRY = [
  { id: 'gmail', nango: 'gmail', name: 'Gmail', schema: z.object({q: z.string()}) },
  { id: 'calendar', nango: 'google-calendar', name: 'Calendar', schema: ... },
  { id: 'notion', nango: 'notion', name: 'Notion', schema: ... },
] as const
```

- [ ] Create `backend/src/mastra/tools/nango.ts` (correct `execute(inputData, context)` per `docs-agents-tools.md:9`):

```ts
import { createTool } from '@mastra/core/tools'
import { z } from 'zod'

export const createNangoTool = (id: string, description: string, integration: string, inputSchema: z.ZodTypeAny) =>
  createTool({
    id, description, inputSchema,
    execute: async (inputData, context) => {
      const userId = context?.requestContext?.get('userId') as string | undefined
      if (!userId) throw new Error('Missing userId in RequestContext')
      // lookup nango_connections(user_id, integration) → connectionId, then nango.proxy(...)
      return { ok: true, userId, integration, inputData }
    },
  })
```

- [ ] Webhook: `app/api/nango/webhook/route.ts` → upsert `nango_connections(user_id, integration, connection_id, status)`
- [ ] UI hook: `components/chat/footer/ChatFooter.tsx:108` tools bar already has `showTools` — wire to `GET /api/tools/list` + toggle

---

## 5. Phase 4 — Dynamic per-chat tool loading (Day 3-4) — CORE

Inspired by `examples/agent/src/mastra/agents/dynamic-tools-agent.ts` `ToolSearchProcessor` pattern.

- [ ] Create `src/mastra/lib/toolLoader.ts`:

```ts
export async function getActiveTools(userId: string) {
  const cfgs = await db.query(`SELECT tool_id FROM chat_tool_config WHERE user_id=$1 AND enabled=true`, [userId])
  const conns = await db.query(`SELECT integration FROM nango_connections WHERE user_id=$1 AND status='connected'`, [userId])
  return cfgs.filter(c => conns.has(c.tool_id)).map(c => nangoTools[c.tool_id])
}
```

- [ ] Create `src/mastra/agents/jenyai.ts`:

```ts
export const jenyaiAgent = new Agent({
  id: 'jenyai',
  name: 'JenyAI',
  instructions: `You are JenyAI — household planner that remembers whole story. Use only active tools. Always context_search before answering. Explain why.`,
  model: 'openai/gpt-4o-mini',
  memory: new Memory({ storage: libsql }),
  // dynamic — not static tools: {}
})
// per-request: agent.withTools(await getActiveTools(requestContext.get('userId')))
```

- [ ] Alternative: use `ToolSearchProcessor` from example to reduce tokens 94% — start with `search_tools` + `load_tool` if registry >20 tools; for MVP (<10 tools) just inject active set directly

- [ ] RequestContext: `requestContext.set('userId', userId)` + `chatId` — read inside tool `execute` for scoping

---

## 6. Phase 5 — Chat turn handler (Day 4-5)

- [ ] `app/api/chat/route.ts`:

```ts
export async function POST(req) {
  const { message, userId } = await req.json()
  // 1. Meko pre-search
  const ctx = await meko.context_search({ query: message, topK: 5 })
  // 2. load active tools
  const tools = await getActiveTools(userId)
  // 3. run agent with context + tools
  const result = await mastra.getAgent('jenyai').generate(message, {
    requestContext: new Map([['userId', userId]]),
    toolsets: tools,
    context: ctx.slices // inject as system
  })
  // 4. trace
  await meko.trace_write({ userId, tokens_sent: ctx.tokens_sent, tools_used: result.toolCalls.length })
  // 5. if response contains plan/artifact → meko.knowledge_ingest + update Board artifact table
  return Response.json(result)
}
```

- [ ] Frontend: replace `lib/app-context.tsx:188 handleSend` optimistic `setTimeout` mock with `fetch('/api/chat')` + stream. Keep `bodyRef` scroll, `isThinking` state
- [ ] Board: `components/board/Scoreboard.tsx` currently `useState` — change to `GET /api/artifacts` (Meko) for `Today's Overview` pills, `NotionTasks`, `Notes`

---

## 7. Phase 6 — Tool toggle UI (Day 5)

- [ ] Add `components/chat/header/ChatHeader.tsx` or `ChatFooter` tools popover: list from `GET /api/tools/list` → `{id, name, connected, enabled}`
  - `connected=false` → button triggers `nango.auth(integration)` (Nango frontend SDK)
  - `connected=true, enabled=false` → `POST /api/tools/toggle {tool_id, enabled:true}`
  - Use existing `ac .pop` (`app/chat.css:29`) styling
- [ ] Persist: `chat_tool_config` upsert, re-fetch on next chat turn
- [ ] Show active tools as chips above composer (`components/chat/footer/ChatFooter.tsx` `quote` area)

---

## 8. Phase 7 — Collective research DB (02 inside 05) (Day 6)

- [ ] Add `scholarship-scrape` Nango custom integration OR direct `tavily` tool
- [ ] Flow: `context_search("scholarship STEM 17yo")` → if `relevance<0.7` or `gap → no doc` → call `tavily_search` → `knowledge_ingest({url, eligibility, deadline, timestamp: Date.now()})`
- [ ] Deduplicate via `url hash + eligibility hash` before ingest — Meko `knowledge` handles hybrid search, you handle hash check
- [ ] Demo artifact: Board `Updates` card `Scholarship: X deadline Jan 30 — from shared DB (found yesterday by household B)`

---

## 9. Phase 8 — Token efficiency + traces (08 + 07) (Day 6-7)

- [ ] In `app/api/chat/route.ts` log baseline: `stuff_prompt_tokens = prompt + allTools + allMemories` vs `meko_tokens = ctx.tokens_sent + activeToolSchemas`
- [ ] Store per turn: `{stamp, query, baseline, meko, saved_pct, quality_score}` in `traces`
- [ ] Expose `GET /api/metrics` → render in `Preview.tsx:9` "Show your work" drawer: `Used 3 memories, 1 shared scholarship, 2100 tokens (93% saved)`
- [ ] Add decision trace: `why` field to every artifact — satisfies Theme 07 auditability even though primary is 05

---

## 10. Phase 9 — Demo script for 05 (Day 7-8)

Video <5 min:

1. Household A: "We overspent groceries, reschedule dentist to next Tue?" → JenyAI uses private memory (budget) + calendar tool (active) → Board pill moves
2. Household B (different user_id, same shared datapack): "Find STEM scholarship for 17yo" → JenyAI `context_search` hits artifact created by A yesterday → no re-scrape → show trace `shared memory hit`
3. Toggle: turn off `notion` → ask "what's in notion?" → JenyAI says "Enable Notion to check" (proves per-chat scoping)
4. End card: metrics `78k in scope → 2.1k sent (93% saved)`, `traces auditable`

---

## 11. Checklist for Submission

- [ ] `Demo video <5min` + `GitHub public repo` + `README: arch diagram + Meko usage table`
- [ ] Env instructions: `cp .env.example .env` with `MEKO_API_KEY`, `NANGO_SECRET_KEY`
- [ ] Meko usage proof: screenshot of `context_search` relevance scores + `gap → ingest` log
- [ ] Declare track `05` primary in HackerEarth form, mention `02/08` as implementation of collective memory

---

## 12. What NOT to build now

- No `agents/scholarshipFinder` folder per bot — keep single `jenyai` agent with dynamic tools; bot sandboxes come after hackathon
- No marketplace UI — Board tabs `Photos | About | Services` from `AGENTS.md` deferred
- No multi-chat history — keep `lib/app-context.tsx` single `messages[]`

---

Next command: `pnpm mastra dev --help` then scaffold `src/mastra/index.ts`. Start Phase 1.

---

## 13. Current build tracker (2026-12-06)

Earlier phases are superseded by the P0–P5 records in `RESEARCH.md`.

- [x] P0 security lockdown (no sandbox/shell/web_fetch; allowlisted read tools; approval-hash writes; session-only `userId`)
- [x] P1 infra (Compose: Mastra API + self-hosted Nango + Postgres/pgvector + Redis; gitleaks)
- [x] P2 auth/tenancy (Auth.js Google JWT, `users` upsert, forced RLS via `app.user_id`)
- [x] P3 model router + budgets/usage (now defaults to SIE when `SIE_API_KEY` is set)
- [x] P4 jobs/approvals pipeline (worker route, Board Jobs panel)
- [x] P5 schema + backend memory/board (migrations 004/005, SIE embed/rerank, `memory_*` tools, `/api/memory/*`, `/api/board/*`)
- [x] E2B sandbox suite 7/7 green (RLS, claim, board CRUD, memory roundtrip, rerank)
- [x] SIE planner live end-to-end (chat → job → planner → done); memory save + recall verified on E2B
- [x] ExtraOrbital Postgres provisioned (Neon, project `p-8bb81224`) + migrations 001–006 applied; local DB suite 14/14
- [x] Sandbox supervisor deployed (`supervise.sh`, single instance, PID files, log rotation) — all E2B sandboxes now killed; local is the test target
- [x] Local job pipeline 9/9 against ExtraOrbital Postgres (memory save/recall, email + calendar approvals)
- [ ] Approving an approval executes the action (executor path with real Nango connection) — needs connected Google account
- [x] Local Next.js serves `/`, `/login` (Continue with Google renders), `/api/*` (401 unauthenticated, correct)
- [ ] Google OAuth click-through (needs `http://localhost:3000/api/auth/callback/google` registered in Google console — user action)
- [ ] Authenticated pass: chat → job → Board shows Running → approval → approve → executed
- [ ] P5 Board UI against real `/api/board` + `/api/memory` data
- [ ] Meko token refresh (currently 401 `invalid_token`)
- [ ] P5 Board UI (memory editor, tasks/reminders/updates/notes panels)
- [ ] P6 read-only tools v1 live with a connected Google account
- [ ] Provider-agnostic `web_search` tool (Mastra built-in is provider-native; removed)
