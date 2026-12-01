import Link from "next/link";
import { IndianRupee, ClipboardCheck, Users, CalendarRange, Database, CreditCard, MessageCircle } from "lucide-react";
import { db } from "@/lib/db";
import { activeGateway, paymentEnv } from "@/lib/payments";
import { waProvider } from "@/lib/whatsapp";
import { fmtDateTime, fmtINR } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminHome() {
  const [regs, members, events] = await Promise.all([db().list("registrations"), db().list("members"), db().list("events")]);
  const paid = regs.filter((r) => r.status === "PAID");
  const revenue = paid.reduce((s, r) => s + Number(r.amount), 0);
  const M = new Map(members.map((m) => [m.id, m]));
  const E = new Map(events.map((e) => [e.id, e]));
  const stats = [
    { icon: IndianRupee, label: "வசூல் / Revenue", value: fmtINR(revenue) },
    { icon: ClipboardCheck, label: "பதிவுகள் / Paid carts", value: `${paid.length} / ${regs.length}` },
    { icon: Users, label: "உறுப்பினர்கள் / Members", value: `${members.filter((m) => m.verified).length} verified` },
    { icon: CalendarRange, label: "போட்டிகள் / Events", value: events.length },
  ];
  const integ = [
    { icon: Database, label: "Database", value: db().driver === "supabase" ? "Supabase / PostgreSQL" : "Local JSON (demo)", ok: db().driver === "supabase" },
    { icon: CreditCard, label: "Payment gateway", value: `${activeGateway()} · ${paymentEnv()}`, ok: activeGateway() !== "mock" },
    { icon: MessageCircle, label: "WhatsApp", value: waProvider() === "log" ? "Log only (no credentials)" : waProvider(), ok: waProvider() !== "log" },
  ];
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-navy"><span className="font-tamil">நிர்வாகக் குழு</span> <span className="text-slate-400">/ Dashboard</span></h1>
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="card p-4"><s.icon size={20} className="text-slate-400" /><p className="mt-2 text-xl font-extrabold text-navy sm:text-2xl">{s.value}</p><p className="text-xs text-slate-500">{s.label}</p></div>
        ))}
      </div>
      <div className="card p-4">
        <p className="mb-3 text-sm font-bold text-navy">Integrations</p>
        <div className="grid gap-3 sm:grid-cols-3">
          {integ.map((i) => (
            <div key={i.label} className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
              <i.icon size={18} className="text-slate-500" />
              <div className="min-w-0 flex-1"><p className="text-xs text-slate-500">{i.label}</p><p className="truncate text-sm font-semibold capitalize">{i.value}</p></div>
              <span className={i.ok ? "badge-green" : "badge-amber"}>{i.ok ? "LIVE" : "DEMO"}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between p-4"><p className="text-sm font-bold text-navy">சமீபத்திய பதிவுகள் / Recent registrations</p><Link href="/admin/registrations" className="text-sm font-semibold text-navy">View all →</Link></div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead className="bg-slate-50"><tr><th className="th">Receipt / Order</th><th className="th">Event</th><th className="th">Participant 01</th><th className="th">Amount</th><th className="th">Status</th><th className="th">Time</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {regs.sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 8).map((r) => (
                <tr key={r.id}>
                  <td className="td font-mono text-xs">{r.receipt_no || r.order_id}</td>
                  <td className="td font-tamil">{E.get(r.event_id)?.title_ta}</td>
                  <td className="td">{M.get(r.p1_member_id)?.name} <span className="text-slate-400">#{r.p1_member_id}</span></td>
                  <td className="td font-semibold">{fmtINR(r.amount)}</td>
                  <td className="td">{r.status === "PAID" ? <span className="badge-green">PAID</span> : r.status === "FAILED" ? <span className="badge-red">FAILED</span> : <span className="badge-amber">PENDING</span>}</td>
                  <td className="td text-xs text-slate-500">{fmtDateTime(r.created_at)}</td>
                </tr>
              ))}
              {!regs.length && <tr><td colSpan={6} className="td py-8 text-center text-slate-400">No registrations yet</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
