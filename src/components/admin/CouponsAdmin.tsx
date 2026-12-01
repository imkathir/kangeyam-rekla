"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, Trash2, Loader2, Copy, Power } from "lucide-react";
import type { Coupon } from "@/lib/types";
import { api } from "./api";

export default function CouponsAdmin({ coupons, events, distances }: { coupons: Coupon[]; events: { id: string; title: string }[]; distances: { id: string; event_id: string; label: string }[] }) {
  const router = useRouter();
  const [f, setF] = useState({ event_id: "", distance_id: "", prefix: "W300", count: 20, kind: "percent", value: 50, max_uses: 1, tier: "Top 20 Winners - 300M", code: "" });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });
  const D = new Map(distances.map((d) => [d.id, d.label]));
  const E = new Map(events.map((e) => [e.id, e.title]));

  async function generate() {
    setBusy(true);
    try {
      if (f.code.trim()) {
        await api("POST", "/api/admin/coupons", { ...f, code: f.code.trim(), event_id: f.event_id || null, distance_id: f.distance_id || null });
        setMsg(`Coupon ${f.code.toUpperCase()} created`);
      } else {
        const d = await api("POST", "/api/admin/coupons-generate", f);
        setMsg(`${d.rows.length} codes generated`);
      }
      router.refresh();
    } catch (e: any) { setMsg(e.message); } finally { setBusy(false); }
  }
  const presets = [
    { l: "Top 20 · 300M", v: { prefix: "W300", count: 20, tier: "Top 20 Winners - 300M", max_uses: 1, kind: "percent", value: 50 } },
    { l: "Top 25 · 200M", v: { prefix: "W200", count: 25, tier: "Top 25 Winners - 200M", max_uses: 1, kind: "percent", value: 50 } },
    { l: "Free entry ×10", v: { prefix: "FREE", count: 10, tier: "Sponsor / Free entry", max_uses: 1, kind: "percent", value: 100 } },
  ];

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold text-navy"><span className="font-tamil">தள்ளுபடி / தகுதிக் குறியீடுகள்</span> <span className="text-slate-400">/ Coupons</span></h1>
      <div className="card p-5">
        <p className="font-bold text-navy">Generate codes</p>
        <div className="mt-2 flex flex-wrap gap-2">{presets.map((p) => <button key={p.l} onClick={() => setF({ ...f, ...p.v } as any)} className="btn-outline px-3 py-1.5 text-xs">{p.l}</button>)}</div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <L l="Event"><select className="input" value={f.event_id} onChange={(e) => setF({ ...f, event_id: e.target.value, distance_id: "" })}><option value="">Any event</option>{events.map((e) => <option key={e.id} value={e.id}>{e.title}</option>)}</select></L>
          <L l="Distance category"><select className="input" value={f.distance_id} onChange={set("distance_id")}><option value="">Any distance</option>{distances.filter((d) => !f.event_id || d.event_id === f.event_id).map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}</select></L>
          <L l="Tier label"><input className="input" value={f.tier} onChange={set("tier")} /></L>
          <L l="Discount"><div className="flex gap-2"><select className="input w-24" value={f.kind} onChange={set("kind")}><option value="percent">%</option><option value="flat">₹</option></select><input type="number" className="input" value={f.value} onChange={set("value")} /></div></L>
          <L l="Prefix (bulk)"><input className="input uppercase" value={f.prefix} onChange={set("prefix")} /></L>
          <L l="How many codes"><input type="number" className="input" value={f.count} onChange={set("count")} /></L>
          <L l="Uses per code (1 = single-use)"><input type="number" className="input" value={f.max_uses} onChange={set("max_uses")} /></L>
          <L l="…or one exact code"><input className="input uppercase" placeholder="e.g. KANGEYAM2026" value={f.code} onChange={set("code")} /></L>
        </div>
        <div className="mt-4 flex items-center gap-3">
          <button onClick={generate} disabled={busy} className="btn-primary">{busy ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />} {f.code ? "Create code" : `Generate ${f.count} codes`}</button>
          {msg && <span className="text-sm font-medium text-emerald-700">{msg}</span>}
        </div>
        <p className="mt-3 text-xs text-slate-500">Tip: enable “Coupon field” (and optionally “Eligibility code required”) on the distance in the Distance Builder for the code box to appear on the registration form.</p>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[760px]">
          <thead className="bg-slate-50"><tr><th className="th">Code</th><th className="th">Tier</th><th className="th">Scope</th><th className="th">Discount</th><th className="th">Used</th><th className="th">Status</th><th className="th text-right"></th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {coupons.map((c) => (
              <tr key={c.id}>
                <td className="td"><button onClick={() => navigator.clipboard?.writeText(c.code)} className="inline-flex items-center gap-1.5 font-mono font-bold text-navy" title="Copy">{c.code}<Copy size={12} className="text-slate-400" /></button></td>
                <td className="td text-xs">{c.tier}</td>
                <td className="td text-xs"><span className="font-tamil">{c.event_id ? E.get(c.event_id) : "Any event"}</span><br /><span className="text-slate-500">{c.distance_id ? D.get(c.distance_id) : "Any distance"}</span></td>
                <td className="td font-semibold">{c.kind === "percent" ? `${c.value}%` : `₹${c.value}`}</td>
                <td className="td">{c.used_count}/{c.max_uses}</td>
                <td className="td">{!c.active ? <span className="badge-slate">DISABLED</span> : c.used_count >= c.max_uses ? <span className="badge-amber">USED</span> : <span className="badge-green">ACTIVE</span>}</td>
                <td className="td whitespace-nowrap text-right">
                  <button className="btn-ghost px-2" title="Toggle" onClick={async () => { await api("PUT", `/api/admin/coupons/${c.id}`, { active: !c.active }); router.refresh(); }}><Power size={15} /></button>
                  <button className="btn-ghost px-2 text-rose-600" onClick={async () => { if (confirm("Delete?")) { await api("DELETE", `/api/admin/coupons/${c.id}`); router.refresh(); } }}><Trash2 size={15} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
const L = ({ l, children }: { l: string; children: React.ReactNode }) => <label className="block"><span className="mb-1 block text-xs font-semibold text-slate-500">{l}</span>{children}</label>;
