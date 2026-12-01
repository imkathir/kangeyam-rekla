import "server-only";
import { createHmac, timingSafeEqual } from "crypto";
import { db } from "./db";
import type { Member, Registration } from "./types";

export type Gateway = "razorpay" | "cashfree" | "mock";

export function activeGateway(): Gateway {
  const pref = process.env.PAYMENT_GATEWAY as Gateway | undefined;
  const hasRzp = !!(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
  const hasCf = !!(process.env.CASHFREE_APP_ID && process.env.CASHFREE_SECRET_KEY);
  if (pref === "razorpay" && hasRzp) return "razorpay";
  if (pref === "cashfree" && hasCf) return "cashfree";
  if (pref === "mock") return "mock";
  if (hasRzp) return "razorpay";
  if (hasCf) return "cashfree";
  return "mock";
}
/** test | live — Cashfree uses sandbox/production hosts; Razorpay derives mode from key prefix. */
export const paymentEnv = (): "test" | "live" =>
  process.env.PAYMENT_ENV === "live" ? "live" : "test";
const cfBase = () => (paymentEnv() === "live" ? "https://api.cashfree.com/pg" : "https://sandbox.cashfree.com/pg");

const safeEq = (a: string, b: string) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};
const hmacHex = (secret: string, data: string) => createHmac("sha256", secret).update(data).digest("hex");

export const mapMode = (m?: string | null) => {
  const s = (m || "").toLowerCase();
  if (s.includes("upi")) return "UPI";
  if (s.includes("card")) return "CARD";
  if (s.includes("wallet") || s.includes("app")) return "WALLET";
  if (s.includes("net")) return "NET BANKING";
  return (m || "UPI").toUpperCase();
};

export async function createGatewayOrder(reg: Registration, p1: Member, origin: string) {
  const gw = activeGateway();
  if (gw === "razorpay") {
    const auth = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString("base64");
    const res = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: Math.round(reg.amount * 100),
        currency: "INR",
        receipt: reg.order_id,
        notes: { registration_id: reg.id, order_id: reg.order_id },
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error?.description || "Razorpay order failed");
    await db().update("registrations", reg.id, { gateway: "razorpay", gateway_session: data.id });
    return {
      gateway: gw,
      razorpay: {
        key: process.env.RAZORPAY_KEY_ID!, orderId: data.id, amount: data.amount, name: p1.name,
        contact: reg.p1_phone, orderRef: reg.order_id,
      },
    };
  }
  if (gw === "cashfree") {
    const res = await fetch(`${cfBase()}/orders`, {
      method: "POST",
      headers: {
        "x-client-id": process.env.CASHFREE_APP_ID!,
        "x-client-secret": process.env.CASHFREE_SECRET_KEY!,
        "x-api-version": "2023-08-01",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        order_id: reg.order_id,
        order_amount: reg.amount,
        order_currency: "INR",
        customer_details: { customer_id: `M${p1.id}`, customer_phone: reg.p1_phone, customer_name: p1.name },
        order_meta: {
          return_url: `${origin}/payment/callback?order_id={order_id}`,
          notify_url: `${origin}/api/webhooks/payment`,
        },
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.message || "Cashfree order failed");
    await db().update("registrations", reg.id, { gateway: "cashfree", gateway_session: data.payment_session_id });
    return { gateway: gw, cashfree: { paymentSessionId: data.payment_session_id, mode: paymentEnv() === "live" ? "production" : "sandbox" } };
  }
  await db().update("registrations", reg.id, { gateway: "mock" });
  return { gateway: gw, mockUrl: `/payment/mock?order_id=${encodeURIComponent(reg.order_id)}` };
}

/* ---------- Razorpay ---------- */
export function verifyRazorpayCheckout(rzpOrderId: string, paymentId: string, signature: string) {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) return false;
  return safeEq(hmacHex(secret, `${rzpOrderId}|${paymentId}`), signature);
}
export async function fetchRazorpayPayment(paymentId: string) {
  const auth = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString("base64");
  const res = await fetch(`https://api.razorpay.com/v1/payments/${paymentId}`, { headers: { Authorization: `Basic ${auth}` } });
  return res.ok ? res.json() : null;
}

/* ---------- Cashfree ---------- */
export async function fetchCashfreePayment(orderId: string) {
  const res = await fetch(`${cfBase()}/orders/${encodeURIComponent(orderId)}/payments`, {
    headers: {
      "x-client-id": process.env.CASHFREE_APP_ID!,
      "x-client-secret": process.env.CASHFREE_SECRET_KEY!,
      "x-api-version": "2023-08-01",
    },
    cache: "no-store",
  });
  if (!res.ok) return null;
  const list = (await res.json()) as any[];
  return list.find((p) => p.payment_status === "SUCCESS") ?? list[0] ?? null;
}

/* ---------- Webhook signature verification ---------- */
export function verifyRazorpayWebhook(raw: string, sig: string) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  return !!secret && safeEq(hmacHex(secret, raw), sig);
}
export function verifyCashfreeWebhook(raw: string, sig: string, ts: string) {
  const secret = process.env.CASHFREE_SECRET_KEY;
  if (!secret) return false;
  const expected = createHmac("sha256", secret).update(ts + raw).digest("base64");
  return safeEq(expected, sig);
}
const mockSecret = () => process.env.AUTH_SECRET || "kongu-rekla-dev-secret-change-me-in-production";
export const signMock = (raw: string) => hmacHex(mockSecret(), raw);
export const verifyMock = (raw: string, sig: string) => safeEq(signMock(raw), sig);
