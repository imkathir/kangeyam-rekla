import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { fetchCashfreePayment, fetchRazorpayPayment, mapMode } from "@/lib/payments";
import { markPaid } from "@/lib/service";
import { sendRegistrationWhatsApp } from "@/lib/whatsapp";

// Admin actions: verify payment with gateway, mark paid manually (cash/offline), resend WhatsApp.
export async function POST(req: NextRequest) {
  const { id, action, mode } = await req.json();
  const reg = await db().get("registrations", String(id));
  if (!reg) return NextResponse.json({ error: "Not found" }, { status: 404 });
  try {
    if (action === "verify") {
      if (reg.status === "PAID") return NextResponse.json({ row: reg, message: "Already PAID" });
      if (reg.gateway === "cashfree") {
        const p = await fetchCashfreePayment(reg.order_id);
        if (p?.payment_status === "SUCCESS") {
          const row = await markPaid(reg.order_id, { gateway: "cashfree", mode: mapMode(p.payment_group), paymentId: String(p.cf_payment_id) });
          return NextResponse.json({ row, message: "Verified with Cashfree" });
        }
      }
      if (reg.gateway === "razorpay" && reg.gateway_payment_id) {
        const p = await fetchRazorpayPayment(reg.gateway_payment_id);
        if (p?.status === "captured") {
          const row = await markPaid(reg.order_id, { gateway: "razorpay", mode: mapMode(p.method), paymentId: p.id });
          return NextResponse.json({ row, message: "Verified with Razorpay" });
        }
      }
      return NextResponse.json({ row: reg, message: "No successful payment found at gateway" });
    }
    if (action === "mark_paid") {
      const row = await markPaid(reg.order_id, { gateway: "offline", mode: mode || "CASH" });
      return NextResponse.json({ row, message: "Marked as PAID" });
    }
    if (action === "resend_whatsapp") {
      if (reg.status !== "PAID") return NextResponse.json({ error: "Only PAID registrations" }, { status: 400 });
      const st = await sendRegistrationWhatsApp(reg);
      const row = await db().update("registrations", reg.id, { whatsapp_status: st });
      return NextResponse.json({ row, message: `WhatsApp: ${st}` });
    }
    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}
