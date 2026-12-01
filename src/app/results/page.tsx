import Link from "next/link";
import { Trophy, Eye } from "lucide-react";
import { listEvents } from "@/lib/service";
import { fmtDateEn, fmtDateTa } from "@/lib/format";
import Bi from "@/components/Bi";

export const dynamic = "force-dynamic";

export default async function Results() {
  const events = (await listEvents()).reverse();
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
      <h1 className="flex items-center gap-3 text-2xl font-extrabold text-navy sm:text-3xl"><Trophy className="text-amber-500" /> <Bi ta="போட்டி முடிவுகள்" en="Race Results" /></h1>
      {/* Desktop table */}
      <div className="card mt-6 hidden overflow-hidden md:block">
        <table className="w-full">
          <thead className="bg-slate-50"><tr>
            <th className="th">தேதி / Date</th><th className="th">போட்டி / Event Name</th><th className="th">இடம் / Location</th><th className="th">நிலை / Status</th><th className="th text-right">&nbsp;</th>
          </tr></thead>
          <tbody className="divide-y divide-slate-100">
            {events.map((e) => (
              <tr key={e.id} className="hover:bg-slate-50/60">
                <td className="td whitespace-nowrap"><b>{fmtDateEn(e.date)}</b><div className="text-xs text-slate-400">{fmtDateTa(e.date)}</div></td>
                <td className="td"><p className="font-tamil font-semibold text-navy">{e.title_ta}</p><p className="text-xs text-slate-500">{e.title_en}</p></td>
                <td className="td">{e.location}</td>
                <td className="td">{e.results_published ? <span className="badge-green">முடிவுகள் வெளியிடப்பட்டது · Results Published</span> : <span className="badge-slate">முடிவுகள் இல்லை · Pending</span>}</td>
                <td className="td text-right">
                  {e.results_published ? <Link href={`/results/${e.id}`} className="btn-primary px-3 py-1.5"><Eye size={15} /> View</Link> : <button disabled className="btn-outline px-3 py-1.5">View</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* Mobile list */}
      <div className="mt-6 space-y-3 md:hidden">
        {events.map((e) => (
          <div key={e.id} className="card p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0"><p className="font-tamil font-bold text-navy">{e.title_ta}</p><p className="text-xs text-slate-500">{fmtDateEn(e.date)} · {e.location}</p></div>
              {e.results_published ? <Link href={`/results/${e.id}`} className="btn-primary shrink-0 px-3 py-1.5">View</Link> : <button disabled className="btn-outline shrink-0 px-3 py-1.5">View</button>}
            </div>
            <div className="mt-2">{e.results_published ? <span className="badge-green">முடிவுகள் வெளியிடப்பட்டது · Published</span> : <span className="badge-slate">முடிவுகள் இல்லை · Pending</span>}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
