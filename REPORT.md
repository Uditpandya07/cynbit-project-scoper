# Technical report: AI Project Scoper for cynbit.in

**Candidate:** Udit Pandya · **Role:** Full Stack Developer Intern · **Repo:** not published from this environment · **Live:** not deployed from this environment

## 1. Problem statement
Cynbit sells AI automation and custom software. I reviewed the Services and Contact pages as a prospective client and as a developer.

- **Every service block ends in a generic "Inquire" or "Start discovery" button.** The visitor has already told the site what they care about by scrolling to a service, but that context is lost.
- **The Contact page asks for a free-text message** (name, email, optional company and industry, message). It promises "a tailored strategic overview before we connect", but the visitor gets nothing back until a human replies, and the team receives unstructured text to qualify by hand.
- **Result:** high friction for visitors who cannot yet articulate requirements, and low-signal leads for the team.

*Baseline metrics:* not measured; this repository does not claim conversion or Lighthouse figures without a deployed URL.

**Proposed improvement:** a "Project scoper" that turns a short description into a structured draft scope instantly, then submits it as a structured lead. It delivers the promised overview at the moment of highest intent and gives the team a pre-qualified brief.

## 2. Stack and rationale
| Choice | Why |
|---|---|
| Next.js 16 (App Router) + TypeScript | Listed in Cynbit's own stack; route handlers give frontend and backend in one deployable unit |
| Zod 4 | One schema validates untrusted input *and* LLM output, so malformed model responses cannot reach the UI |
| Anthropic Messages API (optional) | Generates the scope; key is server-side only |
| Rules engine fallback | App works with no key, no network, or an LLM failure; also makes tests deterministic |
| Supabase REST (optional) | Lead storage without an ORM for a prototype; Cynbit already lists Supabase and PostgreSQL |
| Vercel | Zero-config Next.js hosting |

## 3. Implementation
1. **Input validation** (`lib/scope.ts`): brief 20–1,500 chars; budget and timeline are enums.
2. **Scoping:** `makeScope` tries the LLM first. The prompt wraps the brief in tags and tells the model to treat it as data; output must parse as JSON and pass `LlmSchema` (service ids restricted to Cynbit's catalogue, bounded phase weeks). Any failure (no key, timeout at 20 s, non-200, invalid JSON) falls back to `rulesScope`, which scores the brief against per-service keyword patterns and builds four phases, shortening the build phase for urgent timelines.
3. **API** (`app/api/*`): both routes rate-limit by IP (8 scope requests per minute, 4 lead submissions), return typed error messages, and reject bots via a hidden honeypot field.
4. **UI** (`app/page.tsx`): scope sheet with a proportional phase bar, service and stack tags, and questions to settle first. Labelled controls, visible focus, `aria-live` results, responsive layout, reduced-motion respected. The sheet states whether the draft came from the LLM or the rules engine and that an engineer confirms estimates.
5. **Leads:** validated, then stored in Supabase when configured, else logged. The UI tells the visitor which happened, so demo mode never claims delivery.

## 4. Results
Verified locally on Node 22:
- `npm test`: 4 of 4 pass (service mapping, default fallback, urgency shortens build, short-brief rejection).
- `next build`: succeeds; `npm audit`: 0 vulnerabilities.
- Live endpoint checks against the production build: valid brief returns a three-service scope; a 4-character brief returns 400 with a readable message; a lead returns 200; a honeypot submission returns 400; the ninth rapid request returns 429.

**Not yet verified:** the LLM path with a real API key, and Supabase storage. Both are isolated behind env vars and fall back safely.

## 5. Limitations and next steps
- The prototype is standalone; integrating it means mounting `/scope` in Cynbit's site and linking the "Inquire" buttons to it with the service pre-selected.
- In-memory rate limiting is per instance; use Upstash/Redis in production.
- Rules engine keywords are English-only and simple; the LLM path is the quality route.
- Add an admin view of leads, email notification to opportunities@cynbit.in, and analytics events to measure scoper-to-lead conversion against the current form.
