"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Ticket, CheckCircle2, XCircle, Users, CalendarDays, ShieldAlert, ArrowRight } from "lucide-react";
import type { Distance, RaceEvent } from "@/lib/types";
import { fmtDateTa, fmtINR } from "@/lib/format";
import MemberSearch, { MemberHit } from "./MemberSearch";

type CouponState = { status: "idle" | "checking" | "ok" | "bad"; discount: number; msg?: string; tier?: string };

export default function RegistrationForm({ event, distances, counts }: { event: RaceEvent; distances: Distance[]; counts: Record<string, number> }) {
  const router = useRouter();
  const hasGeneral = distances.some((d) => d.division === "general");
  const [division, setDivision] = useState<"general" | "prize">(hasGeneral ? "general" : "prize");
  const list = useMemo(() => distances.filter((d) => d.division === division), [distances, division]);
  const [distanceId, setDistanceId] = useState<string>("");
  const distance = list.find((d) => d.id === distanceId) || null;

  const [code, setCode] = useState("");
  const [coupon, setCoupon] = useState<CouponState>({ status: "idle", discount: 0 });
  const [p1, setP1] = useState<MemberHit | null>(null);
  const [p1Phone, setP1Phone] = useState<string | null>(null);
  const [same, setSame] = useState(false);
  const [p2, setP2] = useState<MemberHit | null>(null);
  const [p2Phone, setP2Phone] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const isFull = (d: Distance) => !!d.cap && (counts[d.id] || 0) >= d.cap;

  // default distance per division (prefer 200 M)
  useEffect(() => {
    const avail = list.filter((d) => !isFull(d));
    const def = avail.find((d) => d.distance_m === 200) || avail[0];
    setDistanceId(def?.id || "");
  }, [division]); // eslint-disable-line

  // reset coupon on distance change
  useEffect(() => { setCode(""); setCoupon({ status: "idle", discount: 0 }); }, [distanceId]);

  // real-time coupon validation (debounced)
  useEffect(() => {
    if (!distance?.coupon_enabled || code.trim().length < 3) { setCoupon({ status: "idle", discount: 0 }); return; }
    setCoupon((c) => ({ ...c, status: "checking" }));
    const t = setTimeout(async () => {
      const r = await fetch("/api/coupons/validate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ distanceId: distance.id, code }) });
      const d = await r.json();
      setCoupon(d.ok ? { status: "ok", discount: d.discount, msg: `${d.message_ta} · ${d.message_en}`, tier: d.tier } : { status: "bad", discount: 0, msg: `${d.message_ta} · ${d.message_en}` });
    }, 450);
    return () => clearTimeout(t);
  }, [code, distance]);

  const fee = distance ? Number(distance.fee) : 0;
  const total = Math.max(0, fee - (coupon.status === "ok" ? coupon.discount : 0));

  const problems: string[] = [];
  if (!distance) problems.push("தூரப் பிரிவு / Distance");
  if (!p1) problems.push("போட்டியாளர் 01 / Participant 01");
  if (!same && !p2) problems.push("போட்டியாளர் 02 / Participant 02");
  if (p1Phone !== null && p1Phone.length !== 10) problems.push("கைபேசி 01 / Mobile 01");
  if (!same && p2Phone !== null && p2Phone.length !== 10) problems.push("கைபேசி 02 / Mobile 02");
  if (distance?.coupon_required && coupon.status !== "ok") problems.push("தகுதிக் குறியீடு / Eligibility code");
  if (distance?.coupon_enabled && code.trim() && coupon.status === "bad") problems.push("குறியீடு / Coupon");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (problems.length) { setError(`பூர்த்தி செய்யவும் / Please complete: ${problems.join(", ")}`); return; }
    setSubmitting(true); setError("");
    try {
      const r = await fetch("/api/registrations", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId: event.id, distanceId, p1MemberId: p1!.id, p2MemberId: same ? null : p2?.id, sameOwner: same,
          p1Phone, p2Phone: same ? null : p2Phone, couponCode: coupon.status === "ok" ? code : null,
        }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      router.push(`/checkout/${d.id}`);
    } catch (err: any) {
      setError(err.message); setSubmitting(false);
    }
  }

  return (
    <form onSubmit={submit} className="card overflow-hidden">
      <div className="border-b border-slate-100 p-5">
        <h2 className="flex flex-wrap items-center gap-x-2 text-lg font-extrabold text-navy"><Ticket size={20} /> <span className="font-tamil">வண்டி பதிவு</span> <span className="font-medium text-slate-400">/ Cart Registration</span></h2>
      </div>

      {/* 1. Division tabs */}
      <div className="p-5 pb-0">
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
          {(["general", "prize"] as const).map((dv) => {
            const n = distances.filter((d) => d.division === dv).length;
            return (
              <button type="button" key={dv} disabled={!n} onClick={() => setDivision(dv)}
                className={`rounded-lg px-3 py-2.5 text-sm font-bold transition disabled:opacity-40 ${division === dv ? "bg-white text-navy shadow-sm" : "text-slate-500 hover:text-slate-700"}`}>
                <span className="font-tamil">{dv === "general" ? "பொது காளைகள்" : "பரிசு காளைகள்"}</span>
                <span className="block text-[11px] font-medium opacity-70">{dv === "general" ? "General Bulls" : "Prize Bulls"}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Distance & category */}
      <div className="p-5">
        <p className="label">தூரம் &amp; பிரிவு <small>/ Distance &amp; Category</small></p>
        <div className="grid gap-3 sm:grid-cols-2">
          {list.map((d) => {
            const full = isFull(d);
            const sel = d.id === distanceId;
            return (
              <label key={d.id} className={`relative flex cursor-pointer items-center gap-3 rounded-xl border-2 p-3 transition ${full ? "cursor-not-allowed opacity-50" : ""} ${sel ? "border-navy bg-slate-50" : "border-slate-200 hover:border-slate-300"}`}>
                <input type="radio" name="distance" className="sr-only" disabled={full} checked={sel} onChange={() => setDistanceId(d.id)} />
                <div className={`flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-full text-center leading-none ${sel ? "bg-navy text-white" : "bg-slate-100 text-navy"}`}>
                  <span className="text-base font-extrabold">{d.distance_m}</span><span className="text-[10px] font-bold">M</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-tamil text-sm font-bold text-slate-900">{d.category_ta}</p>
                  <p className="truncate text-xs text-slate-500">{d.category_en}{d.label ? ` · ${d.label}` : ""}</p>
                  <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-500"><CalendarDays size={11} /> {fmtDateTa(d.race_date || event.date)}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    <span className="text-sm font-extrabold text-navy">{fmtINR(d.fee)}</span>
                    {d.coupon_required ? <span className="badge-amber">CODE REQUIRED</span> : d.coupon_enabled ? <span className="badge-slate">COUPON</span> : null}
                    {full && <span className="badge-red">FULL</span>}
                  </div>
                </div>
                {d.cap ? <span className="absolute right-2 top-2 text-[10px] text-slate-400">{counts[d.id] || 0}/{d.cap}</span> : null}
                {sel && <CheckCircle2 size={18} className="absolute bottom-2 right-2 text-navy" />}
              </label>
            );
          })}
          {!list.length && <p className="text-sm text-slate-500">இந்தப் பிரிவில் தூரம் இல்லை / No distances configured.</p>}
        </div>
      </div>

      {/* 3. Coupon */}
      {distance?.coupon_enabled && (
        <div className="px-5 pb-5">
          <label className="label">
            {distance.coupon_required ? "தகுதிக் குறியீடு" : "தள்ளுபடி குறியீடு"} <small>/ {distance.coupon_required ? "Eligibility Code (required)" : "Coupon Code (optional)"}</small>
          </label>
          {distance.coupon_required && (
            <p className="mb-2 flex items-start gap-1.5 text-xs text-amber-700"><ShieldAlert size={14} className="mt-0.5 shrink-0" /> கடந்த போட்டியின் முன்னணி வெற்றியாளர்களுக்கு மட்டும் / Only for qualified past top winners.</p>
          )}
          <div className="relative">
            <input className={`input pr-10 font-mono uppercase tracking-wider ${coupon.status === "ok" ? "border-emerald-500" : coupon.status === "bad" ? "border-rose-400" : ""}`}
              value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="e.g. TOP20-300M" />
            <span className="absolute right-3 top-1/2 -translate-y-1/2">
              {coupon.status === "checking" && <Loader2 size={16} className="animate-spin text-slate-400" />}
              {coupon.status === "ok" && <CheckCircle2 size={18} className="text-emerald-600" />}
              {coupon.status === "bad" && <XCircle size={18} className="text-rose-500" />}
            </span>
          </div>
          {coupon.msg && <p className={`mt-1.5 text-xs font-medium ${coupon.status === "ok" ? "text-emerald-700" : "text-rose-600"}`}>{coupon.msg}</p>}
        </div>
      )}

      {/* 4. Participants */}
      <div className="space-y-5 border-t border-slate-100 bg-slate-50/50 p-5">
        <p className="flex flex-wrap items-center gap-x-2 text-sm font-bold text-navy"><Users size={18} /> ரேக்ளா வண்டி இணை <span className="font-medium text-slate-400">/ Rekla Cart Pairing (2 Bulls)</span></p>
        <MemberSearch label={<>போட்டியாளர் 01 <small>/ Participant 01</small></>} value={p1} onChange={setP1} phone={p1Phone} onPhoneChange={setP1Phone} excludeId={same ? null : p2?.id} />

        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-white p-3.5">
          <input type="checkbox" className="mt-0.5 h-5 w-5 accent-[#0F172A]" checked={same} onChange={(e) => setSame(e.target.checked)} />
          <span className="text-sm">
            <span className="font-tamil font-semibold">இரண்டாவது காளையும் 01 க்குச் சொந்தமானது</span>
            <span className="block text-xs text-slate-500">Both bulls belong to the same owner (Participant 01)</span>
          </span>
        </label>

        {!same && (
          <MemberSearch label={<>போட்டியாளர் 02 <small>/ Participant 02</small></>} value={p2} onChange={setP2} phone={p2Phone} onPhoneChange={setP2Phone} excludeId={p1?.id} />
        )}
      </div>

      {/* Total + submit */}
      <div className="border-t border-slate-100 p-5">
        <div className="mb-4 space-y-1.5 rounded-xl bg-slate-50 p-4 text-sm">
          <div className="flex justify-between"><span className="text-slate-600">நுழைவுக் கட்டணம் / Entry fee</span><span className="font-semibold">{fmtINR(fee)}</span></div>
          {coupon.status === "ok" && <div className="flex justify-between text-emerald-700"><span>தள்ளுபடி / Discount ({code})</span><span className="font-semibold">− {fmtINR(coupon.discount)}</span></div>}
          <div className="flex justify-between border-t border-slate-200 pt-2 text-base"><span className="font-bold text-navy">மொத்தம் / Total</span><span className="font-extrabold text-navy">{fmtINR(total)}</span></div>
        </div>
        {error && <p className="mb-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-700 ring-1 ring-rose-200">{error}</p>}
        <button type="submit" disabled={submitting} className="btn-primary w-full py-3.5 text-base">
          {submitting ? <Loader2 className="animate-spin" size={18} /> : null}
          <span className="flex flex-col items-center sm:flex-row sm:gap-2"><span className="font-tamil">பதிவு செய்து கட்டணம் செலுத்தவும்</span> <span className="text-sm font-normal opacity-70">(Register &amp; Pay)</span></span>
          {!submitting && <ArrowRight size={18} />}
        </button>
      </div>
    </form>
  );
}
