import Link from "next/link";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { registrationView } from "@/lib/service";
import { fmtINR } from "@/lib/format";
import { T, Dates } from "@/components/T";
import type { Registration } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function My() {
  const s = await getSession();
  const regs = s ? (await db().list("registrations", { user_id: s.sub } as Partial<Registration>)).sort((a, b) => b.created_at.localeCompare(a.created_at)) : [];
  const views = await Promise.all(regs.map(registrationView));
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:py-12">
      <h1 className="text-2xl font-extrabold text-navy"><T ta={<span className="font-tamil">என் பதிவுகள்</span>} en="My Registrations" inline /></h1>
      <p className="mt-1 text-sm text-slate-500">
        <T ta={`வணக்கம் ${s?.name || ""} · உள்நுழைந்து செய்த பதிவுகள் இங்கே தெரியும்.`} en={`Hello ${s?.name || ""} · Registrations made while logged in appear here.`} inline />
      </p>
      <div className="mt-6 space-y-3">
        {views.length === 0 && (
          <div className="card p-10 text-center text-slate-500">
            <T ta="பதிவுகள் இல்லை." en="No registrations yet." inline />{" "}
            <Link href="/" className="font-semibold text-navy underline"><T ta="போட்டிகளைப் பார்க்க" en="Browse events" inline /></Link>
          </div>
        )}
        {views.map(({ reg, event, distance, p1 }) => (
          <div key={reg.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="min-w-0">
              <p className="font-bold text-navy"><T ta={<span className="font-tamil">{event.title_ta}</span>} en={event.title_en} inline /></p>
              <p className="text-sm text-slate-500">
                <T ta={<span className="font-tamil">{`${distance.category_ta} ${distance.distance_m} M`}</span>} en={`${distance.category_en} ${distance.distance_m} M`} inline /> · <Dates d={distance.race_date || event.date} /> · Cart #{p1.id}
              </p>
              <p className="text-xs text-slate-400">{reg.receipt_no || reg.order_id} · {fmtINR(reg.amount)}</p>
            </div>
            <div className="flex items-center gap-2">
              {reg.status === "PAID" ? <span className="badge-green">PAID</span> : reg.status === "FAILED" ? <span className="badge-red">FAILED</span> : <span className="badge-amber">PENDING</span>}
              <Link href={reg.status === "PAID" ? `/payment/callback?order_id=${reg.order_id}` : `/checkout/${reg.id}`} className="btn-outline px-3 py-1.5">
                <T ta={reg.status === "PAID" ? "ரசீது" : "செலுத்து"} en={reg.status === "PAID" ? "Receipt" : "Pay"} inline />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
