import { NextRequest, NextResponse } from "next/server";
import { createRegistration } from "@/lib/service";
import { getSession } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const session = await getSession();
    const reg = await createRegistration(
      {
        eventId: String(body.eventId),
        distanceId: String(body.distanceId),
        p1MemberId: String(body.p1MemberId || ""),
        p2MemberId: body.p2MemberId ? String(body.p2MemberId) : null,
        sameOwner: !!body.sameOwner,
        p1Phone: body.p1Phone || null,
        p2Phone: body.p2Phone || null,
        couponCode: body.couponCode || null,
      },
      session?.sub
    );
    return NextResponse.json({ id: reg.id, orderId: reg.order_id });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Registration failed" }, { status: 400 });
  }
}
