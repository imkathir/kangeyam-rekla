"use client";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { RaceEvent } from "@/lib/types";
import EventCard from "./EventCard";
import { T } from "./T";
import { useLang } from "./useLang";

export default function EventsDirectory({ upcoming, past }: { upcoming: RaceEvent[]; past: RaceEvent[] }) {
  const lang = useLang();
  const [q, setQ] = useState("");
  const f = (list: RaceEvent[]) => {
    const s = q.trim().toLowerCase();
    if (!s) return list;
    return list.filter((e) => [e.title_ta, e.title_en, e.location, e.location_ta || ""].some((x) => x.toLowerCase().includes(s)));
  };
  const up = useMemo(() => f(upcoming), [q, upcoming]); // eslint-disable-line
  const pa = useMemo(() => f(past), [q, past]); // eslint-disable-line

  return (
    <div className="mx-auto max-w-7xl px-4">
      <div className="card -mt-7 relative z-10 flex items-center gap-3 p-2 pl-4">
        <Search size={20} className="text-slate-400" />
        <input value={q} onChange={(e) => setQ(e.target.value)} className="w-full bg-transparent py-2.5 text-sm outline-none"
          placeholder={lang === "ta" ? "போட்டி பெயர் அல்லது இடம் தேடவும்" : "Search events by name or location"} />
        {q && <button className="btn-ghost" onClick={() => setQ("")}><T ta="அழி" en="Clear" inline /></button>}
      </div>

      <div className="mt-10 flex items-end justify-between">
        <h2 className="text-xl font-extrabold text-navy sm:text-2xl"><T ta="வரவிருக்கும் போட்டிகள்" en="Upcoming Events" /></h2>
        <span className="text-sm text-slate-500"><T ta={`${up.length} போட்டிகள்`} en={`${up.length} events`} inline /></span>
      </div>
      {up.length ? (
        <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{up.map((e) => <EventCard key={e.id} e={e} />)}</div>
      ) : (
        <div className="card mt-5 p-10 text-center text-slate-500"><T ta="போட்டிகள் இல்லை" en="No events found" inline /></div>
      )}

      {pa.length > 0 && (
        <>
          <h2 className="mt-14 text-xl font-extrabold text-navy sm:text-2xl"><T ta="முடிந்த போட்டிகள்" en="Past Events" /></h2>
          <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{pa.map((e) => <EventCard key={e.id} e={e} past />)}</div>
        </>
      )}
    </div>
  );
}
