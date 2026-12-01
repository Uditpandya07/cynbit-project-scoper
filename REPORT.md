# Technical report: Cynbit project scoper

**Candidate:** Udit Pandya  
**Role:** Full Stack Developer Intern  
**Repository:** https://github.com/Uditpandya07/cynbit-project-scoper  
**Live prototype:** https://cynbit-project-scoper.vercel.app/

## Problem statement

Cynbit sells AI automation and custom software, but a prospective visitor reaching a service page is typically sent to a generic enquiry or discovery action. That loses the context implied by the service they were exploring. The contact journey also starts from a free-text message: useful for the team eventually, but not immediately useful to a visitor who is still turning an idea into a project.

This prototype improves that first high-intent moment. It gives a visitor a practical draft route before a sales conversation: relevant capabilities, delivery phases, a time estimate, delivery risks, and the questions that need answering first. If the visitor chooses to continue, Cynbit receives the same structured route with their contact details.

The product hypothesis is simple: a useful artifact is a better bridge from browsing to a qualified conversation than a blank contact form.

## Product approach

I deliberately did not make another generic AI chat interface or estimate card. The scope is presented as a transit route:

- Each phase is a station and project duration determines station spacing.
- Service capabilities are coloured lines running through shared delivery stages.
- Selecting or focusing a station reveals its outcome and the relevant risk.
- Budget and timeline choices alter the generated plan, so the route reflects an actual planning trade-off rather than decorative output.

This gives the tool one memorable visual idea while keeping the rest of the interaction calm and direct. The page works on mobile, has keyboard-operable SVG stations and a text alternative, honours reduced-motion preferences, and has a print stylesheet for a one-page proposal.

## Architecture

```mermaid
flowchart LR
  A[Visitor brief] --> B[POST /api/scope]
  B --> C[Zod validation + rate limit]
  C --> D[Deterministic rules engine]
  D --> E[SSE station events]
  E --> F[Accessible route map]
  F --> G[Share link / print]
  F --> H[POST /api/lead]
  H --> I[Console demo log or Supabase]
```

The client receives server-sent events from `/api/scope`, including individual phase events followed by the completed scope. This keeps the interaction ready for a future model provider while preserving the same experience in demo mode.

## Stack and implementation

| Choice | Reason |
|---|---|
| Next.js 16, React 19, TypeScript | One deployable application with typed UI and server routes. |
| Zod 4 | Validates untrusted visitor input, share-link payloads, and lead data. |
| Deterministic rules engine | Works without a key or network dependency and makes the prototype demonstrable on every deployment. |
| SVG and CSS | Keeps the map responsive, accessible, printable, and lightweight without a charting dependency. |
| Vercel | Provides a straightforward Next.js deployment from the GitHub main branch. |

The rules engine recognises service needs such as AI agents, LLM automation, voice agents, product development, cloud delivery and legacy migration. It also detects CRM, WhatsApp, payment, ERP and email integrations, then adds integration or sensitive-data risks where appropriate. Timeline and a constrained budget influence the build duration.

Scopes can be copied as versioned, base64url-encoded query data. They are validated on load and require no database to share. The lead endpoint retains a honeypot, input validation, request-size guard, and IP-based in-memory rate limit. When Supabase is not configured, it tells the visitor honestly that the request was validated and logged only in demo mode.

## Verification and results

Verified on December 1, 2026:

- `npm run build` completed successfully.
- `npm test` completed successfully: 5 of 5 tests passed.
- The deployed homepage returned HTTP 200 and served the updated route-first interface.
- A production `POST /api/scope` request returned a valid SSE stream: `started`, four station events, then `complete` with a structured scope.

No Lighthouse score is reported because it has not been measured against the deployed site. No conversion, lead-volume, testimonial, LLM-provider, or Supabase-storage results are claimed because they have not been verified.

## Limitations and next steps

- The shipped prototype intentionally uses the deterministic planning engine. A production provider adapter should be added only with evaluation fixtures, output validation, and cost/latency monitoring.
- In-memory limiting is per server instance. A production rollout should replace it with a shared service such as Upstash Redis.
- Supabase lead storage remains optional and has not been configured for this demo.
- The recommended site integration is to point relevant Cynbit service CTAs at `/?service=ai-agents` (and service-specific equivalents) so the visitor's existing context pre-populates the route.
- The next meaningful measurement is the completion rate from scoped plan to submitted lead, compared with the existing contact route.
