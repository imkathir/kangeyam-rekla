import { NextRequest, NextResponse } from "next/server";
import { db, nowIso, uid } from "@/lib/db";
import type { Result } from "@/lib/types";

// Replace all result rows for one distance category of an event.
export async function POST(req: NextRequest) {
  const { event_id, distance_id, rows } = await req.json();
  if (!event_id || !distance_id || !Array.isArray(rows)) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  const old = await db().list("results", { distance_id } as Partial<Result>);
  for (const r of old) await db().remove("results", r.id);
  const saved: Result[] = [];
  for (const [i, r] of rows.entries()) {
    if (!r.participant && !r.cart_no) continue;
    saved.push(
      await db().insert("results", {
        id: uid("res_"), event_id, distance_id, rank: Number(r.rank) || i + 1, cart_no: r.cart_no || null,
        participant: String(r.participant || ""), village: r.village || null, bull_details: r.bull_details || null,
        time: String(r.time || ""), registration_id: r.registration_id || null, created_at: nowIso(),
      })
    );
  }
  return NextResponse.json({ rows: saved });
}
