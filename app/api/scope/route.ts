import { NextRequest, NextResponse } from "next/server";
import { BriefSchema, makeScope } from "../../../lib/scope";
import { limited } from "../../../lib/ratelimit";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  if (limited(`scope:${ip}`)) return NextResponse.json({ error: "Too many requests. Try again in a minute." }, { status: 429 });
  const body = await req.json().catch(() => null);
  const parsed = BriefSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  return NextResponse.json(await makeScope(parsed.data));
}
