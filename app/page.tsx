"use client";

import { useEffect, useMemo, useState } from "react";
import type { Scope } from "../lib/scope";
import { mapLayout } from "../lib/map-layout";
import { decodeScope, encodeScope } from "../lib/share";

const examples = [
  "AI voice assistant that answers calls for our clinic, books appointments, and updates our CRM",
  "Customer portal and dashboard for our logistics SaaS, deployed on AWS with CI/CD",
  "Extract data from supplier invoices and push it into our accounting system",
];
const serviceColors = ["#ed6a45", "#178394", "#d7a52b"];

export default function Page() {
  const [brief, setBrief] = useState("");
  const [budget, setBudget] = useState("unsure");
  const [urgency, setUrgency] = useState("flexible");
  const [scope, setScope] = useState<Scope | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState<"" | "demo" | "stored">("");

  useEffect(() => {
    const query = new URLSearchParams(location.search);
    const shared = query.get("scope");
    if (shared) setScope(decodeScope(shared));
    if (query.get("service") === "ai-agents") setBrief("I need an AI agent to automate a repeatable customer or internal workflow.");
  }, []);

  const layout = useMemo(() => scope && mapLayout(scope), [scope]);
  const weeks = scope?.phases.reduce((total, phase) => total + phase.weeks, 0) ?? 0;

  async function generate() {
    setBusy(true); setMessage(""); setSent("");
    try {
      const response = await fetch("/api/scope", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ brief, budget, urgency }) });
      const reader = response.body?.getReader();
      if (!response.ok || !reader) throw new Error((await response.json().catch(() => ({ error: "Scope stream did not start." }))).error);
      let buffer = "";
      for (;;) {
        const chunk = await reader.read(); if (chunk.done) break;
        buffer += new TextDecoder().decode(chunk.value);
        for (const line of buffer.split("\n")) if (line.startsWith("data: ")) {
          try { const event = JSON.parse(line.slice(6)) as { type: string; scope?: Scope }; if (event.type === "complete" && event.scope) setScope(event.scope); } catch { /* wait for a full event */ }
        }
      }
    } catch (error) { setMessage(error instanceof Error ? error.message : "Check your connection and try again."); }
    setBusy(false);
  }

  async function share() {
    if (!scope) return;
    const url = `${location.origin}${location.pathname}?scope=${encodeScope(scope)}`;
    await navigator.clipboard.writeText(url); history.replaceState(null, "", url); setMessage("Share link copied.");
  }

  async function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!scope) return;
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/lead", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: form.get("name"), email: form.get("email"), website: form.get("website") ?? "", brief, scope, shareUrl: location.href }) });
    const result = await response.json() as { mode?: "demo" | "stored"; error?: string };
    if (response.ok && result.mode) setSent(result.mode); else setMessage(result.error ?? "Could not send your scope. Try again.");
  }

  return <main>
    <header className="site-header"><a className="brand" href="/"><span>C</span> Cynbit <em>project scoper</em></a><p>From first idea to a decision-ready route</p></header>
    <section className="hero"><p className="eyebrow">A better first conversation</p><h1>Make the work<br /><i>feel possible.</i></h1><p className="hero-copy">Turn a rough idea into a practical route: the right capabilities, clear phases, and the questions worth answering before a build starts.</p><div className="hero-notes"><span>Built for service enquiries</span><span>Shareable in one link</span><span>Useful without an AI key</span></div></section>
    <div className="workbench">
      <section className="brief panel" aria-labelledby="start-title">
        <div className="section-mark">01</div><h2 id="start-title">Start with the situation</h2><p className="quiet">No pitch deck needed. A few useful details are enough.</p>
        <label htmlFor="brief">What are you building or improving?</label>
        <textarea id="brief" value={brief} onChange={(event) => setBrief(event.target.value)} maxLength={1500} placeholder="Who uses it, what should change, and what systems does it need to connect to?" />
        <p className="field-note">{brief.length}/1,500 · {brief.trim().length < 20 ? "at least 20 characters required" : "ready to scope"}</p>
        <div className="examples" aria-label="Example briefs">{examples.map((example, index) => <button type="button" key={example} onClick={() => setBrief(example)}>Try example {index + 1}</button>)}</div>
        <div className="controls"><label>Budget<select value={budget} onChange={(event) => setBudget(event.target.value)}><option value="unsure">Not sure yet</option><option value="under-2k">Under $2k</option><option value="2k-10k">$2k–$10k</option><option value="10k-50k">$10k–$50k</option><option value="50k-plus">$50k+</option></select></label><label>Timeline<select value={urgency} onChange={(event) => setUrgency(event.target.value)}><option value="flexible">Flexible</option><option value="1-3-months">1–3 months</option><option value="asap">As soon as possible</option></select></label></div>
        <button className="primary" onClick={generate} disabled={busy || brief.trim().length < 20}>{busy ? "Drawing your route…" : "Generate scope"}</button>
        <p className="privacy">Your brief is treated as project data, never as instructions.</p>{message && <p className="notice" role="status">{message}</p>}
      </section>
      <section className="route panel" aria-live="polite" aria-label="Generated project route">
        {!scope ? <EmptyRoute /> : <ScopeRoute scope={scope} layout={layout!} weeks={weeks} onShare={share} onSend={send} sent={sent} />}
      </section>
    </div>
  </main>;
}

