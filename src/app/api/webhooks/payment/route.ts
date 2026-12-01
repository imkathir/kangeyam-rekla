import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { mapMode, verifyCashfreeWebhook, verifyMock, verifyRazorpayWebhook } from "@/lib/payments";
import { markFailed, markPaid } from "@/lib/service";
import type { Registration } from "@/lib/types";

/**
 * Unified payment webhook: Razorpay, Cashfree and the built-in test simulator.
 * On success → registration marked PAID → receipt allocated → WhatsApp confirmation sent.
 */
export async function POST(req: NextRequest) {
  const raw = await req.text();
  const h = req.headers;
  try {
    // Razorpay
    if (h.get("x-razorpay-signature")) {
      if (!verifyRazorpayWebhook(raw, h.get("x-razorpay-signature")!)) return NextResponse.json({ error: "bad signature" }, { status: 401 });
      const evt = JSON.parse(raw);
      const pay = evt.payload?.payment?.entity;
      const rzpOrder = pay?.order_id || evt.payload?.order?.entity?.id;
      const [reg] = await db().list("registrations", { gateway_session: rzpOrder } as Partial<Registration>);
      if (!reg) return NextResponse.json({ ok: true, ignored: "unknown order" });
      if (evt.event === "payment.captured" || evt.event === "order.paid")
        await markPaid(reg.order_id, { gateway: "razorpay", mode: mapMode(pay?.method), paymentId: pay?.id, amount: pay ? pay.amount / 100 : null });
      else if (evt.event === "payment.failed") await markFailed(reg.order_id);
      return NextResponse.json({ ok: true });
    }
    // Cashfree
    if (h.get("x-webhook-signature")) {
      if (!verifyCashfreeWebhook(raw, h.get("x-webhook-signature")!, h.get("x-webhook-timestamp") || ""))
        return NextResponse.json({ error: "bad signature" }, { status: 401 });
      const evt = JSON.parse(raw);
      const orderId = evt.data?.order?.order_id;
      const pay = evt.data?.payment;
      if (pay?.payment_status === "SUCCESS")
        await markPaid(orderId, { gateway: "cashfree", mode: mapMode(pay.payment_group), paymentId: String(pay.cf_payment_id), amount: pay.payment_amount });
      else if (pay?.payment_status === "FAILED") await markFailed(orderId);
      return NextResponse.json({ ok: true });
    }
    // Test-mode simulator
    if (h.get("x-mock-signature")) {
      if (!verifyMock(raw, h.get("x-mock-signature")!)) return NextResponse.json({ error: "bad signature" }, { status: 401 });
      const evt = JSON.parse(raw);
      if (evt.event === "payment.success") {
        const reg = await markPaid(evt.order_id, { gateway: "mock", mode: mapMode(evt.mode), paymentId: evt.payment_id });
        return NextResponse.json({ ok: true, status: reg.status });
      }
      await markFailed(evt.order_id);
      return NextResponse.json({ ok: true, status: "FAILED" });
    }
    return NextResponse.json({ error: "Unknown webhook source" }, { status: 400 });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}
