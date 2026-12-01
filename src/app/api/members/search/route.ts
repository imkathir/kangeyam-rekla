import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { maskPhone } from "@/lib/format";

export const dynamic = "force-dynamic";

// Public autocomplete: search verified members by Member ID or name. Phone numbers are masked.
export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get("q") || "").trim().toLowerCase();
  if (!q) return NextResponse.json({ members: [] });
  const all = await db().list("members");
  const hits = all
    .filter((m) =>
      m.id.toLowerCase() === q ||
      m.id.toLowerCase().startsWith(q) ||
      m.name.toLowerCase().includes(q) ||
      (m.name_ta || "").includes(q) ||
      m.village.toLowerCase().includes(q)
    )
    .sort((a, b) => (a.id.toLowerCase() === q ? -1 : b.id.toLowerCase() === q ? 1 : Number(a.id) - Number(b.id)))
    .slice(0, 8)
    .map((m) => ({
      id: m.id, name: m.name, name_ta: m.name_ta, village: m.village, bull_name: m.bull_name,
      verified: m.verified, phone_masked: maskPhone(m.phone),
    }));
  return NextResponse.json({ members: hits });
}
