import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getEventFull } from "@/lib/service";
import EventEditor from "@/components/admin/EventEditor";
import type { Registration, Result } from "@/lib/types";
export const dynamic = "force-dynamic";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const full = await getEventFull(id);
  if (!full) notFound();
  const [results, regs, members] = await Promise.all([
    db().list("results", { event_id: id } as Partial<Result>),
    db().list("registrations", { event_id: id } as Partial<Registration>),
    db().list("members"),
  ]);
  const M = new Map(members.map((m) => [m.id, m]));
  const paidCarts = regs.filter((r) => r.status === "PAID").map((r) => {
    const p1 = M.get(r.p1_member_id), p2 = r.p2_member_id ? M.get(r.p2_member_id) : null;
    return {
      registration_id: r.id, distance_id: r.distance_id, cart_no: r.p1_member_id,
      participant: `${p1?.name_ta || p1?.name} / ${p1?.name}${p2 ? ` & ${p2.name}` : ""}`, village: p1?.village || "",
      bull_details: [p1?.bull_name, r.same_owner ? null : p2?.bull_name].filter(Boolean).join(" & "),
    };
  });
  const counts = Object.fromEntries(full.distances.map((d) => [d.id, regs.filter((r) => r.distance_id === d.id && r.status === "PAID").length]));
  return <EventEditor event={full.event} distances={full.distances} results={results} paidCarts={paidCarts} counts={counts} />;
}
