import { db } from "@/lib/db";
import MembersAdmin from "@/components/admin/MembersAdmin";
export const dynamic = "force-dynamic";
export default async function Page() {
  const members = (await db().list("members")).sort((a, b) => Number(a.id) - Number(b.id) || a.id.localeCompare(b.id));
  return <MembersAdmin members={members} />;
}
