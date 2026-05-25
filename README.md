# Hermes Agentic OS Dashboard

Built by z.ai from Meridian's architecture handoff (v2). Ready for deployment to RackNerd VPS.

## Quick Start

```bash
# Install dependencies
bun install

# Set up database
mkdir -p db
cp .env.example .env
bunx prisma db push
bunx prisma db seed

# Run dev server
bun run dev
```

## Deploy to VPS (RackNerd)

```bash
# On VPS (107.174.79.244):
scp -r ./hermes-agentic-os root@107.174.79.244:/root/dashboard/

# SSH into VPS
ssh root@107.174.79.244

cd /root/dashboard
bun install
bunx prisma db push --accept-data-loss
bunx prisma db seed

# Run with PM2 (production)
pm2 start "bun run start" --name hermes-dashboard
pm2 save

# Or run directly
bun run dev
```

## Set up Caddy (dashboard.prysmn.com)

1. Add DNS record in Cloudflare: `dashboard.prysmn.com` → A → `107.174.79.244` (proxied)
2. Caddy will auto-provision TLS

```
# Caddyfile
dashboard.prysmn.com {
    reverse_proxy localhost:3000
}
```

## Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Database**: Prisma ORM + SQLite
- **UI**: shadcn/ui + Tailwind CSS 4
- **Charts**: Recharts
- **Kanban**: @dnd-kit
- **Runtime**: Bun

## What's Included

| Piece | Files |
|-------|-------|
| 8 Prisma models | `prisma/schema.prisma` |
| Seed data | `prisma/seed.ts` |
| 18 API routes | `src/app/api/` |
| 8 frontend views | `src/components/dashboard/` |
| Global layout + nav | `src/app/page.tsx` |

## API Endpoints (18)

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | /api/leads | List leads (filtered) |
| GET | /api/leads/[id] | Single lead with relations |
| PATCH | /api/leads/[id] | Update lead |
| GET | /api/agents | List all agents |
| PATCH | /api/agents/[id] | Update agent state |
| GET | /api/audits | List audits |
| GET | /api/audits/[id] | Single audit |
| GET | /api/outreach | List outreach |
| PATCH | /api/outreach/[id] | Update outreach |
| GET | /api/metrics | Daily metrics |
| GET | /api/metrics/summary | Aggregated metrics |
| GET | /api/qa-reports | QA reports |
| GET | /api/qa-reports/[id] | Single QA report |
| GET | /api/activity | Activity logs |
| POST | /api/command | Dispatch command to agent |
| GET | /api/onboarding | Onboarding plans |
| GET | /api/onboarding/[id] | Single onboarding |
| PATCH | /api/onboarding/[id] | Update onboarding |

## Meridian's Integration Layer (TODO)

These scripts connect the dashboard to real Hermes data:

1. **vault_sync.py** — Obsidian vault ↔ SQLite bidirectional sync
2. **discord_bridge.py** — Discord channel relay + command router
3. **Cron data feeder** — Daily summary, follow-ups, CFO reports push to DB

See `integration-scripts-plan.md` in the handoff package for specs.
