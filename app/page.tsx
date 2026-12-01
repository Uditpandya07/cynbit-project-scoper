"use client";
import { useState } from "react";
import type { Scope } from "../lib/scope";

const EXAMPLES = [
  "AI voice assistant that answers calls for our clinic, books appointments, and updates our CRM",
  "Customer portal and dashboard for our logistics SaaS, deployed on AWS with CI/CD",
  "Extract data from supplier invoices (PDF) and push it into our accounting system with an LLM",
];

export default function Page() {
  const [brief, setBrief] = useState("");
  const [budget, setBudget] = useState("unsure");
  const [urgency, setUrgency] = useState("flexible");
  const [scope, setScope] = useState<Scope | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState<"" | "demo" | "stored">("");

  async function generate() {
    setBusy(true); setError(""); setSent("");
    try {
      const res = await fetch("/api/scope", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ brief, budget, urgency }) });
      const data = await res.json();
      if (!res.ok) setError(data.error ?? "Something went wrong. Try again."); else setScope(data);
    } catch { setError("Network error. Check your connection and try again."); }
    setBusy(false);
  }

  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget); setError("");
    const res = await fetch("/api/lead", { method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: f.get("name"), email: f.get("email"), website: f.get("website") ?? "", brief, scope }) });
    const data = await res.json();
    if (res.ok) setSent(data.mode); else setError(data.error ?? "Could not send. Try again.");
  }

  const weeks = scope?.phases.reduce((a, p) => a + p.weeks, 0) ?? 0;

  return (
    <main>
      <header><p>Cynbit Technologies · Prototype for the Full Stack Developer Intern assessment</p></header>
      <h1>Describe the project. Get a plan you can send.</h1>
      <p className="lede">Cynbit's contact page promises a tailored overview before the first call. This tool drafts it in seconds: services, stack, phases, and the questions your team should settle first.</p>
      <div className="grid">
        <section className="panel" aria-labelledby="in">
          <h2 id="in" style={{ margin: 0, fontSize: 18 }}>Your project</h2>
          <label htmlFor="brief">What are you building or automating?</label>
          <textarea id="brief" value={brief} maxLength={1500} onChange={(e) => setBrief(e.target.value)} placeholder="Who uses it, what it should do, and any systems it must connect to." />
          <p className="hint">Start from an example:</p>
          <div>{EXAMPLES.map((x, i) => <button key={i} type="button" className="ghost" onClick={() => setBrief(x)}>Example {i + 1}</button>)}</div>
          <div className="row">
            <div><label htmlFor="b">Budget</label>
              <select id="b" value={budget} onChange={(e) => setBudget(e.target.value)}>
                <option value="unsure">Not sure yet</option><option value="under-2k">Under $2k</option><option value="2k-10k">$2k–$10k</option><option value="10k-50k">$10k–$50k</option><option value="50k-plus">$50k+</option>
              </select></div>
            <div><label htmlFor="u">Timeline</label>
              <select id="u" value={urgency} onChange={(e) => setUrgency(e.target.value)}>
                <option value="flexible">Flexible</option><option value="1-3-months">1–3 months</option><option value="asap">As soon as possible</option>
              </select></div>
          </div>
          <button onClick={generate} disabled={busy || brief.trim().length < 20}>{busy ? "Generating scope…" : "Generate scope"}</button>
          {brief.trim().length < 20 && <p className="hint">Write at least 20 characters to continue.</p>}
          {error && <p className="err" role="alert">{error}</p>}
        </section>

        <section className="panel sheet" aria-live="polite" aria-label="Scope sheet">
          {!scope ? <p className="empty">Your scope sheet appears here. Pick an example or describe your own project, then select Generate scope.</p> : (<>
            <h2>{scope.summary}</h2>
            <p className="hint">{scope.source === "ai" ? "Drafted by an LLM and validated against a schema." : "Drafted by the built-in rules engine."} A Cynbit engineer confirms every estimate.</p>
            <h3>Timeline</h3>
            <div className="bar" role="img" aria-label={`${scope.phases.length} phases, ${weeks} weeks in total`}>
              {scope.phases.map((p) => <div className="seg" key={p.name} style={{ flexGrow: p.weeks, flexBasis: 0 }}><b>{p.weeks}w</b>{p.name}</div>)}
            </div>
            <p className="total">Estimated total: <strong>{Math.round(weeks * 0.85)}–{Math.round(weeks * 1.25)} weeks</strong></p>
            <ul className="phases">{scope.phases.map((p) => <li key={p.name}><b>{p.name}.</b> {p.outcome}</li>)}</ul>
            <h3>Services</h3><div className="tags">{scope.services.map((s) => <span className="tag" key={s.id}>{s.label}</span>)}</div>
            <h3>Suggested stack</h3><div className="tags">{scope.stack.map((s) => <span className="tag" key={s}>{s}</span>)}</div>
            <h3>Questions to settle first</h3><ul className="q">{scope.questions.map((q) => <li key={q}>{q}</li>)}</ul>
            <h3>Send this scope to Cynbit</h3>
            {sent ? <p className="ok" role="status">{sent === "stored" ? "Sent. The Cynbit team will reply within 24 hours." : "Received in demo mode: the request was validated and logged on the server, but no database is connected."}</p> : (
              <form onSubmit={send}>
                <label htmlFor="n">Name</label><input id="n" name="name" required minLength={2} autoComplete="name" />
                <label htmlFor="e">Email</label><input id="e" name="email" type="email" required autoComplete="email" />
                <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
                <button type="submit">Send scope to Cynbit</button>
              </form>)}
          </>)}
        </section>
      </div>
    </main>
  );
}
