import { db } from "@/lib/db";
import EventsAdmin from "@/components/admin/EventsAdmin";
export const dynamic = "force-dynamic";
export default async function Page() {
  const [events, distances, regs] = await Promise.all([db().list("events"), db().list("distances"), db().list("registrations")]);
  const stats = Object.fromEntries(events.map((e) => [e.id, {
    distances: distances.filter((d) => d.event_id === e.id).length,
    paid: regs.filter((r) => r.event_id === e.id && r.status === "PAID").length,
  }]));
  return <EventsAdmin events={events.sort((a, b) => b.date.localeCompare(a.date))} stats={stats} />;
}
