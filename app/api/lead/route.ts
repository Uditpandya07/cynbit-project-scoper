import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { limited } from "../../../lib/ratelimit";

const LeadSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(120),
  brief: z.string().trim().min(20).max(1500),
  scope: z.record(z.string(), z.unknown()),
  shareUrl: z.string().url().max(8000),
  website: z.string().max(0).optional(), // honeypot: real users leave it empty
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  if (limited(`lead:${ip}`, 4)) return NextResponse.json({ error: "Too many requests. Try again in a minute." }, { status: 429 });
  const parsed = LeadSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Enter your name, a valid email, and keep the project description." }, { status: 400 });
  const { website: _hp, ...lead } = parsed.data;

  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SERVICE_KEY;
  if (!url || !key) { console.log("[lead:demo]", JSON.stringify(lead)); return NextResponse.json({ ok: true, mode: "demo" }); }
  const res = await fetch(`${url}/rest/v1/leads`, {
    method: "POST",
    headers: { apikey: key, authorization: `Bearer ${key}`, "content-type": "application/json", prefer: "return=minimal" },
    body: JSON.stringify(lead),
  });
  if (!res.ok) return NextResponse.json({ error: "Could not save your request. Email opportunities@cynbit.in instead." }, { status: 502 });
  return NextResponse.json({ ok: true, mode: "stored" });
}