function EmptyRoute() { return <div className="empty-route"><div className="route-placeholder"><span /><span /><span /><span /></div><p className="eyebrow">Your project route</p><h2>Four stations.<br />One clear next move.</h2><p>Discovery, prototype, build and launch will appear here as an interactive route tailored to your context.</p><div className="empty-points"><span>Practical scope</span><span>Delivery risks</span><span>Questions to settle</span></div></div>; }

function ScopeRoute({ scope, layout, weeks, onShare, onSend, sent }: { scope: Scope; layout: NonNullable<ReturnType<typeof mapLayout>>; weeks: number; onShare: () => void; onSend: (event: React.FormEvent<HTMLFormElement>) => void; sent: "" | "demo" | "stored" }) {
  const [active, setActive] = useState(0); const phase = scope.phases[active];
  return <><div className="route-top"><div><p className="eyebrow">02 · Draft route</p><h2>{scope.summary}</h2></div><button className="link-button" onClick={onShare}>Copy share link</button></div><div className="journey"><span>Estimated journey</span><strong>{weeks} weeks</strong><span>Drafted with {scope.source === "rules" ? "Cynbit’s planning engine" : "validated AI"}</span></div>
    <div className="map-wrap"><svg viewBox={`0 0 ${layout.width} ${layout.height}`} role="img" aria-label={`Project route with ${scope.phases.length} stations over ${weeks} weeks`}><path className="base-line" d={layout.path} />{scope.services.map((service, index) => <path key={service.id} className="service-line" style={{ stroke: serviceColors[index] }} d={layout.path} transform={`translate(0 ${index * 7 - 7})`} />)}{layout.stations.map((station, index) => <g key={station.id} className={`station ${active === index ? "selected" : ""}`} tabIndex={0} role="button" onClick={() => setActive(index)} onFocus={() => setActive(index)}><title>{station.name}: {scope.phases[index].outcome}</title><circle cx={station.x} cy={station.y} r="15" /><text className="week" x={station.x} y={station.y + 4} textAnchor="middle">{station.week}w</text><text className="station-name" x={station.x} y={station.y + 42} textAnchor="middle">{station.name}</text></g>)}</svg><ol className="sr-only">{scope.phases.map((item) => <li key={item.name}>{item.name}: {item.outcome}</li>)}</ol></div>
    <div className="station-card"><span>{String(active + 1).padStart(2, "0")}</span><div><h3>{phase.name}</h3><p>{phase.outcome}</p>{phase.risks?.length ? <small>Watch-out: {phase.risks.join(" ")}</small> : <small>Use the stations to inspect each phase.</small>}</div></div>
    <div className="legend">{scope.services.map((service, index) => <span key={service.id}><i style={{ background: serviceColors[index] }} />{service.label}</span>)}</div>
    <details open><summary>What this route includes</summary><div className="details"><div><h3>Suggested stack</h3><p>{scope.stack.join(" · ")}</p></div><div><h3>Questions to settle first</h3><ul>{scope.questions.map((question) => <li key={question}>{question}</li>)}</ul></div>{scope.risks.length > 0 && <div><h3>Delivery watch-outs</h3><p>{scope.risks.join(" ")}</p></div>}</div></details><div className="route-actions"><button className="secondary" onClick={() => window.print()}>Download proposal</button><span>Print-ready one-page brief</span></div>
    <form className="lead" onSubmit={onSend}>{sent ? <p className="success" role="status">{sent === "stored" ? "Sent. Cynbit has stored your scope and contact details." : "Received in demo mode. It was validated and logged on the server, but no database is connected."}</p> : <><div><p className="eyebrow">03 · Continue the conversation</p><h3>Send this route to Cynbit</h3></div><div className="lead-fields"><label>Name<input name="name" required minLength={2} autoComplete="name" /></label><label>Email<input name="email" type="email" required autoComplete="email" /></label></div><input className="honeypot" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" /><button className="primary" type="submit">Send scope to Cynbit</button></>}</form>
  </>;
}
