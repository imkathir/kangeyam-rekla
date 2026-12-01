import { db } from "@/lib/db";
import { fmtDateTime } from "@/lib/format";
import { waProvider } from "@/lib/whatsapp";
export const dynamic = "force-dynamic";
export default async function Page() {
  const notes = (await db().list("notifications")).sort((a, b) => b.created_at.localeCompare(a.created_at));
  const prov = waProvider();
  return (
    <div>
      <h1 className="text-2xl font-extrabold text-navy">WhatsApp <span className="text-slate-400">/ Message Log</span></h1>
      <p className="mt-1 text-sm text-slate-500">Provider: <b className="capitalize">{prov === "log" ? "Not configured – messages are rendered and logged only" : prov}</b></p>
      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        {notes.map((n) => (
          <div key={n.id} className="card p-4">
            <div className="flex items-center justify-between text-xs"><span className="font-mono font-bold text-navy">+{n.to}</span>
              <span className={n.status === "SENT" ? "badge-green" : n.status === "FAILED" ? "badge-red" : "badge-slate"}>{n.status}</span></div>
            <div className="mt-3 whitespace-pre-wrap rounded-xl rounded-tl-none bg-[#DCF8C6] p-3 font-tamil text-[13px] leading-relaxed text-slate-800 shadow-sm">{n.body.replace(/\*(.+?)\*/g, "$1")}</div>
            <p className="mt-2 text-[11px] text-slate-400">{fmtDateTime(n.created_at)} · {n.response?.slice(0, 140)}</p>
          </div>
        ))}
        {!notes.length && <p className="card p-10 text-center text-slate-400 lg:col-span-2">No messages yet – they appear here after a successful payment.</p>}
      </div>
    </div>
  );
}
