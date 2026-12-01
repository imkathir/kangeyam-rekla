"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Download, RefreshCw, CheckCheck, MessageCircle, Search, ExternalLink } from "lucide-react";
import type { Registration } from "@/lib/types";
import { fmtDateTime, fmtINR } from "@/lib/format";
import { api } from "./api";

type Row = Registration & { p1_name: string; p1_village: string; p2_name: string };

export default function RegistrationsAdmin({ rows, events, distances }: { rows: Row[]; events: { id: string; title: string }[]; distances: { id: string; event_id: string; label: string }[] }) {
  const router = useRouter();
  const [ev, setEv] = useState("");
  const [di, setDi] = useState("");
  const [st, setSt] = useState("");
  const [q, setQ] = useState("");
  const [msg, setMsg] = useState("");
  const D = useMemo(() => new Map(distances.map((d) => [d.id, d.label])), [distances]);
  const list = rows.filter((r) => (!ev || r.event_id === ev) && (!di || r.distance_id === di) && (!st || r.status === st) &&
    (!q || [r.order_id, r.receipt_no || "", r.p1_name, r.p2_name, r.p1_member_id, r.p1_phone].some((x) => x.toLowerCase().includes(q.toLowerCase()))));
  const total = list.filter((r) => r.status === "PAID").reduce((s, r) => s + r.amount, 0);
  const exportUrl = `/api/admin/export?${new URLSearchParams({ ...(ev && { event_id: ev }), ...(di && { distance_id: di }), ...(st && { status: st }) })}`;

  async function act(id: string, action: string) {
    try { const d = await api("POST", "/api/admin/registrations-action", { id, action }); setMsg(d.message); router.refresh(); } catch (e: any) { setMsg(e.message); }
    setTimeout(() => setMsg(""), 3000);
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-navy"><span className="font-tamil">பதிவுகள்</span> <span className="text-slate-400">/ Registered Carts</span></h1>
        <a href={exportUrl} className="btn-primary"><Download size={16} /> Export CSV</a>
      </div>
      <div className="card mt-4 grid gap-3 p-3 sm:grid-cols-2 lg:grid-cols-4">
        <select className="input" value={ev} onChange={(e) => { setEv(e.target.value); setDi(""); }}><option value="">All events</option>{events.map((e) => <option key={e.id} value={e.id}>{e.title}</option>)}</select>
        <select className="input" value={di} onChange={(e) => setDi(e.target.value)}><option value="">All distances</option>{distances.filter((d) => !ev || d.event_id === ev).map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}</select>
        <select className="input" value={st} onChange={(e) => setSt(e.target.value)}><option value="">All statuses</option><option>PAID</option><option>PENDING</option><option>FAILED</option></select>
        <div className="relative"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input className="input pl-9" placeholder="Order, receipt, name…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      </div>
      <p className="mt-3 text-sm text-slate-500">{list.length} registrations · Paid total <b className="text-navy">{fmtINR(total)}</b></p>
      {msg && <p className="mt-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800 ring-1 ring-emerald-200">{msg}</p>}
      <div className="card mt-3 overflow-x-auto">
        <table className="w-full min-w-[980px]">
          <thead className="bg-slate-50"><tr><th className="th">Receipt / Order</th><th className="th">Category</th><th className="th">Cart #</th><th className="th">Participants</th><th className="th">Amount</th><th className="th">Payment</th><th className="th">WhatsApp</th><th className="th text-right">Actions</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {list.map((r) => (
              <tr key={r.id}>
                <td className="td"><p className="font-mono text-xs font-bold text-navy">{r.receipt_no || "—"}</p><p className="font-mono text-[11px] text-slate-400">{r.order_id}</p><p className="text-[11px] text-slate-400">{fmtDateTime(r.created_at)}</p></td>
                <td className="td text-xs">{D.get(r.distance_id)}</td>
                <td className="td font-mono font-bold">{r.p1_member_id}</td>
                <td className="td text-xs"><p className="font-semibold text-slate-800">{r.p1_name} <span className="font-normal text-slate-400">· {r.p1_village}</span></p><p className="text-slate-500">{r.same_owner ? "Same owner (both bulls)" : `+ ${r.p2_name} #${r.p2_member_id}`}</p></td>
                <td className="td"><b>{fmtINR(r.amount)}</b>{r.discount > 0 && <p className="text-[11px] text-emerald-700">−{fmtINR(r.discount)} {r.coupon_code}</p>}</td>
                <td className="td text-xs">{r.status === "PAID" ? <span className="badge-green">PAID</span> : r.status === "FAILED" ? <span className="badge-red">FAILED</span> : <span className="badge-amber">PENDING</span>}<p className="mt-1 text-slate-500">{r.gateway} {r.payment_mode}</p></td>
                <td className="td text-xs">{r.whatsapp_status ? <span className={r.whatsapp_status.startsWith("FAILED") ? "badge-red" : "badge-green"}>{r.whatsapp_status}</span> : "—"}</td>
                <td className="td whitespace-nowrap text-right">
                  {r.status !== "PAID" && <>
                    <button onClick={() => act(r.id, "verify")} className="btn-ghost px-2" title="Verify with gateway"><RefreshCw size={15} /></button>
                    <button onClick={() => confirm("Mark as PAID (offline/cash)?") && act(r.id, "mark_paid")} className="btn-ghost px-2 text-emerald-700" title="Mark paid"><CheckCheck size={15} /></button>
                  </>}
                  {r.status === "PAID" && <>
                    <button onClick={() => act(r.id, "resend_whatsapp")} className="btn-ghost px-2 text-emerald-700" title="Resend WhatsApp"><MessageCircle size={15} /></button>
                    <a href={`/payment/callback?order_id=${r.order_id}`} target="_blank" className="btn-ghost px-2" title="Receipt"><ExternalLink size={15} /></a>
                  </>}
                </td>
              </tr>
            ))}
            {!list.length && <tr><td colSpan={8} className="td py-10 text-center text-slate-400">No registrations</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
