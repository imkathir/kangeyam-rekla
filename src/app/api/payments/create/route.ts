import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { createGatewayOrder } from "@/lib/payments";
import { markPaid } from "@/lib/service";

export async function POST(req: NextRequest) {
  try {
    const { registrationId } = await req.json();
    const reg = await db().get("registrations", String(registrationId));
    if (!reg) return NextResponse.json({ error: "Registration not found" }, { status: 404 });
    if (reg.status === "PAID") return NextResponse.json({ paid: true, redirect: `/payment/callback?order_id=${reg.order_id}` });
    // Fully discounted (e.g. 100% winner coupon) → confirm without gateway
    if (reg.amount <= 0) {
      await markPaid(reg.order_id, { gateway: "coupon", mode: "COUPON", amount: 0 });
      return NextResponse.json({ paid: true, redirect: `/payment/callback?order_id=${reg.order_id}` });
    }
    const p1 = (await db().get("members", reg.p1_member_id))!;
    const origin = process.env.APP_URL || req.nextUrl.origin;
    const data = await createGatewayOrder(reg, p1, origin);
    return NextResponse.json({ ...data, orderRef: reg.order_id });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Payment init failed" }, { status: 400 });
  }
}
