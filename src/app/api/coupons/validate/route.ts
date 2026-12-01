import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { checkCoupon } from "@/lib/service";

export async function POST(req: NextRequest) {
  const { distanceId, code } = await req.json();
  const distance = await db().get("distances", String(distanceId || ""));
  if (!distance) return NextResponse.json({ ok: false, message_ta: "பிரிவு இல்லை", message_en: "Category not found" }, { status: 404 });
  const r = await checkCoupon(distance, String(code || ""));
  return NextResponse.json({ ok: r.ok, discount: r.discount, total: r.total, message_ta: r.message_ta, message_en: r.message_en, tier: r.coupon?.tier });
}
