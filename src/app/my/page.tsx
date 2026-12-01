import Link from "next/link";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { registrationView } from "@/lib/service";
import { distanceLabelTa, fmtDateTa, fmtINR } from "@/lib/format";
import Bi from "@/components/Bi";
import type { Registration } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function My() {
  const s = await getSession();
  const regs = s ? (await db().list("registrations", { user_id: s.sub } as Partial<Registration>)).sort((a, b) => b.created_at.localeCompare(a.created_at)) : [];
  const views = await Promise.all(regs.map(registrationView));
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:py-12">
      <h1 className="text-2xl font-extrabold text-navy"><Bi ta="என் பதிவுகள்" en="My Registrations" /></h1>
      <p className="mt-1 text-sm text-slate-500">வணக்கம் {s?.name} · Registrations made while logged in appear here.</p>
      <div className="mt-6 space-y-3">
        {views.length === 0 && <div className="card p-10 text-center text-slate-500">பதிவுகள் இல்லை / No registrations yet. <Link href="/" className="font-semibold text-navy underline">Browse events</Link></div>}
        {views.map(({ reg, event, distance, p1 }) => (
          <div key={reg.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="min-w-0">
              <p className="font-tamil font-bold text-navy">{event.title_ta}</p>
              <p className="text-sm text-slate-500"><span className="font-tamil">{distanceLabelTa(distance)}</span> · {fmtDateTa(distance.race_date || event.date)} · Cart #{p1.id}</p>
              <p className="text-xs text-slate-400">{reg.receipt_no || reg.order_id} · {fmtINR(reg.amount)}</p>
            </div>
            <div className="flex items-center gap-2">
              {reg.status === "PAID" ? <span className="badge-green">PAID</span> : reg.status === "FAILED" ? <span className="badge-red">FAILED</span> : <span className="badge-amber">PENDING</span>}
              <Link href={reg.status === "PAID" ? `/payment/callback?order_id=${reg.order_id}` : `/checkout/${reg.id}`} className="btn-outline px-3 py-1.5">{reg.status === "PAID" ? "ரசீது / Receipt" : "செலுத்து / Pay"}</Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
