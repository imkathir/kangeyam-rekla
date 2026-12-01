import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import type { TableName } from "@/lib/types";
import { ADMIN_SCHEMA, clean } from "../../schema";

const ok = (t: string): t is TableName => t in ADMIN_SCHEMA;

export async function PUT(req: NextRequest, ctx: { params: Promise<{ table: string; id: string }> }) {
  const { table, id } = await ctx.params;
  if (!ok(table)) return NextResponse.json({ error: "Unknown table" }, { status: 404 });
  try {
    const data = clean(table, await req.json());
    delete data.id;
    const row = await db().update(table, decodeURIComponent(id), data as any);
    return NextResponse.json({ row });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}

export async function DELETE(_req: NextRequest, ctx: { params: Promise<{ table: string; id: string }> }) {
  const { table, id } = await ctx.params;
  if (!ok(table) || table === "registrations" || table === "notifications") return NextResponse.json({ error: "Not allowed" }, { status: 400 });
  const key = decodeURIComponent(id);
  if (table === "events") {
    for (const d of await db().list("distances", { event_id: key } as any)) await db().remove("distances", d.id);
  }
  await db().remove(table, key);
  return NextResponse.json({ ok: true });
}
