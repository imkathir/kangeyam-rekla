import Link from "next/link";
import { Beef, MapPin, ArrowRight, CalendarDays } from "lucide-react";
import type { RaceEvent } from "@/lib/types";
import { dateBadge, fmtDateEn } from "@/lib/format";
import { T } from "./T";

export default function EventCard({ e, past = false }: { e: RaceEvent; past?: boolean }) {
  const b = dateBadge(e.date);
  return (
    <div className="card group flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="relative aspect-[16/10] overflow-hidden bg-slate-200">
        {e.poster ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={e.poster} alt={e.title_en} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        ) : (
          <div className="flex h-full items-center justify-center bg-navy text-amber-400"><Beef size={40} /></div>
        )}
        <div className="absolute bottom-3 left-3 rounded-xl bg-white px-3 py-1.5 text-center shadow-md">
          <div className="text-xl font-extrabold leading-none text-navy">{b.day}</div>
          <div className="text-[10px] font-bold tracking-widest text-slate-500">
            <span className="ta-only font-tamil">{b.monthTa}</span>
            <span className="en-only">{b.month}</span>
          </div>
        </div>
        <div className="absolute bottom-3 right-3">
          {past ? (
            e.results_published ? <span className="badge-green"><T ta="முடிவுகள்" en="RESULTS" inline /></span> : <span className="badge-slate"><T ta="நிறைவு" en="COMPLETED" inline /></span>
          ) : e.registration_open ? (
            <span className="badge bg-emerald-500 text-white">● <T ta={<span className="font-tamil">பதிவு திறந்துள்ளது</span>} en="Registration open" inline /></span>
          ) : (
            <span className="badge-amber"><T ta="பதிவு மூடப்பட்டது" en="Registration closed" inline /></span>
          )}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-lg font-bold text-navy">
          <T ta={<span className="font-tamil">{e.title_ta}</span>} en={e.title_en} />
        </h3>
        <div className="mt-3 space-y-1.5 text-sm text-slate-600">
          <p className="flex items-center gap-2"><CalendarDays size={15} className="text-slate-400" /> <T ta={<span className="font-tamil">{`${b.day} ${b.monthTa} ${e.date.slice(0, 4)}`}</span>} en={fmtDateEn(e.date)} inline /></p>
          <p className="flex items-center gap-2"><MapPin size={15} className="shrink-0 text-slate-400" /> <T ta={<span className="font-tamil">{e.location_ta || e.location}</span>} en={e.location} inline /></p>
        </div>
        <Link href={past ? `/results/${e.id}` : `/event/${e.id}`}
          className="mt-4 inline-flex items-center gap-1.5 self-start text-sm font-semibold text-navy transition-all hover:gap-2.5">
          <T ta={<span className="font-tamil">{past ? "முடிவுகளைக் காண்க" : "விவரங்களைக் காண்க"}</span>} en={past ? "View Results" : "View Details"} inline /> <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  );
}
