import { test } from "node:test";
import assert from "node:assert/strict";
import { rulesScope, BriefSchema } from "../lib/scope.ts";

const parse = (brief: string, extra = {}) => BriefSchema.parse({ brief, ...extra });

test("maps a voice + CRM brief to matching services", () => {
  const s = rulesScope(parse("We need an AI voice assistant that answers phone calls and updates our CRM"));
  const ids = s.services.map((x) => x.id);
  assert.ok(ids.includes("voice-agents"));
  assert.equal(s.source, "rules");
});

test("falls back to full-stack when nothing matches", () => {
  assert.equal(rulesScope(parse("Something completely unspecific and vague here")).services[0].id, "full-stack");
});

test("urgent briefs get a shorter build phase", () => {
  const text = "Build a SaaS dashboard with an AI agent for our sales team";
  const normal = rulesScope(parse(text)).phases[2].weeks;
  const asap = rulesScope(parse(text, { urgency: "asap" })).phases[2].weeks;
  assert.ok(asap < normal);
});

test("rejects too-short briefs", () => {
  assert.equal(BriefSchema.safeParse({ brief: "app" }).success, false);
});
