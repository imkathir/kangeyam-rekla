import { db } from "@/lib/db";
import RegistrationsAdmin from "@/components/admin/RegistrationsAdmin";
import { distanceLabelEn } from "@/lib/format";
export const dynamic = "force-dynamic";
export default async function Page() {
  const [regs, events, distances, members] = await Promise.all([db().list("registrations"), db().list("events"), db().list("distances"), db().list("members")]);
  const M = new Map(members.map((m) => [m.id, m]));
  const rows = regs.sort((a, b) => b.created_at.localeCompare(a.created_at)).map((r) => ({
    ...r, p1_name: M.get(r.p1_member_id)?.name || "", p1_village: M.get(r.p1_member_id)?.village || "", p2_name: r.p2_member_id ? M.get(r.p2_member_id)?.name || "" : "",
  }));
  return <RegistrationsAdmin rows={rows} events={events.map((e) => ({ id: e.id, title: e.title_ta }))} distances={distances.map((d) => ({ id: d.id, event_id: d.event_id, label: distanceLabelEn(d) }))} />;
}
