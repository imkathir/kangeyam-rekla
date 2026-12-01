"use client";
import { Beef } from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Pencil, MapPin, CalendarDays } from "lucide-react";
import type { RaceEvent } from "@/lib/types";
import { fmtDateTa } from "@/lib/format";
import Modal from "./Modal";
import EventForm from "./EventForm";
import { api } from "./api";

export default function EventsAdmin({ events, stats }: { events: RaceEvent[]; stats: Record<string, { distances: number; paid: number }> }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-navy"><span className="font-tamil">போட்டிகள்</span> <span className="text-slate-400">/ Events</span></h1>
        <button onClick={() => setOpen(true)} className="btn-primary"><Plus size={16} /> புதிய போட்டி / New Event</button>
      </div>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {events.map((e) => (
          <div key={e.id} className="card flex gap-4 overflow-hidden p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {e.poster ? <img src={e.poster} alt="" className="h-24 w-32 shrink-0 rounded-xl object-cover" /> : <div className="flex h-24 w-32 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-400"><Beef size={28} /></div>}
            <div className="min-w-0 flex-1">
              <p className="truncate font-tamil font-bold text-navy">{e.title_ta}</p>
              <p className="truncate text-xs text-slate-500">{e.title_en}</p>
              <p className="mt-1 flex items-center gap-1 text-xs text-slate-500"><CalendarDays size={12} />{fmtDateTa(e.date)} <MapPin size={12} className="ml-1" />{e.location}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {e.registration_open ? <span className="badge-green">REG OPEN</span> : <span className="badge-slate">REG CLOSED</span>}
                {e.results_published ? <span className="badge-green">RESULTS LIVE</span> : <span className="badge-slate">RESULTS HIDDEN</span>}
                <span className="badge-slate">{stats[e.id]?.distances} distances</span>
                <span className="badge-slate">{stats[e.id]?.paid} paid</span>
              </div>
            </div>
            <Link href={`/admin/events/${e.id}`} className="btn-outline self-start px-3"><Pencil size={14} /></Link>
          </div>
        ))}
      </div>
      {open && (
        <Modal title="புதிய போட்டி / Create Rekla Event" onClose={() => setOpen(false)} wide>
          <EventForm initial={{ registration_open: true, results_published: false }} submitLabel="உருவாக்கு / Create"
            onSubmit={async (d) => { const { row } = await api("POST", "/api/admin/events", d); router.push(`/admin/events/${row.id}?tab=distances`); }} />
        </Modal>
      )}
    </div>
  );
}
