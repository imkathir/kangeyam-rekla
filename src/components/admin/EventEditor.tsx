"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Plus, Trash2, Save, Loader2, ExternalLink, ListOrdered, Eye, EyeOff, Route, Info, Trophy, GripVertical } from "lucide-react";
import type { Distance, RaceEvent, Result } from "@/lib/types";
import { fmtINR } from "@/lib/format";
import EventForm from "./EventForm";
import { api } from "./api";

interface Cart { registration_id: string; distance_id: string; cart_no: string; participant: string; village: string; bull_details: string }

export default function EventEditor({ event, distances, results, paidCarts, counts }: {
  event: RaceEvent; distances: Distance[]; results: Result[]; paidCarts: Cart[]; counts: Record<string, number>;
}) {
  const router = useRouter();
  const sp = useSearchParams();
  const [tab, setTab] = useState<"details" | "distances" | "results">((sp.get("tab") as any) || "details");
  const [msg, setMsg] = useState("");
  const flash = (m: string) => { setMsg(m); setTimeout(() => setMsg(""), 2500); };

  return (
    <div>
      <Link href="/admin/events" className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-navy"><ArrowLeft size={16} /> Events</Link>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><h1 className="font-tamil text-2xl font-extrabold text-navy">{event.title_ta}</h1><p className="text-sm text-slate-500">{event.title_en}</p></div>
        <div className="flex gap-2">
          <Link href={`/event/${event.id}`} target="_blank" className="btn-outline"><ExternalLink size={15} /> Public page</Link>
        </div>
      </div>
      <div className="mt-5 flex gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1">
        {[
          { id: "details", icon: Info, l: "விவரம் / Details" },
          { id: "distances", icon: Route, l: "தூரங்கள் / Distance Builder" },
          { id: "results", icon: Trophy, l: "முடிவுகள் / Results Publisher" },
        ].map((t) => (
          <button key={t.id} onClick={() => setTab(t.id as any)} className={`flex shrink-0 items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold ${tab === t.id ? "bg-white text-navy shadow-sm" : "text-slate-500"}`}><t.icon size={16} />{t.l}</button>
        ))}
      </div>
      {msg && <p className="mt-3 rounded-xl bg-emerald-50 p-3 text-sm font-medium text-emerald-700 ring-1 ring-emerald-200">{msg}</p>}

      <div className="mt-5">
        {tab === "details" && (
          <div className="card p-5">
            <EventForm initial={event} submitLabel="சேமி / Save changes"
              onSubmit={async (d) => { await api("PUT", `/api/admin/events/${event.id}`, d); flash("Saved ✓"); router.refresh(); }} />
            <div className="mt-6 border-t border-slate-100 pt-4">
              <button className="btn-danger" onClick={async () => {
                if (!confirm("Delete this event and its distances?")) return;
                await api("DELETE", `/api/admin/events/${event.id}`); router.push("/admin/events"); router.refresh();
              }}><Trash2 size={16} /> Delete event</button>
            </div>
          </div>
        )}
        {tab === "distances" && <DistanceBuilder event={event} distances={distances} counts={counts} onSaved={(m) => { flash(m); router.refresh(); }} />}
        {tab === "results" && <ResultsPublisher event={event} distances={distances} results={results} paidCarts={paidCarts} onSaved={(m) => { flash(m); router.refresh(); }} />}
      </div>
    </div>
  );
}

/* ---------------- Distance Builder ---------------- */
const PRESETS = [100, 200, 300, 400, 500];

