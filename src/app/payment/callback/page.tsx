import Link from "next/link";
import { CheckCircle2, XCircle, Clock, MessageCircle } from "lucide-react";
import { db } from "@/lib/db";
import { findByOrderId, markPaid, registrationView } from "@/lib/service";
import { fetchCashfreePayment, mapMode } from "@/lib/payments";
import { distanceLabelEn, distanceLabelTa, fmtDateTime, fmtINR, maskPhone } from "@/lib/format";
import { T } from "@/components/T";
import { splitBi } from "@/lib/format";
import ReceiptDownload from "@/components/ReceiptDownload";
import type { Notification } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function Callback({ searchParams }: { searchParams: Promise<{ order_id?: string; failed?: string }> }) {
  const { order_id } = await searchParams;
  let reg = order_id ? await findByOrderId(order_id) : null;
  if (!reg) return <Shell><XCircle size={56} className="mx-auto text-rose-500" /><h1 className="mt-3 text-xl font-bold"><T ta={<span className="font-tamil">ஆர்டர் கிடைக்கவில்லை</span>} en="Order not found" inline /></h1></Shell>;

  // Cashfree redirect: confirm status server-side (webhook may arrive later)
  if (reg.status === "PENDING" && reg.gateway === "cashfree") {
    try {
      const p = await fetchCashfreePayment(reg.order_id);
      if (p?.payment_status === "SUCCESS") reg = await markPaid(reg.order_id, { gateway: "cashfree", mode: mapMode(p.payment_group), paymentId: String(p.cf_payment_id), amount: p.payment_amount });
    } catch { /* fall through to pending */ }
  }

  const v = await registrationView(reg);
  const org = splitBi(v.event.organizer || "காங்கேயம் ரேக்ளா சங்கம் / Kangeyam Rekla Sangam");
  if (reg.status !== "PAID") {
    const failed = reg.status === "FAILED";
    return (
      <Shell>
        {failed ? <XCircle size={60} className="mx-auto text-rose-500" /> : <Clock size={60} className="mx-auto text-amber-500" />}
        <h1 className="mt-3 text-2xl font-extrabold text-navy"><T ta={<span className="font-tamil">{failed ? "கட்டணம் தோல்வியடைந்தது" : "கட்டணம் நிலுவையில் உள்ளது"}</span>} en={failed ? "Payment Failed" : "Payment Pending"} inline /></h1>
        <p className="text-slate-500"><T ta={failed ? "மீண்டும் முயற்சிக்கவும்." : "கேட்வே உறுதிப்படுத்தியதும் தானாக புதுப்பிக்கப்படும்."} en={failed ? "Please try again." : "We'll confirm as soon as the gateway notifies us."} inline /></p>
        <p className="mt-2 text-sm text-slate-500">Order Ref: <b>{reg.order_id}</b></p>
        <Link href={`/checkout/${reg.id}`} className="btn-primary mt-6"><T ta="மீண்டும் முயற்சி" en="Try Again" inline /></Link>
      </Shell>
    );
  }

  const notes = (await db().list("notifications", { registration_id: reg.id } as Partial<Notification>));
  const rows: [React.ReactNode, React.ReactNode][] = [
    [<T key="ko" ta="ஆர்டர் எண்" en="Order Reference ID" inline />, <span key="o" className="font-mono">{reg.order_id}</span>],
    [<T key="kr" ta="ரசீது எண்" en="Receipt No" inline />, <span key="r" className="font-mono">{reg.receipt_no}</span>],
    [<T key="ka" ta="செலுத்திய தொகை" en="Amount Paid" inline />, <b key="a">{fmtINR(reg.amount)}</b>],
    [<T key="ks" ta="நிலை" en="Status" inline />, <span key="s" className="badge bg-emerald-600 text-white">PAID</span>],
    [<T key="km" ta="கட்டண முறை" en="Payment Mode" inline />, reg.payment_mode],
    [<T key="kc" ta="பிரிவு" en="Category" inline />, <span key="c"><T ta={<span className="font-tamil">{distanceLabelTa(v.distance)}</span>} en={distanceLabelEn(v.distance)} inline /></span>],
    [<T key="kt" ta="நேரம்" en="Paid At" inline />, fmtDateTime(reg.paid_at)],
  ];

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:py-12">
      <div className="card p-6 text-center sm:p-8">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100"><CheckCircle2 size={48} className="text-emerald-600" /></div>
        <h1 className="mt-4 text-2xl font-extrabold text-navy sm:text-3xl"><T ta={<span className="font-tamil">வெற்றிகரமாக செலுத்தப்பட்டது!</span>} en="Payment Successful!" inline /></h1>
        <p className="text-slate-500"><T ta="உங்கள் பதிவு உறுதி செய்யப்பட்டது." en="Your registration is confirmed." inline /></p>
        <dl className="mt-6 divide-y divide-slate-100 rounded-xl border border-slate-200 text-left text-sm">
          {rows.map(([k, val], i) => (
            <div key={i} className="flex items-center justify-between gap-4 px-4 py-3"><dt className="text-slate-500">{k}</dt><dd className="text-right font-semibold text-slate-800">{val}</dd></div>
          ))}
        </dl>
        {notes.length > 0 && (
          <div className="mt-4 flex items-start gap-2 rounded-xl bg-emerald-50 p-3 text-left text-xs text-emerald-800 ring-1 ring-emerald-200">
            <MessageCircle size={16} className="mt-0.5 shrink-0" />
            <span>
              <T
                ta={`WhatsApp உறுதிச் செய்தி ${notes.map((n) => `+${n.to.slice(0, 2)} ${maskPhone(n.to)}`).join(", ")} எண்ணுக்கு ${notes.every((n) => n.status === "SENT") ? "அனுப்பப்பட்டது" : "தயார் செய்யப்பட்டது"}.`}
                en={`WhatsApp confirmation ${notes.every((n) => n.status === "SENT") ? "sent" : "queued"} to ${notes.map((n) => `+${n.to.slice(0, 2)} ${maskPhone(n.to)}`).join(", ")}.`}
                inline
              />
            </span>
          </div>
        )}
      </div>
      <ReceiptDownload
        data={{
          orgTa: org.ta, orgEn: org.en,
          eventTa: v.event.title_ta, eventEn: v.event.title_en, locationTa: v.event.location_ta || "", eventDate: v.distance.race_date || v.event.date, location: v.event.location,
          receiptNo: reg.receipt_no || "", orderId: reg.order_id,
          p1: { id: v.p1.id, name: v.p1.name, nameTa: v.p1.name_ta || "", village: v.p1.village },
          p2: !reg.same_owner && v.p2 ? { id: v.p2.id, name: v.p2.name, nameTa: v.p2.name_ta || "", village: v.p2.village } : null,
          sameOwner: reg.same_owner,
          categoryTa: distanceLabelTa(v.distance), categoryEn: distanceLabelEn(v.distance) + (v.distance.label ? ` · ${v.distance.label}` : ""),
          amount: reg.amount, discount: reg.discount, coupon: reg.coupon_code || "", mode: reg.payment_mode || "", paidAt: reg.paid_at || "", helpline: v.event.helpline,
        }}
      />
      <div className="mt-6 text-center"><Link href="/" className="btn-outline">← <T ta="போட்டிகள்" en="Back to Events" inline /></Link></div>
    </div>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto max-w-lg px-4 py-16"><div className="card p-8 text-center">{children}</div></div>;
}
