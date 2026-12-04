import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CalendarDays, MapPin, Phone, Info, Building2 } from "lucide-react";
import { getEventFull, paidCount } from "@/lib/service";
import RegistrationForm from "@/components/RegistrationForm";
import { T, Dates } from "@/components/T";
import { splitBi } from "@/lib/format";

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
        <ArrowLeft size={16} /> <T ta="போட்டிகள்" en="All Events" inline />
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
              <h1 className="text-2xl font-extrabold text-navy">
                <T ta={<span className="font-tamil">{event.title_ta}</span>} en={event.title_en} />
              </h1>
              <dl className="mt-5 space-y-3 text-sm">
                <div className="flex gap-3"><CalendarDays className="mt-0.5 shrink-0 text-slate-400" size={18} />
                  <div><dt className="text-xs text-slate-500"><T ta="தேதி" en="Date" inline /></dt><dd className="font-semibold"><Dates d={event.date} /></dd></div></div>
                <div className="flex gap-3"><MapPin className="mt-0.5 shrink-0 text-slate-400" size={18} />
                  <div><dt className="text-xs text-slate-500"><T ta="இடம்" en="Location" inline /></dt><dd className="font-semibold"><T ta={<span className="font-tamil">{event.location_ta || event.location}</span>} en={event.location} inline /></dd></div></div>
                {event.organizer && <div className="flex gap-3"><Building2 className="mt-0.5 shrink-0 text-slate-400" size={18} />
                  <div><dt className="text-xs text-slate-500"><T ta="ஏற்பாட்டாளர்" en="Organizer" inline /></dt><dd className="font-semibold"><T ta={<span className="font-tamil">{event.organizer.split("/")[0]}</span>} en={(event.organizer.split("/")[1] || event.organizer).trim()} inline /></dd></div></div>}
                <div className="flex gap-3"><Phone className="mt-0.5 shrink-0 text-slate-400" size={18} />
                  <div><dt className="text-xs text-slate-500"><T ta="உதவி எண்" en="Helpline" inline /></dt><dd><a href={`tel:${event.helpline.replace(/\s/g, "")}`} className="font-semibold text-navy underline-offset-2 hover:underline">{event.helpline}</a></dd></div></div>
              </dl>
              {event.venue_notes && (
                <div className="mt-5 flex gap-3 rounded-xl bg-amber-50 p-3.5 text-sm text-amber-900 ring-1 ring-amber-200">
                  <Info size={18} className="mt-0.5 shrink-0" />
                  <p>
                    <T ta={<span className="font-semibold font-tamil">இட குறிப்புகள்: </span>} en={<span className="font-semibold">Venue notes: </span>} inline />
                    <T ta={<span className="font-tamil">{splitBi(event.venue_notes).ta}</span>} en={splitBi(event.venue_notes).en} inline />
                  </p>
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
              <p className="text-xl font-bold text-navy"><T ta={<span className="font-tamil">பதிவு மூடப்பட்டது</span>} en="Registration closed" inline /></p>
              <p className="mt-1 text-sm text-slate-500"><T ta="இந்தப் போட்டிக்கான பதிவு முடிந்துவிட்டது." en="Registration for this event is closed." inline /></p>
              <Link href="/" className="btn-outline mt-5"><T ta="மற்ற போட்டிகளைக் காண்க" en="Browse other events" inline /></Link>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
