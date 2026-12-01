# Cynbit Project Scoper (assessment prototype)

An AI-assisted intake tool for cynbit.in. A visitor describes a project and gets a draft scope: services, stack, phased timeline, and clarifying questions. They can send it to Cynbit as a structured lead.

**Live demo:** not deployed from this environment · **Report:** [REPORT.md](./REPORT.md)

## Run locally
```bash
npm install
cp .env.example .env.local   # optional; app works without keys
npm run dev                  # http://localhost:3000
npm test                     # rules-engine unit tests (Node 22+)
```

## Modes
| Env vars | Scoping | Leads |
|---|---|---|
| none | Rules engine | Validated, logged to server console |
| `ANTHROPIC_API_KEY` | LLM, schema-validated, falls back to rules on any failure | as above |
| `SUPABASE_URL` + `SUPABASE_SERVICE_KEY` | as above | Stored in `leads` table |

## Integration

Point an existing service CTA at `/?service=ai-agents`. The generated scope can be copied as a validated, versioned URL; no database is required for sharing.

```sql
create table leads (id bigint generated always as identity primary key, created_at timestamptz default now(),
  name text, email text, brief text, scope jsonb);
alter table leads enable row level security; -- service key bypasses RLS; no public policies
```

## Deploy
Import the repo in Vercel (framework preset: Next.js), add the env vars you want, deploy.

## Structure
- `lib/scope.ts` schemas, Cynbit service catalogue, rules engine, LLM adapter
- `lib/ratelimit.ts` fixed-window limiter
- `app/api/scope`, `app/api/lead` validated route handlers
- `app/page.tsx` the scoper UI
