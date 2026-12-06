# JenyAI infra — free self-hosted stack (P1)

Implements RESEARCH.md §4: **one VPS, ~€4.50/mo, $0 SaaS subscriptions.**
Docker is **not installed on the dev laptop** — this stack runs on the VPS
(or any machine with Docker). It was verified here by build/typecheck only.

## What runs

| Service | Image / build | Port (host) | Notes |
|---|---|---|---|
| `api` | `backend/Dockerfile` (Mastra) | `127.0.0.1:4111` | Agent API. Studio disabled in prod. |
| `nango-server` | `nangohq/nango-server:hosted-0.72.6` | `127.0.0.1:3003` / `:3009` UI | **Free tier = Auth + Proxy**, all JenyAI uses. Tokens encrypted on *your* box. |
| `postgres` | `pgvector/pgvector:pg16` | internal only | DBs `jenyai` (+pgvector) and `nango` (see `postgres/init.sql`). |
| `redis` | `redis:7-alpine` | internal only | Queue/cache. |

Next.js web stays on Vercel free for now; it calls `api` once P4/P5 wire it.

## Local / VPS run

```bash
cp infra/.env.example infra/.env
# fill every secret (openssl rand -base64 32 / -hex 24). NANGO_ENCRYPTION_KEY:
# generate once and NEVER change it — stored credentials depend on it.
docker compose --env-file infra/.env -f infra/docker-compose.yml up -d --build
docker compose --env-file infra/.env -f infra/docker-compose.yml ps
curl http://127.0.0.1:4111/api        # Mastra API index
# Nango dashboard: http://127.0.0.1:3009 (login from infra/.env)
```

Then in the Nango dashboard: create integrations `gmail`, `google-calendar`,
`notion` (your own OAuth apps), copy its secret key into `infra/.env` as
`NANGO_KEY`, and restart `api`.

## Hetzner + Coolify deploy (≈30 min)

1. Hetzner Cloud → create **CX22** (2 vCPU / 4GB, ~€4.50/mo), Ubuntu 24.04, add your SSH key.
2. Install Coolify on it (one-liner from coolify.io), open its UI, set a strong admin password + 2FA.
3. Coolify → New Resource → **Docker Compose** → point at this repo, compose path `infra/docker-compose.yml`, paste `infra/.env` values into its env editor.
4. Domains: `api.<your-domain>` → `api:4111`, `nango.<your-domain>` → `nango-server:3003`. Coolify/Caddy issues HTTPS automatically. Put Cloudflare (free) DNS + proxy in front.
5. Restrict by firewall: SSH + 80/443 only. Postgres/Redis publish no ports (already internal in compose).
6. Backups: add cron on the host — `0 3 * * * cd /opt/jenyai && bash infra/backup.sh` — and sync `backups/` to Cloudflare R2.

## Security notes (P0)

- Only `api`/`nango-server` bind, and only to `127.0.0.1`; the reverse proxy is the single public entry.
- Secrets live only in `infra/.env` on the host (gitignored) and in provider consoles. Run `gitleaks git` before pushing (`.gitleaks.toml`).
- Nango dashboard must never be public without its login + HTTPS; prefer VPN/SSH tunnel for admin.
- Provider keys are cost-capped in their consoles (owner decision, 2026-12-04). Revisit rotation if caps change.
- Losing `NANGO_ENCRYPTION_KEY` = losing every stored user credential. Back it up (password manager), never rotate it casually.
