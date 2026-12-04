import { listEvents } from "@/lib/service";
import EventsDirectory from "@/components/EventsDirectory";
import { Trophy, ShieldCheck, Smartphone } from "lucide-react";
import { T } from "@/components/T";

export const dynamic = "force-dynamic";

export default async function Home() {
  const events = await listEvents();
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = events.filter((e) => e.date >= today);
  const past = events.filter((e) => e.date < today).reverse();
  return (
    <div>
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle at 80% 20%, #F59E0B 0, transparent 40%), radial-gradient(circle at 10% 90%, #10B981 0, transparent 35%)" }} />
        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:py-16">
          <p className="badge bg-white/10 text-amber-300 ring-1 ring-white/20"><Trophy size={13} className="mr-1" />2026 – 2027 SEASON</p>
          <h1 className="mt-4 text-3xl font-extrabold leading-tight sm:text-5xl">
            <T ta={<span className="font-tamil">காங்கேயம் ரேக்ளா பதிவு</span>} en="Kangeyam Rekla Registration" />
          </h1>
          <p className="mt-2 text-lg text-slate-300 sm:text-xl">
            <T ta={<span className="font-tamil">பதிவு &amp; முடிவுகள்</span>} en="Registration & Results" />
          </p>
          <div className="mt-6 flex flex-wrap gap-3 text-sm text-slate-200">
            <span className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2"><ShieldCheck size={16} className="text-emerald-400" /> <T ta={<span className="font-tamil">சரிபார்க்கப்பட்ட உறுப்பினர்கள்</span>} en="Verified members" inline /></span>
            <span className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2"><Smartphone size={16} className="text-emerald-400" /> UPI · Cards · Wallets · NetBanking</span>
            <span className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2"><Trophy size={16} className="text-amber-400" /> <T ta={<span className="font-tamil">நேரடி முடிவுகள்</span>} en="Live results" inline /></span>
          </div>
        </div>
      </section>
      <EventsDirectory upcoming={upcoming} past={past} />
    </div>
  );
}
