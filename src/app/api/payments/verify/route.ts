import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { fetchRazorpayPayment, mapMode, verifyRazorpayCheckout } from "@/lib/payments";
import { markPaid } from "@/lib/service";
import type { Registration } from "@/lib/types";

// Razorpay Checkout success handler → verify signature server-side, then mark paid.
export async function POST(req: NextRequest) {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = await req.json();
  if (!verifyRazorpayCheckout(razorpay_order_id, razorpay_payment_id, razorpay_signature))
    return NextResponse.json({ error: "Signature verification failed" }, { status: 400 });
  const [reg] = await db().list("registrations", { gateway_session: razorpay_order_id } as Partial<Registration>);
  if (!reg) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  const pay = await fetchRazorpayPayment(razorpay_payment_id);
  const updated = await markPaid(reg.order_id, { gateway: "razorpay", mode: mapMode(pay?.method), paymentId: razorpay_payment_id });
  return NextResponse.json({ ok: true, redirect: `/payment/callback?order_id=${updated.order_id}` });
}
