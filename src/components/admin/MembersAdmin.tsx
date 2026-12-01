"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Search, BadgeCheck, Pencil, Trash2, Loader2, ShieldCheck, ShieldOff } from "lucide-react";
import type { Member } from "@/lib/types";
import Modal from "./Modal";
import { api } from "./api";

export default function MembersAdmin({ members }: { members: Member[] }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [edit, setEdit] = useState<Partial<Member> | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const list = useMemo(() => {
    const s = q.toLowerCase();
    return members.filter((m) => !s || [m.id, m.name, m.name_ta || "", m.village, m.phone, m.bull_name || ""].some((x) => x.toLowerCase().includes(s)));
  }, [q, members]);

  async function save(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErr("");
    try {
      if (isNew) await api("POST", "/api/admin/members", edit);
      else await api("PUT", `/api/admin/members/${encodeURIComponent(edit!.id!)}`, edit);
      setEdit(null); router.refresh();
    } catch (x: any) { setErr(x.message); } finally { setBusy(false); }
  }
  const toggle = async (m: Member) => { await api("PUT", `/api/admin/members/${encodeURIComponent(m.id)}`, { verified: !m.verified }); router.refresh(); };
  const del = async (m: Member) => { if (confirm(`Delete member #${m.id}?`)) { await api("DELETE", `/api/admin/members/${encodeURIComponent(m.id)}`); router.refresh(); } };
  const set = (k: keyof Member) => (e: React.ChangeEvent<HTMLInputElement>) => setEdit({ ...edit, [k]: e.target.value });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-navy"><span className="font-tamil">உறுப்பினர் / காளை பதிவேடு</span> <span className="text-slate-400">/ Member Registry</span></h1>
        <button onClick={() => { setIsNew(true); setEdit({ verified: true }); setErr(""); }} className="btn-primary"><Plus size={16} /> Add member</button>
      </div>
      <div className="card mt-4 flex items-center gap-2 px-3"><Search size={18} className="text-slate-400" /><input className="w-full bg-transparent py-3 text-sm outline-none" placeholder="Search ID, name, village, phone, bull…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      <div className="card mt-4 overflow-x-auto">
        <table className="w-full min-w-[760px]">
          <thead className="bg-slate-50"><tr><th className="th">ID</th><th className="th">Name</th><th className="th">Village</th><th className="th">Phone</th><th className="th">Bull</th><th className="th">Status</th><th className="th text-right">Actions</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {list.map((m) => (
              <tr key={m.id}>
                <td className="td font-mono font-bold text-navy">{m.id}</td>
                <td className="td"><p className="font-semibold">{m.name}</p>{m.name_ta && <p className="font-tamil text-xs text-slate-500">{m.name_ta}</p>}</td>
                <td className="td">{m.village}</td>
                <td className="td font-mono text-xs">{m.phone}</td>
                <td className="td">{m.bull_name}</td>
                <td className="td">{m.verified ? <span className="badge bg-emerald-600 text-white"><BadgeCheck size={12} /> VERIFIED</span> : <span className="badge-amber">PENDING</span>}</td>
                <td className="td text-right whitespace-nowrap">
                  <button onClick={() => toggle(m)} className="btn-ghost px-2" title={m.verified ? "Unverify" : "Verify"}>{m.verified ? <ShieldOff size={16} /> : <ShieldCheck size={16} className="text-emerald-600" />}</button>
                  <button onClick={() => { setIsNew(false); setEdit(m); setErr(""); }} className="btn-ghost px-2"><Pencil size={16} /></button>
                  <button onClick={() => del(m)} className="btn-ghost px-2 text-rose-600"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {edit && (
        <Modal title={isNew ? "புதிய உறுப்பினர் / New Member" : `Edit Member #${edit.id}`} onClose={() => setEdit(null)}>
          <form onSubmit={save} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label">Member ID</label><input className="input" disabled={!isNew} value={edit.id || ""} onChange={set("id")} placeholder="auto" /></div>
              <div><label className="label">Phone</label><input required className="input" inputMode="numeric" value={edit.phone || ""} onChange={set("phone")} /></div>
              <div><label className="label">Name (English)</label><input required className="input" value={edit.name || ""} onChange={set("name")} /></div>
              <div><label className="label">பெயர் (தமிழ்)</label><input className="input" value={edit.name_ta || ""} onChange={set("name_ta")} /></div>
              <div><label className="label">Village / City</label><input required className="input" value={edit.village || ""} onChange={set("village")} /></div>
              <div><label className="label">Bull name</label><input className="input" value={edit.bull_name || ""} onChange={set("bull_name")} /></div>
            </div>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-[#0F172A]" checked={!!edit.verified} onChange={(e) => setEdit({ ...edit, verified: e.target.checked })} /> VERIFIED (allowed to register)</label>
            {err && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{err}</p>}
            <button disabled={busy} className="btn-primary w-full">{busy && <Loader2 size={16} className="animate-spin" />} Save</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
