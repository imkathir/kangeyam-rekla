import { NextRequest, NextResponse } from "next/server";
import { signMock } from "@/lib/payments";
import { POST as webhook } from "../../webhooks/payment/route";

// Test-mode simulator: dispatches a signed event into the real webhook handler (same code path as live gateways).
export async function POST(req: NextRequest) {
  const { orderId, mode, outcome } = await req.json();
  const raw = JSON.stringify({
    event: outcome === "fail" ? "payment.failed" : "payment.success",
    order_id: String(orderId), mode: String(mode || "UPI"), payment_id: "mockpay_" + Date.now().toString(36),
  });
  const res = await webhook(
    new NextRequest(new URL("/api/webhooks/payment", req.nextUrl.origin), {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-mock-signature": signMock(raw) },
      body: raw,
    })
  );
  const data = await res.json().catch(() => ({}));
  return NextResponse.json({ ...data, redirect: `/payment/callback?order_id=${encodeURIComponent(orderId)}` }, { status: res.status });
}
