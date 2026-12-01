import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CalendarDays, MapPin, Phone, Info, Building2 } from "lucide-react";
import { getEventFull, paidCount } from "@/lib/service";
import { fmtDateEn, fmtDateTa } from "@/lib/format";
import RegistrationForm from "@/components/RegistrationForm";

export const dynamic = "force-dynamic";

export default async function EventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const full = await getEventFull(id);
  if (!full) notFound();
  const { event, distances } = full;
  const counts = Object.fromEntries(await Promise.all(distances.map(async (d) => [d.id, await paidCount(d.id)] as const)));

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:py-10">
      <Link href="/" className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-navy">
        <ArrowLeft size={16} /> போட்டிகள் / All Events
      </Link>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        {/* Left: Event info */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card overflow-hidden">
            {event.poster && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={event.poster} alt={event.title_en} className="aspect-[16/10] w-full object-cover" />
            )}
            <div className="p-5">
              <h1 className="font-tamil text-2xl font-extrabold text-navy">{event.title_ta}</h1>
              <p className="font-medium text-slate-500">{event.title_en}</p>
              <dl className="mt-5 space-y-3 text-sm">
                <div className="flex gap-3"><CalendarDays className="mt-0.5 shrink-0 text-slate-400" size={18} />
                  <div><dt className="text-xs text-slate-500">தேதி / Date</dt><dd className="font-semibold">{fmtDateTa(event.date)} · {fmtDateEn(event.date)}</dd></div></div>
                <div className="flex gap-3"><MapPin className="mt-0.5 shrink-0 text-slate-400" size={18} />
                  <div><dt className="text-xs text-slate-500">இடம் / Location</dt><dd className="font-semibold">{event.location_ta ? `${event.location_ta} · ` : ""}{event.location}</dd></div></div>
                {event.organizer && <div className="flex gap-3"><Building2 className="mt-0.5 shrink-0 text-slate-400" size={18} />
                  <div><dt className="text-xs text-slate-500">ஏற்பாட்டாளர் / Organizer</dt><dd className="font-semibold">{event.organizer}</dd></div></div>}
                <div className="flex gap-3"><Phone className="mt-0.5 shrink-0 text-slate-400" size={18} />
                  <div><dt className="text-xs text-slate-500">உதவி எண் / Helpline</dt><dd><a href={`tel:${event.helpline.replace(/\s/g, "")}`} className="font-semibold text-navy underline-offset-2 hover:underline">{event.helpline}</a></dd></div></div>
              </dl>
              {event.venue_notes && (
                <div className="mt-5 flex gap-3 rounded-xl bg-amber-50 p-3.5 text-sm text-amber-900 ring-1 ring-amber-200">
                  <Info size={18} className="mt-0.5 shrink-0" />
                  <p><span className="font-semibold">இட குறிப்புகள் / Venue notes: </span>{event.venue_notes}</p>
                </div>
              )}
            </div>
          </div>
        </aside>

        {/* Right: Registration */}
        <section>
          {event.registration_open ? (
            <RegistrationForm event={event} distances={distances} counts={counts} />
          ) : (
            <div className="card p-10 text-center">
              <p className="font-tamil text-xl font-bold text-navy">பதிவு மூடப்பட்டது</p>
              <p className="text-slate-500">Registration is closed for this event.</p>
              {event.results_published && <Link href={`/results/${event.id}`} className="btn-primary mt-5">முடிவுகள் / View Results</Link>}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
