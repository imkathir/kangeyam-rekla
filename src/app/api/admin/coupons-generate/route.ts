import { NextRequest, NextResponse } from "next/server";
import { db, nowIso, uid } from "@/lib/db";

// Bulk-generate single-use or winner-tier coupon codes.
export async function POST(req: NextRequest) {
  const b = await req.json();
  const count = Math.min(200, Math.max(1, Number(b.count) || 1));
  const prefix = String(b.prefix || "KR").toUpperCase().replace(/[^A-Z0-9-]/g, "");
  const existing = new Set((await db().list("coupons")).map((c) => c.code));
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const rows = [];
  for (let i = 0; i < count; i++) {
    let code = "";
    do {
      code = `${prefix}-${Array.from({ length: 5 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join("")}`;
    } while (existing.has(code));
    existing.add(code);
    rows.push(
      await db().insert("coupons", {
        id: uid("cou_"), code, event_id: b.event_id || null, distance_id: b.distance_id || null,
        kind: b.kind === "flat" ? "flat" : "percent", value: Number(b.value) || 0, tier: b.tier || null,
        max_uses: Math.max(1, Number(b.max_uses) || 1), used_count: 0, active: true, created_at: nowIso(),
      })
    );
  }
  return NextResponse.json({ rows });
}
