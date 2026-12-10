# JenyAI — Research & Build Strategy (2026-12-04)

> Vision, in one line: **One conversation for a normal person. No chats to manage. It remembers their life, shows their day on a Board, and — only with their approval — uses tools/bots to get work done correctly, even if slowly.**
>
> Constraints that drive every decision below: **₦/$0 budget for SaaS subscriptions, cheap to run, scalable later, security first, slow-but-correct > fast-but-wrong.**

Researched: [dumocloud.com](https://dumocloud.com), [dumocloud.com/pricing](https://dumocloud.com/pricing/), [lumiai.io](https://lumiai.io), [lumiai.io/os](https://lumiai.io/os), [lumiai.io/docs](https://lumiai.io/docs) (apps/os/providers/overview), Nango self-hosting docs, Mastra pricing/docs in `backend/node_modules`, 2026 LLM/hosting pricing.

---

## 1. What the two reference apps actually are

### 1.1 DUMO Cloud — "Run it all, from one chat" (SMB, not personal)

DUMO is an agentic *business* cloud (Chigisoft, Canada/Nigeria). One login + one chat across every business/workspace a person owns. Apps (Console, Bookings, Reach, Learn, Meet, + CRM/Social/Finance/Drive/Ops coming) are behind that chat.

**Core pattern — Ask. Check. Approve.**
> "DUMO proposes — you confirm. Nothing is sent, paid or booked until you say yes."

Every job returns as a **card**: what will happen, who it affects, **cost in credits**, with `Approve | Edit | Open in <app>`. Example cards on their homepage: "Demo call · ready to approve — 0.5 credits", "2 reminders · drafted — Approve all / Review each", "December offer · ready to send — Total 4.6 credits. Confirm and send / Edit message". It **asks before spending >3 credits**.

**Agents:** 7 named job-agents, not a generic bot store — Lead Response & Booking, Follow-Up & Reactivation, Receptionist, Payment Reminder, Customer Support, Content, Weekly Business Brief. They answer on WhatsApp/Instagram/Facebook/web/email, always identify as your assistant, and ask before acting.

**Trust rules they state explicitly:**
- "Never more than your permissions" — agent can only do what *you* can do in that workspace.
- "Always a manual way" — every card opens the real app screen; do it yourself any time.
- "Your money stays yours" — 0% DUMO fee with your own payment provider; your customers/content stay yours.
- **BYO AI key:** connect your own Anthropic/OpenAI/Gemini/Azure key → AI costs 0 DUMO credits.

**Pricing:** Business Starter $15.99/mo, Pro $19/mo; DUMO One (all clouds) $97/mo. 1 credit = $0.10. Quick answer ≈0.2 credits, "does the work" ≈0.5, bigger jobs 2+.

### 1.2 Lumi AI (lumiai.io) — your closest twin (personal, invite-only beta)

Lumi AI GmbH, Wiesbaden. Founder Tim Richter (ex-AWS/Microsoft/BCG), ~2 people, founded Apr 2025. LinkedIn: *"personal AI that remembers what matters, works across the apps you already use, and automates the routine."* Founder post: *"Your AI should handle everything. Not just chat… one place that just gets it done. No jumping between apps. No re-explaining yourself."*

**App layer:** personal agent with memory, files, connected accounts, devices, workers, automations. One Lumi across web/Mac/iPhone/Chrome/other agents — same memory everywhere. Setup: sign in → add balance → connect accounts → add secrets → **add your own model keys** → create API key → share spaces.

**OS layer (`lumiai.io/os`) — the interesting part. Lumi is an OS for agents:**

| OS concept | Lumi |
|---|---|
| Filesystem | **Resources with URIs**: `user://memories/people/maya-chen`, `gdrive://…`, `gmail://inbox/`, `github://owner/repo` |
| Shell | `lumi` — one command language (GNU tools + Lumi commands) for agent, CLI, buttons, automations |
| Programs | **Commands** (339): built-in or your own Bash/Python at `user://commands` with declared args+secrets |
| Drivers | **Providers**: each connected OAuth account brings its URI scheme + commands, is read directly and *watched for changes* |
| Daemons/cron | **Automations**: `lumi schedule` (cron/once), `lumi watch` (run when something changes) |
| Processes | **Runs/Workers**: `lumi spawn`, `jobs`, `wait`, `kill` — background work, listed like processes |
| Interface | **Components**: JSX cards/widgets the agent draws in its reply (`Card`, `Draft`, `Payment`, `Providers`, …) |

Key mechanics worth stealing:

1. **Memory = a page per subject, with citations.** `user://memories/people/maya-chen` is markdown lines, each ending `[user://nodes/0193…]` — where it was learned. Any agent/model reads it like a file. Editable, auditable, deletable.
2. **Events = digital heartbeat.** `user://events/` streams PRs, emails, meetings, health, runs as they happen. `lumi watch` fires an automation on a new event. Agent never misses a beat *without polling*.
3. **Token argument (their headline claim):** MCP loads ~20 tool schemas (~250 tok each) and returns *whole* results every turn (e.g. whole contract +1,208 tok). Lumi exposes **one `exec` tool**, then `rg -n renew gdrive://…` returns only the renewal lines (+109 tok); `lumi decide "Is this an invoice?"` runs a classifier **outside the agent's context** (not counted). Fewer turns, fewer tokens.
4. **Three ways in, same commands:** CLI on Mac, MCP at `os.lumiai.io/mcp` (one `exec` tool), HTTP `POST /exec` → `{stdout, stderr, exit_code}`.
5. **Custom commands = the "bots" primitive.** Write rules once as a command file (args, secrets from vault), then run it, schedule it, or hand it to any agent.
6. **Agent sign-in passthrough:** Claude Code/Codex run on the user's Mac signed into *their* plan — "Lumi uses no key of its own, so their plan pays", and keeps no token for it.
7. **Cloud browser with saved sign-ins:** "the password never reaches the agent."

### 1.3 Context from the wider market

- **Dume AI** (comparable personal assistant): Free (1 tool, 20 msg/day, 500 credits) → Pro $18/mo (unlimited integrations, 5,000 credits, all models). This is the price anchor for personal agents.
- **OpenClaw** (MIT, self-hosted, 300k+ GitHub stars): personal agent living in WhatsApp/Telegram/Slack, local memory, shell/file access. Proves users love chat-native + local-first — and is a cautionary tale: raw shell access for an LLM is a security incident waiting to happen.

---

## 2. Steal / don't copy

| Steal (principle) | From | Your version |
|---|---|---|
| **Approval card as the unit of work** (draft, cost, sources, Approve/Edit/Reject) | DUMO | Every write action = a card on Board + in chat. No card, no action. |
| **Cost shown before the job, ask over a threshold** | DUMO | Show est. credits/tokens before big jobs; auto-run cheap reads, ask > threshold. |
| **Named job-agents, not a bot store** | DUMO | Later: "Scholarship Finder", "Inbox Triage" as named jobs user enables — not a marketplace to browse. |
| **Memory as cited pages per subject** | LumiAI | Board-editable pages: People, Goals, Projects, Preferences. Every line has a source. |
| **Resources are addressable; search before you fetch** (`rg` before `cat`) | LumiAI | Tools return snippets/IDs first; agent fetches only the needed lines. Token + quality win. |
| **Events feed + watch, not polling** | LumiAI | One `events` stream (email/calendar/…) → triggers automations. |
| **Workers are background jobs, visible separately from chat** | LumiAI | `jobs` list on Board: Running / Needs you / Done, with receipts. Chat stays clean. |
| **Custom commands/skills = future bots** | LumiAI | Bot = manifest + `SKILL.md` + scoped tools (see §6), not a separate app. |
| **Components, not walls of text** | LumiAI | Agent replies with cards/widgets (your existing Board widgets are already this). |
| **BYO model key** | Both | Power users bring a key → your LLM cost for them = $0. |

| Don't copy (trap) | Why |
|---|---|
| DUMO's 11 apps (Console/Reach/Learn/Meet/CRM/…) | That's a multi-year suite. Your moat is one chat + Board. |
| Lumi's OS/shell, 339 commands, Mac/iPhone/Chrome fleet, cloud browser | 2-person team, 18+ months, invite-only. Steal the *principles*, ship narrow. |
| OpenClaw-style raw shell/filesystem for the agent | Your current harness does this (see §7) — remove it for a multi-user product. |
| A bots marketplace on day 1 | No supply, no demand. Bots arrive as named jobs inside the one chat. |

---

## 3. Design principles for YOUR build

1. **Slow is a feature.** User said it: late + correct beats fast + wrong. Architect for *minutes*: queue the job, ack instantly ("Working on it — I'll put it on your Board"), do it in passes, notify when done. This is also the cheapest architecture (batch, retry, off-peak, one small server).
2. **Reads are free, writes need approval.** Reading mail/calendar/files, searching memory — auto. Sending, booking, cancelling, paying, deleting, sharing — approval card, always.
3. **Nothing enters shared knowledge with a name on it.** Private memory stays private. Shared DB (scholarships, places, deadlines) holds only public facts: URL, facts, hash, timestamp, source.
4. **The user can always see, edit, and delete what it remembers.** Memory pages are user-owned documents, not a hidden vector soup.
5. **Every claim cites a source.** If the agent can't point at mail/event/file/memory-line, it says "I don't know yet" and offers to find out (a job).
6. **One server until it hurts.** Premature distribution is the most expensive thing a broke team can build.

---

## 4. Target architecture (cheap, secure, scalable)

```
┌─ Web (existing) ─────────────────────────────────────────────┐
│ Next.js (this repo) — landing /, one-chat + Board at /app     │
│ Chat = create job / approve card. Board = day, memory, jobs. │
└──────────────┬───────────────────────────────────────────────┘
               │ HTTPS, session cookie (user_id from session ONLY)
┌──────────────▼───────────────────────────────────────────────┐
│ ONE VPS — Hetzner CX22 ≈ €4.5/mo + Coolify (free)            │
│ Docker Compose:                                              │
│  • api        — Mastra backend (this repo backend/), API+worker│
│  • nango      — Nango FREE self-hosted (Auth + Proxy only)   │
│  • postgres   — Postgres 16 + pgvector (app + Nango DBs)     │
│  • redis      — bundled, queue/cache (jobs can be PG-only)   │
│ Cloudflare (free): DNS + proxy/WAF + R2 (10GB free files)    │
└──────┬──────────────┬──────────────────┬─────────────────────┘
       │              │                  │
  Meko MCP        Nango proxy       LLM router
  (hackathon:     (user OAuth       cheap Flash default,
   shared          tokens stay      verifier pass, BYO key,
   knowledge +     on YOUR VPS)     SIE/DeepSeek/GLM)
   traces)
```

Current state matches this shape already: `backend/src/mastra/agents/jenyai.ts`, `tools/nango.ts`, `mcp/meko.ts`. Changes needed are listed in §9.

### 4.1 Free stack — what replaces every paid thing

| Need | Paid default | **Your free choice** | Cost |
|---|---|---|---|
| OAuth for Gmail/Calendar/Notion/… | Nango Cloud ($50/mo + $0.29/conn) | **Nango free self-hosted: Auth + Proxy only** — and Auth+Proxy is *exactly* all `tools/nango.ts` uses (`listConnections` + `proxy`). No syncs/tools/webhooks needed; you write those yourself slowly in workers. License: Elastic 2.0 — fine inside your product; you may not resell Nango itself as a hosted integration service. | $0 (same VPS) |
| Agent framework | Mastra Platform Teams $250/mo | **Mastra framework, self-hosted** (Apache-2.0). Never pay for Platform; local observability in Postgres/DuckDB as the template already does. | $0 |
| LLM | `openai/gpt-6.1-sol` ($2/$10 per 1M in/out, currently in `lumi.ts:71`) | **Cheap Flash router**: GLM-5.3-Flash / DeepSeek V4.1 Flash ≈ $0.15/$0.50–0.60 per 1M, cache hits ≈$0.003/1M (DeepSeek). Free GLM-4.7-Flash exists on Z.AI. You already have a working SIE key (`@superlinked/sie-sdk`, model `zai-org/GLM-5.3-Flash:relay` tested). Escalate to a frontier model only on failure or user BYO key. | ~$0.05–0.15 per active user/mo at capped use (see §5) |
| Embeddings | OpenAI embeddings | **SIE `Snowflake/snowflake-arctic-embed-l-v2.0`** (same provider/key, tested pattern) or Cloudflare Workers AI free tier. | $0–cents |
| Memory/context | Meko paid (post-hackathon unknown) | **Dual**: Meko free datapack for hackathon + *shared* knowledge + traces. **Private memory in your own Postgres + pgvector** so you own it, can export/delete, and aren't locked in. | $0 |
| Database | Managed PG $15–38/mo | Postgres in the same Compose; later Neon/Supabase free tier or Hetzner volume. Backups: nightly `pg_dump` → R2. | $0 |
| Files | S3 | **Cloudflare R2** free 10GB, zero egress fees. | $0 |
| Auth (login) | Clerk/Auth0 | **Auth.js (free, self-hosted)** — Google sign-in + email magic link. Never store passwords. | $0 |
| Hosting | Railway/Render/Fly $15–50/mo for app+DB+worker+Redis | **One Hetzner CX22 (2 vCPU, 4GB) ≈ €4.5/mo + Coolify (free)** runs all of it. 20TB traffic included. Vercel free can keep hosting Next.js until you consolidate. | **≈$5/mo total** |
| Email sending (your own) | Resend/SendGrid paid tiers | Cloudflare Email / Resend free tier (3k/mo) for notifications; user's own mail goes through *their* Gmail via Nango. | $0 |

**Total to first ~100 users: ≈$5/mo + LLM cents.** The only variable cost is tokens, controlled in §5.

*Escape hatch:* if Nango self-host ever pinches, Google is one OAuth app covering Gmail+Calendar+Drive+Contacts+Tasks. Building that one provider yourself (2–3 days) removes the biggest dependency. Do it after traction, not before.

### 4.2 Why one VPS scales further than you think

Agents are stateless; state lives in Postgres/Meko; heavy lifting (LLM, Google APIs) is external. The VPS mostly queues and orchestrates. Because jobs are allowed to be slow, you can: run a single worker with concurrency 2–4, batch nightly jobs (memory consolidation, scholarship scans) off-peak, and retry calmly. Scale path:
- **0–100 users:** the Compose above.
- **100–5k:** split worker into its own container/host, managed PG (Neon scale), same code. Add workers horizontally — jobs table is the only coordination.
- **5k+:** ephemeral per-bot-run sandboxes (§6), multi-region reads. Nothing in the design blocks this; don't build it now.

---

## 5. LLM economics — slow buys you cheap *and* correct

**Worked example** (20 tasks/user/mo, ~8k fresh + 20k cached input tok, 1k output tok per task on a Flash model):
≈ 20 × (8k×$0.15 + 20k×$0.003 + 1k×$0.60)/1M ≈ **$0.04/user/mo**. Even 10× that is $0.40. Frontier-at-$2/$10 would be ~$0.60–6.00 for the same work — that's the subscription you can't afford.

Rules:
1. **Router, not one model.** `decide/classify/extract` (yes/no, routing, urgency) → smallest/cheapest, run *outside* main context (Lumi's trick). Planning/drafting → Flash. **Verifier pass** → a second cheap call (or same model, fresh prompt) that checks the draft against sources before the user sees it. Two cheap passes still cost ≪ one frontier call, and this is your quality moat.
2. **Cache the stable prefix.** System prompt + memory-page summaries change rarely; keep them byte-identical at the front. DeepSeek-class caching is ~50–100× cheaper on hits.
3. **Never load all tools.** Only the user's *enabled + connected* tools (your `getActiveTools`), and search-then-fetch: IDs/snippets first, full content only for the chosen ones.
4. **Budgets are product.** Per-user daily/monthly token budget, per-job estimate shown on the card, hard stop + "needs you" when exceeded (DUMO asks >3 credits; you ask > your threshold). BYO-key users bypass your budget.
5. **Off-peak is free money.** Non-urgent jobs (research, digests, memory consolidation) run in a nightly batch window.

---

## 6. Tools & future bots (without a marketplace, without sandboxes yet)

**Now — tools:** registry in `lib/toolLoader.ts` is right. Each tool declares: provider, **minimal OAuth scopes (read-only first; ask for write scope incrementally when a job needs it)**, allowed endpoints/methods (allowlist, §7), read/write classification, cost estimate. User toggles per chat; later the same table gets `bot_id`.

**Later — bots graduate in 3 stages** (your saved sandbox architecture is stage 3, not stage 1):
1. **Skill bot** = `SKILL.md` + manifest (name, job, tools-required, approval level, output schema) + optional custom command (Bash/Python snippet in the user's space, Lumi-style). Runs in your normal worker with only its declared tools. This covers Scholarship Finder, Inbox Triage, Weekly Brief.
2. **Workflow bot** = Mastra workflow (deterministic steps, suspend/resume for approvals) when a job needs reliability over improvisation.
3. **Sandbox bot** = ephemeral container per run (own runtime, secrets, network allowlist, timeout) — only when a bot runs untrusted code or a third party publishes it. That is the marketplace stage, and by then it can charge money.

**Collective research (your Theme 02 idea) fits here safely:** a Scholarship Finder *job* first `context_search`es the shared DB; miss → researches → writes back `{url, title, eligibility, deadline, facts_hash, fetched_at, source}` (no user data). Next household hits it. Stale = re-fetch after TTL by `fetched_at`. The Board shows "Found yesterday · from shared research" as provenance.

---

## 7. Security — the non-negotiables (read this twice)

Threat model in one sentence: **the agent holds keys to a person's email, calendar and files, and reads untrusted content (emails, web pages) that will try to instruct it.** Prompt injection is not fully solvable; assume it succeeds sometimes — design so a hijacked turn *can't do much*.

### Must-fix in current code
1. 🔴 **Rotate the keys that appeared in `.env.example`/chat** (`MEKO_DATA_API_KEY`, `NANGO_KEY`). Treat them as burned. New keys only in `backend/.env` (gitignored) / VPS secrets. Add a pre-commit secret scan (gitleaks, free).
2. 🔴 **Remove raw shell/filesystem from the personal agent.** `backend/src/mastra/agents/jenyai.ts:13-33` gives a multi-tenant SaaS agent `LocalFilesystem + LocalSandbox` (shell!). One injection → host compromise, cross-user files. For JenyAI-the-product: no shell, no local FS. Per-user resources only via scoped tools. (Keep the harness `agent` for local dev only, never expose it.)
3. 🔴 **Generic Nango proxy is too powerful.** `tools/nango.ts` lets the model choose *any* method+endpoint with the user's token (DELETE, send, share). Replace with an **allowlist per tool**: e.g. Gmail read = `GET messages/list/get`; send = a separate `gmail.send` operation that can only be invoked from an *approved card*, never directly by the model mid-turn. Validate args server-side against a schema per operation.
4. **Effective authority = user ∩ tool-enabled ∩ scope-granted** (intersection, never union). `RequestContext.userId` must be set **server-side from the verified session** — never accepted from the request body (your Phase-5 sketch does `const { userId } = await req.json()` — fix that).
5. **Token storage:** refresh tokens only in Nango's encrypted store on your VPS (own encryption key in a secrets file, not in the repo/DB), access tokens in memory for the job only, **never** in prompts, logs, traces, or Meko shared knowledge. Log token *use*, never token values.
6. **Approval gates (HITL):** send mail/message, create/cancel/decline events, pay, delete, share files, change permissions → approval card showing exact content, recipients, cost, sources; single-use, expiring, bound to that exact payload hash (approve ≠ blank cheque for a re-written draft).
7. **Untrusted content handling:** emails/docs/web results are wrapped as *data*, instruction-like text inside them is ignored by policy + a `decide` check; the verifier pass must cite sources for factual claims and flag any action whose justification comes only from untrusted content.
8. **Multi-tenancy:** every DB query filtered by `user_id` from session + Postgres Row-Level Security as backstop; per-user namespaces in Meko (`private`) vs `shared` datapack separation; file paths keyed `r2://users/<id>/…`.
9. **Audit & kill switch:** append-only job/trace log (user request, plan, tool calls w/ redacted args, approval, receipt) — this doubles as your hackathon decision-trace story. Per-user and global "stop all jobs" + revoke-all-connections in one click.
10. **Abuse/cost:** per-user rate + budget limits, job timeouts, max steps (keep `maxSteps` but far below 100 for user jobs — 12–20 — runaway loops are a cost attack), idempotency keys so a retried job never sends twice.
11. **Privacy product surface:** "What Jeny remembers" page (the cited memory pages), delete-one-fact, delete-everything, export-everything, disconnect-provider. No training on user data. State it on the landing page like DUMO/Lumi do.

---

## 8. Slow-but-correct: the job pipeline (your differentiator)

```
Chat: "Reschedule my dentist to next week and tell them why"
  └─► Ack in chat + Job #42 on Board (Running)
        1. Recall   — search memory pages + Meko (snippets only)
        2. Gather   — Calendar list (read tool), find dentist event
        3. Plan     — cheap model drafts: move Tue 10:00, notify clinic
        4. Verify   — second pass checks: event exists? no clash? source cited?
        5. Approve  — CARD: old→new time, draft message, cost. [Approve] [Edit] [Reject]
        6. Execute  — PATCH event once (idempotency key), send via approved payload only
        7. Receipt  — re-read event to confirm; Board pill updates; trace saved
  └─► Notification: "Done — dentist moved to Tue 10:00 ✓ (took 2m)"
```

Why this wins: ChatGPT-class tools answer fast and hallucinate a booking. You take 2 minutes, show receipts, and are right. Board/Jobs UI makes waiting *visible and trustworthy* instead of a spinner. Every step is also your ContextCon evidence: collective memory (step 1), shared knowledge (§6), decision trace (steps 4–7), token efficiency (snippets, cache, cheap router).

### Backend map (as running 2026-12-06, commit `588df7d`)

```mermaid
flowchart TB
    subgraph WEB["Next.js (:3000)"]
        CHAT["POST /api/chat"]
        APPR["POST /api/jobs/[id]/approve|reject|retry"]
    end
    subgraph ENTRY["Mastra entry"]
        INT["POST /internal/jobs/run<br/>x-internal-key gated · 4-min cap"]
        RUN["runOneJob()<br/>jobs/runner.ts"]
        CLAIM["claim_next_job()<br/>SECURITY DEFINER · only<br/>cross-user operation"]
    end
    subgraph PIPE["Job pipeline (scoped to job.user_id via app.user_id)"]
        BUDGET["0 · checkBudget<br/>token gate"]
        PLAN["1-3 · planner: jenyai.generate<br/>GLM-5.3-Flash via sie().chat · maxSteps 20"]
        PICK{"4a · pick write|answer<br/>classifies USER REQUEST<br/>DeepSeek fast"}
        VERIFY_A["verifyDraft answer"]
        PROP["4b · proposeAction<br/>user request + plan + evidence"]
        VERIFY_P["verifyDraft proposal mode<br/>payload must match user request"]
        EXEC["executeApproved<br/>hash-checked Nango run"]
    end
    subgraph TOOLS["Toolset (activeTools filter)"]
        MEM["memory_search · memory_save<br/>always on, user-owned"]
        NANGO["Nango read-only tools<br/>gated by chat_tool_config"]
        MEKO["Meko MCP collective memory<br/>graceful degrade on auth failure"]
        SCHED["startScheduleTool<br/>stopScheduleTool"]
    end
    subgraph MODELS["modelRouter (SIE when SIE_API_KEY set)"]
        PL["planner → GLM-5.3-Flash"]
        DV["decider/verifier → DeepSeek-V4.1-Flash<br/>fast, non-reasoning"]
        FR["frontier → DeepSeek-V4.1-Flash"]
    end
    subgraph MEMSYS["Private memory"]
        ENC["SIE encode<br/>arctic-embed-l-v2 · 1024-dim"]
        VEC[("pgvector cosine<br/>memory_facts")]
        RE["SIE rerank<br/>Qwen3-Reranker-0.6B"]
    end
    subgraph DB[("Postgres (Neon via ExtraOrbital)<br/>FORCE RLS everywhere")]
        JOBS["jobs"]
        APRT["approvals<br/>payload + payload_hash"]
        BOARD["tasks · reminders<br/>updates · notes"]
        USERS["users"]
    end
    CHAT -->|"INSERT job queued"| JOBS
    CHAT -.->|"after(triggerWorker)"| INT
    APPR -->|"approve → requeue"| JOBS
    APPR -.->|"fire worker"| INT
    INT --> RUN --> CLAIM -->|"one queued job"| BUDGET
    BUDGET --> PLAN
    PLAN --> TOOLS
    PLAN --> PICK
    PICK -->|"answer"| VERIFY_A -->|"done"| JOBS
    PICK -->|"write"| PROP --> VERIFY_P
    VERIFY_P -->|"ok"| APRT
    VERIFY_P -->|"unfixable"| JOBS
    APRT -->|"status approved<br/>next run"| EXEC --> NANGO
    EXEC -->|"done"| JOBS
    PLAN <--> MODELS
    PICK <--> DV
    VERIFY_A <--> DV
    VERIFY_P <--> DV
    PROP <--> DV
    MEM --> ENC --> VEC --> RE
    MEKO -.->|"traces into"| PLAN
    RUN --> DB
```

- **One door in**: the worker route is the only cross-user code path (`claim_next_job`). Everything after the claim runs as `app.user_id = job.user_id`.
- **Slow over wrong, in order**: budget gate → plan → classify → propose → verify → approve → hash-checked execute. Nothing writes outside JenyAI without a pending `approvals` row carrying a SHA-256 `payload_hash`.
- **Two verifier modes**: answer mode fact-checks text; proposal mode checks the *payload against the user's request* (planner disclaimers like "no tool active" don't veto).
- **Memory is two-tier**: private pgvector memory (always on, per-user, deletable/exportable) vs. Meko collective memory (degrades gracefully on auth failure).
- **Models**: planner reasons on GLM-5.3-Flash; structured-output calls (pick/propose/verify) run on the fast DeepSeek model with a 4000-token cap.
- **Not on the map on purpose**: `agents/agent.ts` (template with sandbox/shell) exists but is unregistered — P0 keeps it out of the runtime.

---

## 9. Revised build order (supersedes parts of task.md)

- [x] **P0 Security:** ~~rotate exposed keys~~ (owner: keys kept, cost-capped in consoles, 2026-12-04); removed sandbox/workspace + generic proxy from `lumi`; server-side `userId`; endpoint allowlists. *(Done 2026-12-04 — see below.)*
- [x] **P1 Free infra:** `infra/docker-compose.yml` (api + nango-free + postgres/pgvector + redis) + `backend/Dockerfile` + `infra/README.md` (Hetzner CX22 + Coolify steps). Docker is not installed on the dev laptop, so the stack is verified by build/typecheck here and first `up` happens on the VPS. `.env` only on host.
- [x] **P2 Auth + tenancy:** Auth.js login; `users` table; every table `user_id` + RLS; `chat_tool_config` real (replaced stub in `toolLoader.ts`). *(Done 2026-12-04 — see below. Requires configured `AUTH_GOOGLE_*` + running Postgres to exercise end-to-end.)*
- [x] **P3 Model router:** default Flash via DeepSeek/OpenRouter/OpenAI-Luna fallback, `decide` classifier, verifier pass, prompt-cache-stable prefix, per-user budget. Frontier only BYO-model/escalation. *(Done 2026-12-04 — see below.)*
- [x] **P4 Jobs:** jobs table + worker loop (PG queue), Board Jobs/Approvals UI using existing Board components; notification on completion. *(Done 2026-12-04 — see below. End-to-end run still needs live Postgres + provider keys.)*
- [ ] **P5 Memory pages:** page-per-subject w/ citations in Postgres (+pgvector search), Board viewer/editor; Meko for shared knowledge + traces (hackathon).
- [ ] **P6 Tools v1 (read-only):** Gmail read, Calendar read, Drive/Notion search via self-hosted Nango proxy allowlist. Then Calendar write + Gmail send *behind approval cards only*.
- [ ] **P7 First named job:** Scholarship Finder (or Inbox Triage) as a Skill bot (§6.1) with shared-DB write-back + TTL.
- [ ] **P8 Hackathon demo:** the §8 pipeline end-to-end + token/audit metrics (existing task.md Phases 8–9).

## 10. Open decisions for you

1. ~~Name collision~~ RESOLVED 2026-12-04: renamed product to **JenyAI** (agent, UI, infra, keys; legacy localStorage keys migrate). Competitor references to LumiAI/lumiai.io in this doc intentionally remain.
2. First vertical job: Scholarship Finder (your example, strong shared-DB story) vs Inbox Triage (daily habit, retention). Pick ONE for the demo and first launch.
3. Meko after the hackathon: keep only if its free/paid tier stays ~$0 at your scale; your private memory already lives in your PG, so exit is cheap by design.

### P0/P1 implementation record (2026-12-04)

- `backend/src/mastra/agents/jenyai.ts` — Workspace/sandbox/web_fetch removed; only allowlisted read tools + web_search + Meko; `maxSteps` 100→20; write tools not registered; instructions: untrusted content is data, no self-executing writes.
- `backend/src/mastra/tools/nango.ts` — generic model-chosen proxy deleted. `gmail_search/read`, `calendar_list`, `notion_search` build URLs server-side, checked against `ALLOWLIST`; `gmail_send`, `calendar_create/patch` require `approvedAction + approvedPayloadHash` (sha256 of exact input) in RequestContext.
- `backend/src/mastra/agents/agent.ts` + `index.ts` — template agent (sandbox) marked DEV-ONLY and **unregistered**; only `jenyai` is exposed. `schedule-tools` agentId fixed `agent`→`jenyai`.
- `backend/src/mastra/lib/requestUser.ts` (new) — sole place `userId` enters `RequestContext`; `toolLoader.ts` now requires it.
- `lib/session.ts` + `app/api/chat/route.ts` (new, Next 16 route handler) — session-cookie-only identity, client `userId` rejected (400), no session → 401. Returns 501 until the P4 jobs pipeline lands.
- `infra/docker-compose.yml`, `backend/Dockerfile`, `infra/postgres/init.sql`, `infra/.env.example`, `infra/backup.sh`, `infra/README.md`, `.gitleaks.toml` — free stack (self-hosted Nango Auth+Proxy, PG+pgvector, Redis), localhost-only bindings, PG/Redis unpublished, Hetzer+Coolify runbook.
- Keys kept per owner decision (cost-capped in consoles). Docker is not installed on the dev laptop: compose is authored + build-verified, first `docker compose up` runs on the VPS/local Docker install.

### Rename + P2 implementation record (2026-12-04)

- **Renamed Lumi → JenyAI** across app, components, lib, backend agent (`agents/lumi.ts` → `agents/jenyai.ts`, agent id/name `jenyai`/`JenyAI`), infra containers/DB defaults, session cookie, and package name. CSS classes renamed to `jenyai-shell`/`jenyai-sidebar`. Legacy localStorage keys (`lumitheme`, `lumileftcols`, `lumilayout`) still read as fallback and migrated on write. Competitor references to LumiAI remain untouched. Meta title was already `JenyAI — Personal AI`.
- `auth.ts` — Auth.js v5 (`next-auth@5.0.0-beta.32`) with Google (enabled only when `AUTH_GOOGLE_ID/SECRET` set), JWT sessions, and sign-in upsert into `users` via `upsert_user_by_email`; `session.user.id` is the DB UUID.
- `app/api/auth/[...nextauth]/route.ts` — Auth.js handlers (Node runtime). `app/login/page.tsx` — server-action Google sign-in page.
- `lib/session.ts` — now reads `auth()`; still the sole identity source for API routes. `lib/db.ts` — `pg` pool, `withUser(userId, fn)` (`BEGIN` + `set_config('app.user_id')` + `COMMIT`) and `upsertUserByEmail()`.
- `infra/migrations/001_p2_auth_tenancy.sql` — `users`, `provider_connections`, `chat_tool_config` with UUID FKs, unique per-user constraints, indexes, and **forced RLS** using `NULLIF(current_setting('app.user_id', true),'')::uuid`; mounted as init `02-p2.sql` for fresh Compose installs and applies manually to existing DBs.
- `app/api/tools/route.ts`, `app/api/tools/toggle/route.ts`, `app/api/tools/sync/route.ts`, `lib/tools-registry.ts`, `lib/nango.ts` — list/toggle/sync for the one conversation (`chat_id = userId`), rejecting client `userId`, syncing Nango connection IDs/status only (no tokens).
- `backend/src/mastra/lib/toolLoader.ts` — real PG query: enabled `chat_tool_config` joined to connected `provider_connections`, under RLS, returning read tool IDs. `DATABASE_URL` unset retains an explicit dev-only fallback.
- Root `.env.example` adds `AUTH_*`, `DATABASE_URL`, `NANGO_*`, `MASTRA_API_URL`. Nango clients are now lazy in both projects (SDK throws at construction with an empty key, which broke Next page-data collection). Next 16 fixes applied during build: no `runtime` export on the Auth.js route (Cache Components), `instant = false` on `/login`. Frontend `pnpm build` passes with `/api/auth`, `/api/chat`, `/api/tools*`, `/login` compiled. Remaining end-to-end verification needs a live Postgres + Google OAuth credentials.

### P3 implementation record (2026-12-04)

- `backend/src/mastra/lib/modelRouter.ts` — role→model mapping (`planner|decider|verifier|frontier`) with env overrides (`MODEL_*`). Cheap default resolves DeepSeek Flash → OpenRouter DeepSeek → `openai/gpt-6-luna`, so OpenAI-only setups stay cheap instead of breaking. `plannerModel(requestContext)` escalates only on server-set `modelTier='frontier'`/`complexity='high'` or a validated BYO model string. `STABLE_PREFIX` is the byte-identical prompt-cache prefix.
- `backend/src/mastra/agents/jenyai.ts` — `model: ({requestContext}) => plannerModel(requestContext)` (dynamic model per Mastra docs); observational-memory model switched to the decider tier; instructions now start with `STABLE_PREFIX`.
- `backend/src/mastra/lib/decide.ts` — `decide()`/`pick()` classifier agent on the decider model, structured output, runs outside the planner context (LumiAI pattern).
- `backend/src/mastra/lib/verify.ts` — `verifyDraft(draft, sources)` second-pass checker on the verifier model: flags unsupported claims, returns corrected draft.
- `backend/src/mastra/lib/budget.ts` + `infra/migrations/002_p3_model_usage.sql` — `user_model_usage`/`user_budgets` (forced RLS), `checkBudget()` (200k/day default), `recordUsage()`/`recordFromResult()`, in-memory ledger when `DATABASE_URL` is unset. Migration mounted as Compose init `03-p3.sql`.
- Verified: backend `tsc --noEmit` passes; `structuredOutput:{schema}` usage matches `docs-agents-structured-output.md`. Live model calls still need a provider key in `backend/.env` (currently empty — capped in consoles per owner).

### Side quest (parked, not the main build)

ExtraOrbital preference saved globally (`~/.config/opencode/AGENTS.md`); `pre-setup` passes; `orbital-game/` slices scaffold wrote files but its dependency/provision steps failed on Windows (`spawnSync npx.cmd EINVAL`). Resume only on request — JenyAI P4 is next.

### P4 implementation record (2026-12-04)

- `infra/migrations/003_p4_jobs.sql` — `jobs` (queued→running→done|needs_approval|failed|rejected|cancelled, idempotency key) + `approvals` (pending→approved|rejected|expired, payload+canonical text+hash, 24h expiry) with forced RLS; `claim_next_job()` SECURITY DEFINER (requeues stale `running`, claims oldest `queued` with `SKIP LOCKED`). Mounted as Compose init `04-p4.sql`.
- Backend: `lib/db.ts` (pool, `withUserTx`, `claimNextJob`, `updateJob`), `jobs/runner.ts` (budget gate → planner run with read-only tools → `pick(write|answer)` → verify → approval → `needs_approval`; approved jobs go straight to `executeApproved`), `jobs/executor.ts` (approved-only, canonical payload replayed through the tool's own hash gate, receipt stored), `lib/propose.ts` (structured action proposer with per-action payload validation), `routes/internal.ts` (`POST /internal/jobs/run`, `x-internal-key` gated, 4-min cap) registered in `index.ts` `server.apiRoutes`.
- Next: `app/api/chat` creates a job + `after(triggerWorker)`; `app/api/jobs[/[id][/approve|/reject|/retry]]` for list/get/decide; `lib/worker.ts` trigger; `components/board/JobsPanel.tsx` (polls 8s, Approve/Reject/Retry) mounted in `Board.tsx`; chat `handleSend` replaced (mock replies deleted) with create→poll→post result/approval/failed messages.
- `INTERNAL_API_KEY` added to `infra/.env.example`, root `.env.example`, and Compose `api` env. Verified: backend `tsc` clean, `mastra build` success, frontend `next build` success with all routes compiled.

### E2B sandbox run record (2026-12-04/05)

- Sandbox `id1nhewv64khevq6yrthp` = `itts2k7sxi1jthcq4h7bk` snapshotted as `visualises-project/jenyai-run-v1` and respawned with `network: { allowPublicTraffic: true }`. (New E2B projects default to **private** traffic — the first URL needed a token header browsers can't send. Setting lives at create time; forks inherit it, snapshots don't.)
- Shape: default 2CPU/512MB (resizable templates not enabled for the team so no bigger shape). Swap 2GB added, Node 22 via nodesource, pnpm via `npm i -g` (corepack shims were broken), Postgres 15 + pgvector via PGDG, tuned for 512MB.
- Lean deploy: `pnpm build` locally → upload `.mastra/output` (minus node_modules) + `.next/standalone` minus node_modules + `.next/static` + `.next/node_modules` (Turbopack-vendored externals — **required**, standalone omits it) + `public` + `infra/migrations`. `pnpm install --prod` in sandbox for both.
- Gotchas found: (1) Turbopack hashed externals (`pg-<hash>`) resolve via `.next/node_modules/<hash>` alias dirs — must upload `.next/node_modules`; a dead copy must be replaced by symlink to the real pnpm package. (2) Never `pkill -f "node server.js"` — matches its own shell; kill stale `next-server` by PID. (3) Sandboxes die on the 1h timeout; keep `setTimeout` calls frequent and snapshot before long idle gaps.
- Verified on the public sandbox: web 200 + title, `/api/tools` + `/api/chat` → 401 unauthenticated (correct), `/internal/jobs/run` → 401 without key and `{"ok":true,"idle":true}` with key (claim path works), Mastra API up, all 7 tables migrated. Meko key rotated 2026-12-05 (`mko_tkn_eucd…`, also in local `backend/.env`): direct `listTools` returns 33 tools (artifacts, knowledgebase, selflearning, projects, AMP).
- Ops gotchas: `node .mastra/output/index.mjs` does NOT auto-load `.env` — always `set -a; . ./.env; set +a` first (or Compose env). LibSQL needs an existing `data/` dir (`mkdir -p` before start) or boot crashes with SQLITE_CANTOPEN. Backend OOM-killed once on 512MB during `pnpm install` — swap is now mandatory.
- Still open for a full job run: planner model key (NVIDIA value + model choice pending) and Google redirect URI for the sandbox host.

### P5 implementation record (2026-12-05/06)

- `infra/migrations/004_p5_memory_board.sql` — private memory (`memory_pages`, `memory_facts` with `vector(1024)`) + board tables (`tasks`, `reminders`, `updates`, `notes`), forced RLS on every table, HNSW-ish ivfflat index on embeddings, per-user indexes. `infra/migrations/005_definer_ownership.sql` — DROP+CREATE of `upsert_user_by_email` with `out_*` names (fixes PL/pgSQL OUT/column collision) and `claim_next_job` re-owned by `postgres` so definer functions bypass RLS; app role stays non-BYPASSRLS. 005 must run in an owner/superuser context.
- Backend: `lib/sie.ts` (encode + rerank REST client, retry only on 429/503 with `Retry-After`, respects `X-SIE-Fallback-Error`; plus `sieModel()` = `@ai-sdk/openai` `createOpenAI({baseURL:'${SIE_API_URL}/v1'})` instance), `lib/memory.ts` (save/search/delete/export with pgvector + rerank), `tools/memory.ts` (`memory_search`, `memory_save`), agent instructions updated.
- `lib/modelRouter.ts` — when `SIE_API_KEY` is set, every role resolves to a SIE provider instance (planner/decider/verifier = `zai-org/GLM-5.3-Flash:relay`, frontier = `deepseek-ai/DeepSeek-V4.1-Flash-1017`, both confirmed in `/v1/models`); `MODEL_*` overrides still win, `sie:<id>` selects a SIE model explicitly. Falls back to the old cheap defaults when SIE is unset.
- SIE is OpenAI-native: `/v1/encode/{model}` (1024-dim, `is_query`), `/v1/score/{model}` (rerank), `/v1/chat/completions` with tool calling verified live.
- Mastra's built-in `webSearchTool` is provider-native (OpenAI/Anthropic/Google/xAI only) and hard-fails on SIE models; it was removed from the agent toolset (also consistent with the P0 no-web posture). `web_search` is no longer offered until a provider-agnostic search tool exists.
- Local development now runs on **ExtraOrbital Postgres** (`npx extraorbital add postgres` → Neon, project `p-8bb81224`, env in root `.env`). Local frontend fixes (Dec 2026, all verified in `next dev`): (1) Tailwind v4 auto content detection globbed the whole repo and choked on the backend's locked `mastra.duckdb` — `globals.css` now uses `@import "tailwindcss" source(none)` + explicit `@source ../app|../components`, and root `.gitignore` excludes backend runtime dirs; (2) `next/font/google` is unresolvable under pnpm in Next 16.4.6 (`@vercel/turbopack-next/...` not installed) — Geist variable woff2 vendored to `app/fonts/` + `next/font/local`, same `--font-geist-*` tokens; (3) `app/page.tsx` read its HTML extracts through a `read(p)` helper, making the path statically unknown so the file tracer swept the project and died on the locked `.duckdb.wal` (os error 32) — now three literal `readFileSync` calls. `/`, `/login` (with Google button), and `/api/*` all serve locally. Full local pipeline green 9/9 (`scripts/local/e2e-jobs.mjs`, `mastra dev` on :4111): memory save → done + facts stored; recall → done citing stored facts; email + calendar → `needs_approval` with hashed approval rows and exact payloads.
- Write-path verifier fix: the planner disclaims when no integration tools are active ("I can't send emails myself"), and the old verifier compared the proposal against that disclaimer — so identical conditions passed for email but failed for calendar. `verifyDraft()` now has proposal mode: the user request is source 1 and its explicit details (recipient/date/time/title/body) justify the payload; missing tool calls don't invalidate a proposal awaiting human approval (`lib/verify.ts`, `jobs/runner.ts`). Neon gives the app a scoped role (`xo_owner`) that owns the tables but has **no BYPASSRLS and no CREATEROLE**, so the two cross-tenant helpers could not bypass FORCE RLS via function ownership. `infra/migrations/006_managed_pg_definer.sql` keeps the helpers' signatures but opens a transaction-scoped hole with `set_config('app.auth_context','signin',true)` (users read/insert/update) and `set_config('app.worker','on',true)` (jobs read/update); ordinary requests only set `app.user_id`, so isolation is unchanged. `005` now skips `OWNER TO postgres` when that role does not exist. Verified locally: 14/14 DB checks (upsert idempotency, jobs/approvals/board/memory RLS, `claim_next_job`, SIE 1024-dim embed → pgvector cosine, cascade delete).
- Review fixes (2026-12-08, all in `backend/src/mastra`): Gmail proposals are now human-readable `{to, subject, body}` — the model never hand-rolls MIME; `tools/nango.ts` builds RFC822+base64url server-side (`buildGmailRaw`, RFC2047 subject), so the approval card and verifier see exactly what sends. `ask_user`/`autoResumeSuspendedTools` and `start/stop_schedule` unregistered from the agent and `index.ts` (a suspended run would wedge fire-and-forget jobs; schedules had no approval or ownership check). Nango reads now send queries via `params` (per the SDK's `ProxyConfiguration` type) instead of `data`, and `lookupConnectionId` uses the first-class `userId` filter. `pick`/`verifyDraft`/`proposeAction` record token usage via `recordFromResult` (budgets previously counted the planner only); `checkBudget` takes a per-user advisory lock against concurrent claims. `calendar_patch` proposals require at least one changed field.
- Chat/approvals/settings wiring (2026-12-09): TanStack Query (`lib/jobs.ts`: `useJobs` adaptive polling, `useJob`, `useSendChat`, optimistic `useJobAction`) drives chat sends from `lib/app-context.tsx` (tracked-job phases announce Done/Needs-you in-stream), the in-chat `ApprovalStrip`, and the Board `JobsPanel` off one cache. Full-screen `/settings` (kb design from `settings.html`): profile name save, theme, memory view/delete/export/wipe, per-tool toggles (`/api/tools/toggle`), MCP/model status — all live APIs, no placeholders. Verified: pipeline 9/9 (one slow-settle retry), approvals E2E 8/8, auth loop 7/7, settings E2E 11/11, production build 23 routes green.
- Guest sign-in + real trails + Board writes (2026-12-10): anonymous guest users (per-browser httpOnly cookie -> synthetic `guest-<uuid>@guest.jenyai` row, RLS-isolated, `GUEST_SIGNIN_ENABLED=false` kill-switch) so Google never blocks the road; `AUTH_URL` no longer pinned locally (host-derived origin fixes :3001 callbacks). Planner now runs via `agent.stream()` — real tool-call/tool-result chunks are persisted onto `jobs.sources` live (plus a deterministic tool-layer trail), and `/api/jobs*` selects `j.sources`; the chat thinking trail renders those actual calls (demo copy deleted). New Board tools (`task_create/list/complete`, `note_create/list`) let the agent create tasks/notes on the user's own Board with no approval (internal writes, like memory_save); Scoreboard tasks/notes now read real `/api/board` data with optimistic toggles. Verified: guest E2E 14/14, settings 11/11, board-AI 6/6 (task+note rows + real trail names), auth loop 7/7.
- Two runtime bugs found by the first real live job: (1) AI SDK v5+ resolves `provider(id)` to the **Responses API**, but SIE only serves `/v1/chat/completions` — `sieModel()` now uses `provider.chat(id)` (verified with a live tool call); (2) `getActiveTools()` returned only integration tools, and Mastra's `activeTools` **filters** the agent toolset, so `memory_search`/`memory_save` were unavailable during jobs — the runner now always includes them. Also fixed `toolLoader` SQL: the query used only `$2` while pg still requires `$1` to appear, and `set_config` now casts `$1::text`.
- Structured-output calls truncated on GLM-5.3-Flash (`finishReason: length`) because its reasoning tokens consume the default output budget. `decide`/`verify`/`proposeAction` now pass `modelSettings: { maxOutputTokens: 4000, temperature: 0 }`, and the decider/verifier roles default to `SIE_FAST_MODEL` = `deepseek-ai/DeepSeek-V4.1-Flash-1017` (no reasoning, ~3x faster). The write/answer classifier prompt now states that saving to the user's own private memory is **not** an external write, so memory requests no longer get routed to an approval proposal.
- Live flow verified on E2B (SIE planner): "remember my dentist" → `memory_save` → 2 facts stored → job `done`; "when is my dentist appointment?" → `memory_search` → answered Dr. Rahman + morning preference; usage recorded (14.8k tokens). One more classifier bug surfaced: a send-email request whose planner output read "draft awaiting approval" was classified `answer`, so no approval row was created. Local probes showed the fix: classify the **user request**, not the planner wording — the prompt now says "write" wins even when the planner only drafted or asked to confirm (probe: 3/3 correct; old prompt 0/3).
- Meko MCP currently returns HTTP 401 `invalid_token` (the rotated key is rejected; the host also does not resolve from the dev laptop). `loadMekoTools()` degrades gracefully, so jobs run without collective memory until a fresh token is issued.
- Next: `lib/sie.ts`, `/api/memory/*`, `/api/board/*` route handlers.
- E2B verification: 7/7 suite green (users upsert, RLS isolation, `claim_next_job` behavior, board CRUD + RLS, memory embed→pgvector→rerank roundtrip, memory RLS, cascade cleanup).
- Ops: added `supervise.sh` in the sandbox (`/home/user/runner`) — starts postgres, keeps `node index.mjs` and `node server.js` alive via PID files, rotates logs over 50MB. Backend must still run with `set -a; . ./.env; set +a` and an existing `data/`.

---
*Saved alongside `task.md` (phases) and the sandbox-per-bot architecture note. Next: P5 memory pages, then P6 read-only tools v1.*
