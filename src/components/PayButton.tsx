"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, CreditCard } from "lucide-react";
import { fmtINR } from "@/lib/format";
import { T } from "./T";

function loadScript(src: string) {
  return new Promise<void>((res, rej) => {
    if (document.querySelector(`script[src="${src}"]`)) return res();
    const s = document.createElement("script");
    s.src = src; s.onload = () => res(); s.onerror = () => rej(new Error("Failed to load payment SDK"));
    document.body.appendChild(s);
  });
}

export default function PayButton({ registrationId, amount }: { registrationId: string; amount: number }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function pay() {
    setBusy(true); setErr("");
    try {
      const r = await fetch("/api/payments/create", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ registrationId }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      if (d.redirect) return router.push(d.redirect);
      if (d.gateway === "mock") return router.push(d.mockUrl);

      if (d.gateway === "razorpay") {
        await loadScript("https://checkout.razorpay.com/v1/checkout.js");
        const rzp = new (window as any).Razorpay({
          key: d.razorpay.key, order_id: d.razorpay.orderId, amount: d.razorpay.amount, currency: "INR",
          name: "Kangeyam Rekla Registration", description: `Registration ${d.orderRef}`,
          prefill: { name: d.razorpay.name, contact: d.razorpay.contact },
          theme: { color: "#0F172A" },
          handler: async (resp: any) => {
            const v = await fetch("/api/payments/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(resp) });
            const vd = await v.json();
            router.push(vd.redirect || `/payment/callback?order_id=${d.orderRef}`);
          },
          modal: { ondismiss: () => setBusy(false) },
        });
        rzp.on("payment.failed", () => router.push(`/payment/callback?order_id=${d.orderRef}&failed=1`));
        rzp.open();
        return;
      }
      if (d.gateway === "cashfree") {
        await loadScript("https://sdk.cashfree.com/js/v3/cashfree.js");
        const cf = (window as any).Cashfree({ mode: d.cashfree.mode });
        await cf.checkout({ paymentSessionId: d.cashfree.paymentSessionId, redirectTarget: "_self" });
        return;
      }
    } catch (e: any) {
      setErr(e.message || "Payment failed to start"); setBusy(false);
    }
  }

  return (
    <div className="mt-5">
      {err && <p className="mb-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-700 ring-1 ring-rose-200">{err}</p>}
      <button onClick={pay} disabled={busy} className="btn-primary w-full py-3.5 text-base">
        {busy ? <Loader2 size={18} className="animate-spin" /> : <CreditCard size={18} />}
        <T ta={<span className="font-tamil">{fmtINR(amount)} செலுத்தவும்</span>} en={`Pay ${fmtINR(amount)} Now`} inline />
      </button>
    </div>
  );
}
