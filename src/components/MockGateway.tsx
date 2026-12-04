"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { QrCode, CreditCard, Wallet, Landmark, Loader2, ShieldCheck, FlaskConical } from "lucide-react";
import { fmtINR } from "@/lib/format";
import { T } from "./T";

const tabs = [
  { id: "UPI", icon: QrCode, label: "UPI / QR" },
  { id: "CARD", icon: CreditCard, label: "Cards" },
  { id: "WALLET", icon: Wallet, label: "Wallets" },
  { id: "NET BANKING", icon: Landmark, label: "Net Banking" },
];

export default function MockGateway({ orderId, amount, eventNameTa, eventNameEn, qr, registrationId }: { orderId: string; amount: number; eventNameTa: string; eventNameEn: string; qr: string; registrationId: string }) {
  const router = useRouter();
  const [tab, setTab] = useState("UPI");
  const [busy, setBusy] = useState<"" | "ok" | "fail">("");
  const [opt, setOpt] = useState("");

  async function complete(outcome: "ok" | "fail") {
    setBusy(outcome);
    const r = await fetch("/api/payments/mock-complete", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ orderId, mode: tab, outcome }) });
    const d = await r.json();
    router.push(d.redirect || `/payment/callback?order_id=${orderId}`);
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-8">
      <div className="mb-3 flex items-center gap-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-800 ring-1 ring-amber-200">
        <FlaskConical size={16} className="shrink-0" /> <T ta="சோதனை முறை – கட்டண சிமுலேட்டர். ரேஸர்பே அல்லது கேஷ்ஃப்ரீ விசைகளைச் சேர்த்தால் உண்மையான கட்டணப் பக்கத்திற்கு மாறும்." en="TEST MODE – Payment simulator. Add Razorpay or Cashfree keys to switch to the real gateway." inline />
      </div>
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between bg-navy p-5 text-white">
          <div className="min-w-0"><p className="text-xs text-slate-300">Kangeyam Rekla Registration</p><p className="truncate font-bold"><T ta={<span className="font-tamil">{eventNameTa}</span>} en={eventNameEn} inline /></p><p className="text-[11px] text-slate-400">Order {orderId}</p></div>
          <p className="text-2xl font-extrabold">{fmtINR(amount)}</p>
        </div>
        <div className="grid grid-cols-4 border-b border-slate-100">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => { setTab(t.id); setOpt(""); }} className={`flex flex-col items-center gap-1 py-3 text-[11px] font-semibold ${tab === t.id ? "border-b-2 border-navy text-navy" : "text-slate-500"}`}>
              <t.icon size={18} />{t.label}
            </button>
          ))}
        </div>
        <div className="p-5">
          {tab === "UPI" && (
            <div className="text-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={qr} alt="UPI QR" className="mx-auto h-52 w-52 rounded-xl ring-1 ring-slate-200" />
              <p className="mt-3 text-sm text-slate-600"><T ta="GPay · PhonePe · Paytm · BHIM மூலம் ஸ்கேன் செய்யவும்" en="Scan with any UPI app – GPay, PhonePe, Paytm, BHIM" inline /></p>
              <input className="input mt-3" placeholder="UPI ID (e.g. name@okaxis)" />
            </div>
          )}
          {tab === "CARD" && (
            <div className="space-y-3">
              <input className="input" defaultValue="4111 1111 1111 1111" placeholder="Card number" />
              <div className="grid grid-cols-2 gap-3"><input className="input" defaultValue="12/30" placeholder="MM/YY" /><input className="input" defaultValue="123" placeholder="CVV" /></div>
              <input className="input" placeholder="Name on card" />
            </div>
          )}
          {tab === "WALLET" && (
            <div className="grid grid-cols-2 gap-2">
              {["Paytm", "PhonePe", "Amazon Pay", "Mobikwik"].map((w) => (
                <button key={w} onClick={() => setOpt(w)} className={`rounded-xl border-2 p-3 text-sm font-semibold ${opt === w ? "border-navy bg-slate-50" : "border-slate-200"}`}>{w}</button>
              ))}
            </div>
          )}
          {tab === "NET BANKING" && (
            <div className="grid grid-cols-2 gap-2">
              {["SBI", "Indian Overseas Bank", "Indian Bank", "Canara Bank", "HDFC Bank", "ICICI Bank"].map((w) => (
                <button key={w} onClick={() => setOpt(w)} className={`rounded-xl border-2 p-3 text-sm font-semibold ${opt === w ? "border-navy bg-slate-50" : "border-slate-200"}`}>{w}</button>
              ))}
            </div>
          )}
          <button onClick={() => complete("ok")} disabled={!!busy} className="btn-primary mt-5 w-full py-3.5 text-base">
            {busy === "ok" ? <Loader2 size={18} className="animate-spin" /> : <ShieldCheck size={18} />} <T ta={<span className="font-tamil">{fmtINR(amount)} செலுத்தவும்</span>} en={`Pay ${fmtINR(amount)}`} inline />
          </button>
          <div className="mt-2 flex justify-between">
            <button onClick={() => router.push(`/checkout/${registrationId}`)} className="btn-ghost text-xs">← <T ta="ரத்து" en="Cancel" inline /></button>
            <button onClick={() => complete("fail")} disabled={!!busy} className="btn-ghost text-xs text-rose-600">Simulate failure</button>
          </div>
        </div>
      </div>
    </div>
  );
}
