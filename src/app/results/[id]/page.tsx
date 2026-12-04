import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, MapPin, CalendarDays } from "lucide-react";
import { db } from "@/lib/db";
import { getEventFull } from "@/lib/service";
import { T, Dates } from "@/components/T";
import { getSession } from "@/lib/auth";
import ResultsTabs from "@/components/ResultsTabs";
import type { Result } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function EventResults({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const full = await getEventFull(id);
  if (!full) notFound();
  const { event, distances } = full;
  const session = await getSession();
  const canSee = event.results_published || session?.role === "admin";
  const results = canSee ? await db().list("results", { event_id: id } as Partial<Result>) : [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Link href="/results" className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-navy"><ArrowLeft size={16} /> <T ta="முடிவுகள்" en="All Results" inline /></Link>
      <div className="card flex flex-col gap-4 overflow-hidden sm:flex-row">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {event.poster && <img src={event.poster} alt="" className="h-40 w-full object-cover sm:h-auto sm:w-64" />}
        <div className="p-5 sm:pl-0">
          <h1 className="text-2xl font-extrabold text-navy"><T ta={<span className="font-tamil">{event.title_ta}</span>} en={event.title_en} inline /></h1>
          <p className="mt-2 flex flex-wrap gap-x-4 text-sm text-slate-600">
            <span className="flex items-center gap-1"><CalendarDays size={15} /><Dates d={event.date} /></span>
            <span className="flex items-center gap-1"><MapPin size={15} /><T ta={<span className="font-tamil">{event.location_ta || event.location}</span>} en={event.location} inline /></span>
          </p>
          <div className="mt-3">
            {event.results_published
              ? <span className="badge-green"><T ta="முடிவுகள் வெளியிடப்பட்டது" en="Results Published" inline /></span>
              : <span className="badge-amber"><T ta={session?.role === "admin" ? "நிர்வாக முன்னோட்டம் – பொதுவில் இல்லை" : "முடிவுகள் இல்லை"} en={session?.role === "admin" ? "ADMIN PREVIEW – not public" : "Pending"} inline /></span>}
          </div>
        </div>
      </div>
      {canSee ? <ResultsTabs distances={distances} results={results} /> : (
        <div className="card mt-6 p-10 text-center text-slate-500"><p className="text-lg font-bold text-navy"><T ta={<span className="font-tamil">முடிவுகள் இன்னும் வெளியிடப்படவில்லை</span>} en="Results have not been published yet" inline /></p></div>
      )}
    </div>
  );
}
