import { db } from "@/lib/db";
import CouponsAdmin from "@/components/admin/CouponsAdmin";
import { distanceLabelEn } from "@/lib/format";
export const dynamic = "force-dynamic";
export default async function Page() {
  const [coupons, events, distances] = await Promise.all([db().list("coupons"), db().list("events"), db().list("distances")]);
  return <CouponsAdmin coupons={coupons.sort((a, b) => b.created_at.localeCompare(a.created_at))} events={events.map((e) => ({ id: e.id, title: e.title_ta }))}
    distances={distances.map((d) => ({ id: d.id, event_id: d.event_id, label: distanceLabelEn(d) + (d.coupon_enabled ? "" : " (coupons off)") }))} />;
}