function DistanceBuilder({ event, distances, counts, onSaved }: { event: RaceEvent; distances: Distance[]; counts: Record<string, number>; onSaved: (m: string) => void }) {
  const [division, setDivision] = useState<"general" | "prize">("general");
  const [custom, setCustom] = useState("");
  const [busy, setBusy] = useState(false);

  async function add(m: number, isCustom = false) {
    if (!m || m <= 0) return;
    setBusy(true);
    await api("POST", "/api/admin/distances", {
      event_id: event.id, division, distance_m: m, label: isCustom ? "Custom Distance" : null,
      category_ta: division === "general" ? "பொது பிரிவு" : "பரிசு பிரிவு",
      category_en: division === "general" ? "General Division" : "Prize Division",
      race_date: event.date, fee: 1000, cap: null, coupon_enabled: division === "prize", coupon_required: false, sort: distances.length,
    });
    setBusy(false); setCustom("");
    onSaved(`${m} M added to ${division === "general" ? "General" : "Prize"} ✓`);
  }

  return (
    <div className="space-y-5">
      <div className="card p-5">
        <p className="font-bold text-navy">தூரம் சேர் <span className="font-normal text-slate-400">/ Add race distance</span></p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
            {(["general", "prize"] as const).map((d) => (
              <button key={d} onClick={() => setDivision(d)} className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${division === d ? "bg-white shadow-sm" : "text-slate-500"}`}>{d === "general" ? "பொது / General" : "பரிசு / Prize"}</button>
            ))}
          </div>
          {PRESETS.map((p) => (
            <button key={p} disabled={busy} onClick={() => add(p)} className="btn-outline px-3 py-1.5"><Plus size={14} />{p} M</button>
          ))}
          <div className="flex items-center gap-2">
            <input className="input w-28 py-1.5" type="number" min={1} placeholder="Custom m" value={custom} onChange={(e) => setCustom(e.target.value)} />
            <button disabled={busy || !custom} onClick={() => add(Number(custom), true)} className="btn-primary px-3 py-1.5"><Plus size={14} /> Custom</button>
          </div>
        </div>
      </div>
      {(["general", "prize"] as const).map((dv) => (
        <div key={dv}>
          <p className="mb-2 text-sm font-bold text-slate-700">{dv === "general" ? "பொது காளைகள் / General Bulls" : "பரிசு காளைகள் / Prize Bulls"}</p>
          <div className="space-y-3">
            {distances.filter((d) => d.division === dv).map((d) => <DistanceRow key={d.id} d={d} paid={counts[d.id] || 0} onSaved={onSaved} />)}
            {!distances.some((d) => d.division === dv) && <p className="card p-4 text-sm text-slate-400">No distances yet.</p>}
          </div>
        </div>
      ))}
    </div>
  );
}

function DistanceRow({ d, paid, onSaved }: { d: Distance; paid: number; onSaved: (m: string) => void }) {
  const [f, setF] = useState<Distance>(d);
  const [busy, setBusy] = useState(false);
  const dirty = JSON.stringify(f) !== JSON.stringify(d);
  const set = (k: keyof Distance, v: any) => setF({ ...f, [k]: v });
  async function save() { setBusy(true); try { await api("PUT", `/api/admin/distances/${d.id}`, f); onSaved(`${f.distance_m} M saved ✓`); } finally { setBusy(false); } }
  async function del() { if (!confirm(`Delete ${d.distance_m} M?`)) return; await api("DELETE", `/api/admin/distances/${d.id}`); onSaved("Deleted"); }

  return (
    <div className="card p-4">
      <div className="flex flex-wrap items-center gap-3">
        <GripVertical size={16} className="text-slate-300" />
        <div className="flex h-12 w-12 flex-col items-center justify-center rounded-full bg-navy text-white leading-none"><b>{f.distance_m}</b><span className="text-[9px]">M</span></div>
        <div className="flex-1 text-sm"><p className="font-tamil font-bold">{f.category_ta}</p><p className="text-xs text-slate-500">{f.category_en}{f.label ? ` · ${f.label}` : ""} · {fmtINR(f.fee)} · {paid}{f.cap ? `/${f.cap}` : ""} paid</p></div>
        <button onClick={del} className="btn-ghost px-2 text-rose-600"><Trash2 size={16} /></button>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Field l="Distance (m)"><input type="number" className="input py-2" value={f.distance_m} onChange={(e) => set("distance_m", Number(e.target.value))} /></Field>
        <Field l="Division"><select className="input py-2" value={f.division} onChange={(e) => set("division", e.target.value)}><option value="general">General / பொது</option><option value="prize">Prize / பரிசு</option></select></Field>
        <Field l="பிரிவு (Tamil)"><input className="input py-2" value={f.category_ta} onChange={(e) => set("category_ta", e.target.value)} /></Field>
        <Field l="Category (English)"><input className="input py-2" value={f.category_en} onChange={(e) => set("category_en", e.target.value)} /></Field>
        <Field l="Custom label"><input className="input py-2" value={f.label || ""} onChange={(e) => set("label", e.target.value)} placeholder="optional" /></Field>
        <Field l="Race date"><input type="date" className="input py-2" value={f.race_date || ""} onChange={(e) => set("race_date", e.target.value)} /></Field>
        <Field l="Entry fee ₹"><input type="number" className="input py-2" value={f.fee} onChange={(e) => set("fee", Number(e.target.value))} /></Field>
        <Field l="Registration cap"><input type="number" className="input py-2" value={f.cap ?? ""} placeholder="unlimited" onChange={(e) => set("cap", e.target.value === "" ? null : Number(e.target.value))} /></Field>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-5">
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-[#0F172A]" checked={f.coupon_enabled} onChange={(e) => setF({ ...f, coupon_enabled: e.target.checked, coupon_required: e.target.checked && f.coupon_required })} /> Coupon field enabled</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-[#0F172A]" disabled={!f.coupon_enabled} checked={f.coupon_required} onChange={(e) => set("coupon_required", e.target.checked)} /> Eligibility code required</label>
        <Field l="Sort" inline><input type="number" className="input w-20 py-1.5" value={f.sort} onChange={(e) => set("sort", Number(e.target.value))} /></Field>
        <button onClick={save} disabled={!dirty || busy} className="btn-primary ml-auto px-4 py-2">{busy ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />} Save</button>
      </div>
    </div>
  );
}
const Field = ({ l, children, inline }: { l: string; children: React.ReactNode; inline?: boolean }) => (
  <label className={inline ? "flex items-center gap-2 text-sm" : "block"}><span className={inline ? "text-slate-600" : "mb-1 block text-xs font-semibold text-slate-500"}>{l}</span>{children}</label>
);

/* ---------------- Results Publisher ---------------- */
type Row = { rank: number; cart_no: string; participant: string; village: string; bull_details: string; time: string; registration_id?: string | null };

function ResultsPublisher({ event, distances, results, paidCarts, onSaved }: { event: RaceEvent; distances: Distance[]; results: Result[]; paidCarts: Cart[]; onSaved: (m: string) => void }) {
  const [active, setActive] = useState(distances[0]?.id || "");
  const load = (id: string): Row[] => results.filter((r) => r.distance_id === id).sort((a, b) => a.rank - b.rank)
    .map((r) => ({ rank: r.rank, cart_no: r.cart_no || "", participant: r.participant, village: r.village || "", bull_details: r.bull_details || "", time: r.time, registration_id: r.registration_id }));
  const [rows, setRows] = useState<Row[]>(load(active));
  const [busy, setBusy] = useState(false);
  const [pub, setPub] = useState(event.results_published);
  const carts = paidCarts.filter((c) => c.distance_id === active && !rows.some((r) => r.registration_id === c.registration_id));

  const switchTo = (id: string) => { setActive(id); setRows(load(id)); };
  const upd = (i: number, k: keyof Row, v: string) => setRows(rows.map((r, j) => (j === i ? { ...r, [k]: k === "rank" ? Number(v) : v } : r)));
  const toSec = (t: string) => { const p = t.split(":").map(Number); return p.length === 2 ? p[0] * 60 + p[1] : Number(t) || 9e9; };
  const autoRank = () => setRows([...rows].sort((a, b) => toSec(a.time) - toSec(b.time)).map((r, i) => ({ ...r, rank: i + 1 })));

  async function save() {
    setBusy(true);
    try { await api("POST", "/api/admin/results-save", { event_id: event.id, distance_id: active, rows }); onSaved("Results saved ✓"); } finally { setBusy(false); }
  }
  async function togglePublish() {
    const v = !pub; setPub(v);
    await api("PUT", `/api/admin/events/${event.id}`, { results_published: v });
    onSaved(v ? "Results are now LIVE on the public Results page" : "Results hidden from public");
  }

  return (
    <div className="space-y-4">
      <div className={`card flex flex-wrap items-center justify-between gap-3 p-4 ${pub ? "ring-2 ring-emerald-400" : ""}`}>
        <div className="flex items-center gap-3">{pub ? <Eye className="text-emerald-600" /> : <EyeOff className="text-slate-400" />}
          <div><p className="font-bold text-navy">{pub ? "முடிவுகள் பொதுவில் உள்ளன / Results LIVE" : "முடிவுகள் மறைக்கப்பட்டுள்ளன / Results hidden"}</p><p className="text-xs text-slate-500">Toggle visibility on the public /results page instantly.</p></div>
        </div>
        <div className="flex gap-2">
          <Link href={`/results/${event.id}`} target="_blank" className="btn-outline px-3"><ExternalLink size={15} /> Preview</Link>
          <button onClick={togglePublish} className={pub ? "btn-outline" : "btn btn bg-emerald-600 text-white hover:bg-emerald-700"}>{pub ? "Unpublish" : "Publish live"}</button>
        </div>
      </div>
      <div className="no-scrollbar flex gap-2 overflow-x-auto">
        {distances.map((d) => (
          <button key={d.id} onClick={() => switchTo(d.id)} className={`shrink-0 rounded-xl px-3.5 py-2 text-sm font-bold ${active === d.id ? "bg-navy text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"}`}>
            {d.distance_m} M <span className="font-tamil text-xs font-medium opacity-80">{d.category_ta}</span>
          </button>
        ))}
      </div>
      {active && (
        <div className="card overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 p-3">
            <select className="input w-auto max-w-xs py-2 text-xs" value="" onChange={(e) => {
              const c = carts.find((x) => x.registration_id === e.target.value);
              if (c) setRows([...rows, { rank: rows.length + 1, cart_no: c.cart_no, participant: c.participant, village: c.village, bull_details: c.bull_details, time: "", registration_id: c.registration_id }]);
            }}>
              <option value="">+ Add from paid carts ({carts.length})</option>
              {carts.map((c) => <option key={c.registration_id} value={c.registration_id}>#{c.cart_no} · {c.participant}</option>)}
            </select>
            <button onClick={() => setRows([...rows, { rank: rows.length + 1, cart_no: "", participant: "", village: "", bull_details: "", time: "" }])} className="btn-outline px-3 py-2 text-xs"><Plus size={14} /> Blank row</button>
            <button onClick={autoRank} className="btn-outline px-3 py-2 text-xs"><ListOrdered size={14} /> Rank by time</button>
            <button onClick={save} disabled={busy} className="btn-primary ml-auto px-4 py-2">{busy ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />} Save results</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px]">
              <thead className="bg-slate-50"><tr><th className="th w-16">Rank</th><th className="th w-20">Cart</th><th className="th">Participant</th><th className="th">Village</th><th className="th">Bulls</th><th className="th w-28">Time</th><th className="th w-10"></th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((r, i) => (
                  <tr key={i}>
                    <td className="p-1.5"><input className="input px-2 py-1.5" type="number" value={r.rank} onChange={(e) => upd(i, "rank", e.target.value)} /></td>
                    <td className="p-1.5"><input className="input px-2 py-1.5" value={r.cart_no} onChange={(e) => upd(i, "cart_no", e.target.value)} /></td>
                    <td className="p-1.5"><input className="input px-2 py-1.5" value={r.participant} onChange={(e) => upd(i, "participant", e.target.value)} /></td>
                    <td className="p-1.5"><input className="input px-2 py-1.5" value={r.village} onChange={(e) => upd(i, "village", e.target.value)} /></td>
                    <td className="p-1.5"><input className="input px-2 py-1.5" value={r.bull_details} onChange={(e) => upd(i, "bull_details", e.target.value)} /></td>
                    <td className="p-1.5"><input className="input px-2 py-1.5 font-mono" placeholder="00:18.42" value={r.time} onChange={(e) => upd(i, "time", e.target.value)} /></td>
                    <td className="p-1.5"><button onClick={() => setRows(rows.filter((_, j) => j !== i))} className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50"><Trash2 size={15} /></button></td>
                  </tr>
                ))}
                {!rows.length && <tr><td colSpan={7} className="td py-8 text-center text-slate-400">No results yet – add rows from paid carts or blank rows.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
