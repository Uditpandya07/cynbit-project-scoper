# Cynbit project scoper

A route-first project intake prototype for Cynbit. A visitor describes an initiative and receives a practical, shareable delivery route before deciding whether to contact the team.

**Live prototype:** https://cynbit-project-scoper.vercel.app/  
**Technical report:** [REPORT.md](./REPORT.md)

## 60-second tour

1. Open `/?service=ai-agents` from a service CTA, or write a project brief.
2. Select budget and timeline, then choose **Generate scope**.
3. Inspect focusable route stations, copy a self-contained share link, print a proposal, or send the structured scope to Cynbit.

## Run locally

```bash
npm install
npm run dev
npm test
npm run build
```

## Configuration

| Variable | Purpose | Required |
|---|---|---|
| `SUPABASE_URL` | Supabase REST endpoint for lead storage | No |
| `SUPABASE_SERVICE_KEY` | Server-only Supabase service key | No |
| `NEXT_PUBLIC_SITE_URL` | Canonical deployed URL for social metadata | No |

Without Supabase, a lead is validated then logged in demo mode; the interface clearly says it was not stored. Never expose the service key through a `NEXT_PUBLIC_` variable.

## Integrating with cynbit.in

Point a relevant service CTA at `https://cynbit-project-scoper.vercel.app/?service=ai-agents`. The resulting scope uses a validated, versioned URL parameter, so a visitor can share it without an account or database record.

## Technical outline

- `lib/scope.ts`: input schemas and deterministic service/risk/integration rules.
- `lib/map-layout.ts`: pure map geometry.
- `lib/share.ts`: validated versioned share-link encoding.
- `app/api/scope`: rate-limited SSE scope generation.
- `app/api/lead`: validated honeypot-protected lead endpoint.
- `app/page.tsx`: accessible transit-route interface and print proposal view.
