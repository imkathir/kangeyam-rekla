import { NextRequest, NextResponse } from "next/server";
import { db, nowIso, uid } from "@/lib/db";
import type { TableName } from "@/lib/types";
import { ADMIN_SCHEMA, clean } from "../schema";

export const dynamic = "force-dynamic";
const ok = (t: string): t is TableName => t in ADMIN_SCHEMA;

export async function GET(req: NextRequest, ctx: { params: Promise<{ table: string }> }) {
  const { table } = await ctx.params;
  if (!ok(table)) return NextResponse.json({ error: "Unknown table" }, { status: 404 });
  const filter: Record<string, string> = {};
  req.nextUrl.searchParams.forEach((v, k) => (filter[k] = v));
  const rows = await db().list(table, Object.keys(filter).length ? (filter as any) : undefined);
  return NextResponse.json({ rows });
}

export async function POST(req: NextRequest, ctx: { params: Promise<{ table: string }> }) {
  const { table } = await ctx.params;
  if (!ok(table) || ["registrations", "results", "notifications"].includes(table))
    return NextResponse.json({ error: "Not allowed" }, { status: 400 });
  try {
    const body = await req.json();
    const data = clean(table, body);
    let id = uid(table.slice(0, 3) + "_");
    if (table === "members") {
      id = String(data.id || "").trim();
      if (!id) {
        const all = await db().list("members");
        id = String(Math.max(0, ...all.map((m) => Number(m.id) || 0)) + 1);
      }
      if (await db().get("members", id)) return NextResponse.json({ error: `Member ID ${id} already exists` }, { status: 409 });
      if (!data.name || String(data.phone || "").length !== 10) return NextResponse.json({ error: "Name and 10-digit phone required" }, { status: 400 });
    }
    if (table === "events") {
      const slug = String(data.title_en || "event").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      id = (await db().get("events", slug)) ? `${slug}-${Date.now().toString(36).slice(-4)}` : slug || id;
      data.registration_open ??= true;
      data.results_published ??= false;
    }
    if (table === "coupons") {
      const exists = (await db().list("coupons")).some((c) => c.code === data.code);
      if (exists) return NextResponse.json({ error: "Code already exists" }, { status: 409 });
      data.used_count ??= 0;
      data.active ??= true;
    }
    const row = await db().insert(table, { ...data, id, created_at: nowIso() } as any);
    return NextResponse.json({ row });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}
