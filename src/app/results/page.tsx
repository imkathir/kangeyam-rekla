import Link from "next/link";
import { Trophy, Eye } from "lucide-react";
import { listEvents } from "@/lib/service";
import { T, Dates } from "@/components/T";

export const dynamic = "force-dynamic";

export default async function Results() {
  const events = (await listEvents()).reverse();
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
      <h1 className="flex items-center gap-3 text-2xl font-extrabold text-navy sm:text-3xl"><Trophy className="text-amber-500" /> <T ta={<span className="font-tamil">போட்டி முடிவுகள்</span>} en="Race Results" inline /></h1>
      {/* Desktop table */}
      <div className="card mt-6 hidden overflow-hidden md:block">
        <table className="w-full">
          <thead className="bg-slate-50"><tr>
            <th className="th"><T ta="தேதி" en="Date" inline /></th>
            <th className="th"><T ta="போட்டி" en="Event Name" inline /></th>
            <th className="th"><T ta="இடம்" en="Location" inline /></th>
            <th className="th"><T ta="நிலை" en="Status" inline /></th>
            <th className="th text-right">&nbsp;</th>
          </tr></thead>
          <tbody className="divide-y divide-slate-100">
            {events.map((e) => (
              <tr key={e.id} className="hover:bg-slate-50/60">
                <td className="td whitespace-nowrap"><b><Dates d={e.date} /></b></td>
                <td className="td"><p className="font-semibold text-navy"><T ta={<span className="font-tamil">{e.title_ta}</span>} en={e.title_en} inline /></p></td>
                <td className="td"><T ta={<span className="font-tamil">{e.location_ta || e.location}</span>} en={e.location} inline /></td>
                <td className="td">
                  {e.results_published
                    ? <span className="badge-green"><T ta="முடிவுகள் வெளியிடப்பட்டது" en="Results Published" inline /></span>
                    : <span className="badge-slate"><T ta="முடிவுகள் இல்லை" en="Pending" inline /></span>}
                </td>
                <td className="td text-right">
                  {e.results_published
                    ? <Link href={`/results/${e.id}`} className="btn-primary px-3 py-1.5"><Eye size={15} /> <T ta="பார்க்க" en="View" inline /></Link>
                    : <button disabled className="btn-outline px-3 py-1.5"><T ta="பார்க்க" en="View" inline /></button>}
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
              <div className="min-w-0">
                <p className="font-bold text-navy"><T ta={<span className="font-tamil">{e.title_ta}</span>} en={e.title_en} inline /></p>
                <p className="text-xs text-slate-500"><Dates d={e.date} /> · <T ta={<span className="font-tamil">{e.location_ta || e.location}</span>} en={e.location} inline /></p>
              </div>
              {e.results_published
                ? <Link href={`/results/${e.id}`} className="btn-primary shrink-0 px-3 py-1.5"><T ta="பார்க்க" en="View" inline /></Link>
                : <button disabled className="btn-outline shrink-0 px-3 py-1.5"><T ta="பார்க்க" en="View" inline /></button>}
            </div>
            <div className="mt-2">
              {e.results_published
                ? <span className="badge-green"><T ta="முடிவுகள் வெளியிடப்பட்டது" en="Published" inline /></span>
                : <span className="badge-slate"><T ta="முடிவுகள் இல்லை" en="Pending" inline /></span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
