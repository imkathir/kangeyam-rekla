import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CalendarDays, MapPin, Tag, ShieldCheck, Lock } from "lucide-react";
import { db } from "@/lib/db";
import { registrationView } from "@/lib/service";
import { activeGateway, paymentEnv } from "@/lib/payments";
import { distanceLabelEn, distanceLabelTa, divisionEn, divisionTa, fmtDateTa, fmtINR, maskPhone } from "@/lib/format";
import { toHit } from "@/lib/view";
import { MemberCard } from "@/components/MemberSearch";
import PayButton from "@/components/PayButton";

export const dynamic = "force-dynamic";

export default async function Checkout({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const reg = await db().get("registrations", id);
  if (!reg) notFound();
  if (reg.status === "PAID") redirect(`/payment/callback?order_id=${reg.order_id}`);
  const { event, distance, p1, p2 } = await registrationView(reg);
  const gw = activeGateway();

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:py-10">
      <Link href={`/event/${event.id}`} className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-navy"><ArrowLeft size={16} /> திருத்து / Edit registration</Link>
      <div className="card overflow-hidden">
        <div className="flex items-center gap-4 border-b border-slate-100 p-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {event.poster && <img src={event.poster} alt="" className="h-16 w-24 shrink-0 rounded-lg object-cover sm:h-20 sm:w-32" />}
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">கட்டணச் சுருக்கம் / Payment Summary</p>
            <h1 className="truncate font-tamil text-lg font-extrabold text-navy sm:text-xl">{event.title_ta}</h1>
            <p className="flex flex-wrap gap-x-3 text-sm text-slate-500"><span className="flex items-center gap-1"><CalendarDays size={14} />{fmtDateTa(distance.race_date || event.date)}</span><span className="flex items-center gap-1"><MapPin size={14} />{event.location}</span></p>
          </div>
        </div>

        <div className="grid gap-5 p-5 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold text-slate-500">பிரிவு / Division</p>
            <p className="font-semibold"><span className="font-tamil">{divisionTa(reg.division)}</span> <span className="text-slate-400">/ {divisionEn(reg.division)}</span></p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">தூரப் பிரிவு / Distance Category</p>
            <div className="flex items-center gap-2">
              <span className="flex h-10 w-10 flex-col items-center justify-center rounded-full bg-navy text-white leading-none"><b className="text-xs">{distance.distance_m}</b><span className="text-[8px]">M</span></span>
              <p className="font-semibold"><span className="font-tamil">{distanceLabelTa(distance)}</span><span className="block text-xs font-normal text-slate-500">{distanceLabelEn(distance)}{distance.label ? ` · ${distance.label}` : ""}</span></p>
            </div>
          </div>
        </div>

        <div className="space-y-3 border-t border-slate-100 p-5">
          <p className="text-xs font-semibold text-slate-500">போட்டியாளர்கள் / Participants</p>
          <div>
            <p className="mb-1 text-xs text-slate-500">போட்டியாளர் 01 · 📱 +91 {maskPhone(reg.p1_phone)}</p>
            <MemberCard m={toHit(p1)} compact />
          </div>
          {reg.same_owner ? (
            <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-600 ring-1 ring-slate-200">✓ இரண்டு காளைகளும் போட்டியாளர் 01 க்குச் சொந்தம் / Both bulls owned by Participant 01</p>
          ) : p2 && (
            <div>
              <p className="mb-1 text-xs text-slate-500">போட்டியாளர் 02 · 📱 +91 {maskPhone(reg.p2_phone)}</p>
              <MemberCard m={toHit(p2)} compact />
            </div>
          )}
        </div>

        <div className="border-t border-slate-100 bg-slate-50/60 p-5">
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-slate-600">நுழைவுக் கட்டணம் / Entry fee</span><span className="font-semibold">{fmtINR(reg.base_fee)}</span></div>
            {reg.discount > 0 && <div className="flex justify-between text-emerald-700"><span className="flex items-center gap-1"><Tag size={14} /> தள்ளுபடி / Coupon ({reg.coupon_code})</span><span className="font-semibold">− {fmtINR(reg.discount)}</span></div>}
            <div className="flex items-center justify-between border-t border-slate-200 pt-3"><span className="text-base font-bold text-navy">செலுத்த வேண்டியது / Total Payable</span><span className="text-2xl font-extrabold text-navy">{fmtINR(reg.amount)}</span></div>
          </div>
          <PayButton registrationId={reg.id} amount={reg.amount} />
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-slate-500">
            <span className="flex items-center gap-1"><Lock size={12} /> Secure payment</span>
            <span className="flex items-center gap-1"><ShieldCheck size={12} /> {gw === "mock" ? "Test simulator" : gw === "razorpay" ? "Razorpay" : "Cashfree"} · {paymentEnv().toUpperCase()} mode</span>
            <span>UPI · Cards · Wallets · Net Banking</span>
          </div>
          <p className="mt-2 text-center text-[11px] text-slate-400">Order Ref: {reg.order_id}</p>
        </div>
      </div>
    </div>
  );
}
