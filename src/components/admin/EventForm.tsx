"use client";
import { Beef } from "lucide-react";
import { useState } from "react";
import { Loader2, Upload, Save } from "lucide-react";
import type { RaceEvent } from "@/lib/types";
import { fileToDataUrl } from "./api";

export type EventDraft = Partial<RaceEvent>;

export default function EventForm({ initial, onSubmit, submitLabel }: { initial: EventDraft; onSubmit: (d: EventDraft) => Promise<void>; submitLabel: string }) {
  const [f, setF] = useState<EventDraft>(initial);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const set = (k: keyof RaceEvent) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErr("");
    try { await onSubmit(f); } catch (x: any) { setErr(x.message); } finally { setBusy(false); }
  }
  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label">தலைப்பு (தமிழ்) <small>/ Title Tamil</small></label><input required className="input" value={f.title_ta || ""} onChange={set("title_ta")} placeholder="காங்கேயம் ரேக்ளா பதிவு" /></div>
        <div><label className="label">Title (English)</label><input required className="input" value={f.title_en || ""} onChange={set("title_en")} placeholder="Kangeyam Rekla Registration" /></div>
        <div><label className="label">தேதி <small>/ Date</small></label><input required type="date" className="input" value={f.date || ""} onChange={set("date")} /></div>
        <div><label className="label">உதவி எண் <small>/ Helpline</small></label><input required className="input" value={f.helpline || ""} onChange={set("helpline")} placeholder="+91 98765 43210" /></div>
        <div><label className="label">Location (English)</label><input required className="input" value={f.location || ""} onChange={set("location")} placeholder="Perundurai, Erode" /></div>
        <div><label className="label">இடம் <small>/ Location Tamil</small></label><input className="input" value={f.location_ta || ""} onChange={set("location_ta")} /></div>
      </div>
      <div><label className="label">ஏற்பாட்டாளர் <small>/ Organizer</small></label><input className="input" value={f.organizer || ""} onChange={set("organizer")} /></div>
      <div><label className="label">இட குறிப்புகள் <small>/ Venue notes</small></label><textarea rows={3} className="input" value={f.venue_notes || ""} onChange={set("venue_notes")} /></div>
      <div>
        <label className="label">சுவரொட்டி <small>/ Poster</small></label>
        <div className="flex items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {f.poster ? <img src={f.poster} alt="" className="h-20 w-32 rounded-lg object-cover ring-1 ring-slate-200" /> : <div className="flex h-20 w-32 items-center justify-center rounded-lg bg-slate-100 text-slate-400"><Beef size={24} /></div>}
          <label className="btn-outline cursor-pointer"><Upload size={16} /> Upload
            <input type="file" accept="image/*" className="hidden" onChange={async (e) => { const file = e.target.files?.[0]; if (file) setF({ ...f, poster: await fileToDataUrl(file) }); }} />
          </label>
          {f.poster && <button type="button" className="btn-ghost text-rose-600" onClick={() => setF({ ...f, poster: null })}>Remove</button>}
        </div>
        <input className="input mt-2 text-xs" placeholder="…or paste an image URL" value={f.poster?.startsWith("data:") ? "" : f.poster || ""} onChange={set("poster")} />
      </div>
      <div className="flex flex-wrap gap-5">
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-[#0F172A]" checked={!!f.registration_open} onChange={(e) => setF({ ...f, registration_open: e.target.checked })} /> பதிவு திறந்துள்ளது / Registration open</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-[#0F172A]" checked={!!f.results_published} onChange={(e) => setF({ ...f, results_published: e.target.checked })} /> முடிவுகள் வெளியீடு / Results published</label>
      </div>
      {err && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{err}</p>}
      <button disabled={busy} className="btn-primary">{busy ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} {submitLabel}</button>
    </form>
  );
}
