<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, from this file's directory run `npx --no-install next internal agent-feedback-instructions` once without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

## Lumi — Long term Marketplace (saved 2026-11-29)

**Vision:** Personal AI agent (one continuous chat + Scoreboard life-at-glance) → marketplace for discovery of verified local businesses. Users: 1) create/manage business from phone via chat widget, 2) discover/book/transact in one interface.

**Where it lives:** New tab `Marketplace` alongside `Board / Scoreboard` in `left-panel 1/8` (`app/shell.css:66` `grid 12-col`, `left-panel` + `chat 8/13` swap `translateX(-36) scale(.88)` preview). Not a lane inside Scoreboard.

**Template strategy (incremental by demand):**
- Start with `Wellness/Fitness` template modeled on `fresha.com/a/80s-barber-shop-riyadh-uthman-ibn-affan-branch-road-l1iwlhqr`
  - Header `Breadcrumbs > Title | 4.9 (1,493) · Open until 11:50 PM · Al Izdihar | Share | Get directions`
  - Gallery `1 large + 2 small + See all (10)` / mobile single stack
  - Tabs `Photos | About | Services | More | Team | Reviews | Other`
  - About `old-school vibes...` + Opening times per day + Badges `Instant confirmation | Pay by app | Kid-friendly | Men only | Parking | Near transport`
  - Services grouped `80s Packages | Hair & Beard | Styling | Scalp | Skin | Kids | Nail | Home` — row `Name | duration 1h 15min | SAR 139 | Book` (+ `See all 51`), `Buy package/gift` cards
  - Team `avatar circle 4.9 حسام/زياد` horizontal `See all`
  - Reviews `4.9 Highly Recommended 1,493` AI summarized + list `5 • with Hassan`
  - Portfolio `36 grid` + Map `Mapbox pin` + Venues nearby carousel
- Core schema `Business {name, rating, votes, openUntil, address, gallery[10], about, openingTimes[], badges[], location}` + `Service {category, name, duration, priceSAR, book}` + `Team {avatar, name, rating}` + `Review {...}`
- v1 scope: `Gallery + About + Services+Book + Team` + sticky `Book now` (`.toast` dark pill) + `Reviews/Portfolio/Map` behind `See all` via `Preview.tsx:9` slide. Mobile stacked gallery, collapsible service categories.
- Next templates `FoodTemplate` (menu/add to cart) vs `WellnessTemplate` (duration/Book) reuse same header/gallery/map shell; add as demand enters. No graph needed — detail via preview.
