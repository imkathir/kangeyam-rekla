import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, MapPin, CalendarDays } from "lucide-react";
import { db } from "@/lib/db";
import { getEventFull } from "@/lib/service";
import { fmtDateTa } from "@/lib/format";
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
      <Link href="/results" className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-navy"><ArrowLeft size={16} /> முடிவுகள் / All Results</Link>
      <div className="card flex flex-col gap-4 overflow-hidden sm:flex-row">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {event.poster && <img src={event.poster} alt="" className="h-40 w-full object-cover sm:h-auto sm:w-64" />}
        <div className="p-5 sm:pl-0">
          <h1 className="font-tamil text-2xl font-extrabold text-navy">{event.title_ta}</h1>
          <p className="text-slate-500">{event.title_en}</p>
          <p className="mt-2 flex flex-wrap gap-x-4 text-sm text-slate-600"><span className="flex items-center gap-1"><CalendarDays size={15} />{fmtDateTa(event.date)}</span><span className="flex items-center gap-1"><MapPin size={15} />{event.location}</span></p>
          <div className="mt-3">{event.results_published ? <span className="badge-green">முடிவுகள் வெளியிடப்பட்டது · Results Published</span> : <span className="badge-amber">{session?.role === "admin" ? "ADMIN PREVIEW – not public" : "முடிவுகள் இல்லை · Pending"}</span>}</div>
        </div>
      </div>
      {canSee ? <ResultsTabs distances={distances} results={results} /> : (
        <div className="card mt-6 p-10 text-center text-slate-500"><p className="font-tamil text-lg font-bold text-navy">முடிவுகள் இன்னும் வெளியிடப்படவில்லை</p>Results have not been published yet.</div>
      )}
    </div>
  );
}
