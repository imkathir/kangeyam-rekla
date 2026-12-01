import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { distanceLabelEn } from "@/lib/format";

export const dynamic = "force-dynamic";

// CSV export of registered carts (optionally by event / distance / status)
export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  let regs = await db().list("registrations");
  if (sp.get("event_id")) regs = regs.filter((r) => r.event_id === sp.get("event_id"));
  if (sp.get("distance_id")) regs = regs.filter((r) => r.distance_id === sp.get("distance_id"));
  if (sp.get("status")) regs = regs.filter((r) => r.status === sp.get("status"));
  const [members, distances, events] = await Promise.all([db().list("members"), db().list("distances"), db().list("events")]);
  const M = new Map(members.map((m) => [m.id, m]));
  const D = new Map(distances.map((d) => [d.id, d]));
  const E = new Map(events.map((e) => [e.id, e]));
  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const head = ["Receipt No", "Order ID", "Event", "Category", "Cart No (P1 ID)", "Participant 01", "Village 01", "Phone 01", "Participant 02", "Village 02", "Phone 02", "Same Owner", "Coupon", "Fee", "Discount", "Amount", "Status", "Gateway", "Mode", "Paid At", "WhatsApp"];
  const lines = regs
    .sort((a, b) => a.created_at.localeCompare(b.created_at))
    .map((r) => {
      const p1 = M.get(r.p1_member_id), p2 = r.p2_member_id ? M.get(r.p2_member_id) : null, d = D.get(r.distance_id);
      return [r.receipt_no, r.order_id, E.get(r.event_id)?.title_en, d ? distanceLabelEn(d) : "", r.p1_member_id, p1?.name, p1?.village, r.p1_phone,
        p2?.name ?? "", p2?.village ?? "", r.p2_phone ?? "", r.same_owner ? "Yes" : "No", r.coupon_code ?? "", r.base_fee, r.discount, r.amount,
        r.status, r.gateway ?? "", r.payment_mode ?? "", r.paid_at ?? "", r.whatsapp_status ?? ""].map(esc).join(",");
    });
  const csv = "\uFEFF" + [head.map(esc).join(","), ...lines].join("\n");
  return new NextResponse(csv, {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="registrations-${Date.now()}.csv"` },
  });
}
