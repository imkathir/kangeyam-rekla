import Link from "next/link";
import { Beef } from "lucide-react";
import { MapPin, ArrowRight, CalendarDays } from "lucide-react";
import type { RaceEvent } from "@/lib/types";
import { dateBadge, fmtDateTa } from "@/lib/format";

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
          <div className="text-[10px] font-bold tracking-widest text-slate-500">{b.month}</div>
        </div>
        <div className="absolute bottom-3 right-3">
          {past ? (
            e.results_published ? <span className="badge-green">RESULTS</span> : <span className="badge-slate">COMPLETED</span>
          ) : e.registration_open ? (
            <span className="badge bg-emerald-500 text-white">● பதிவு திறந்துள்ளது</span>
          ) : (
            <span className="badge-amber">பதிவு மூடப்பட்டது</span>
          )}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-tamil text-lg font-bold text-navy">{e.title_ta}</h3>
        <p className="text-sm font-medium text-slate-500">{e.title_en}</p>
        <div className="mt-3 space-y-1.5 text-sm text-slate-600">
          <p className="flex items-center gap-2"><CalendarDays size={15} className="text-slate-400" /> {fmtDateTa(e.date)}</p>
          <p className="flex items-center gap-2"><MapPin size={15} className="text-slate-400" /> {e.location_ta ? `${e.location_ta} · ` : ""}{e.location}</p>
        </div>
        <Link href={past ? `/results/${e.id}` : `/event/${e.id}`}
          className="mt-4 inline-flex items-center gap-1.5 self-start text-sm font-semibold text-navy hover:gap-2.5 transition-all">
          {past ? <>முடிவுகளைக் காண்க / View Results</> : <>விவரங்களைக் காண்க / View Details</>} <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  );
}
