import "server-only";
import { db, nowIso, uid } from "./db";
import type { Coupon, Distance, Member, RaceEvent, Registration } from "./types";
import { sendRegistrationWhatsApp } from "./whatsapp";

export async function getEventFull(id: string) {
  const event = await db().get("events", id);
  if (!event) return null;
  const distances = (await db().list("distances", { event_id: id } as Partial<Distance>)).sort(
    (a, b) => a.sort - b.sort || a.distance_m - b.distance_m
  );
  return { event, distances };
}

export async function listEvents() {
  return (await db().list("events")).sort((a, b) => a.date.localeCompare(b.date));
}

export async function paidCount(distanceId: string) {
  const regs = await db().list("registrations", { distance_id: distanceId } as Partial<Registration>);
  return regs.filter((r) => r.status === "PAID").length;
}

export interface CouponCheck {
  ok: boolean;
  discount: number;
  total: number;
  coupon?: Coupon;
  message_ta: string;
  message_en: string;
}

export async function checkCoupon(distance: Distance, code: string): Promise<CouponCheck> {
  const fee = Number(distance.fee);
  const fail = (ta: string, en: string): CouponCheck => ({ ok: false, discount: 0, total: fee, message_ta: ta, message_en: en });
  const c = code.trim().toUpperCase();
  if (!c) return fail("குறியீட்டை உள்ளிடவும்", "Enter a code");
  if (!distance.coupon_enabled) return fail("இந்தப் பிரிவுக்கு குறியீடு பொருந்தாது", "Codes are not enabled for this category");
  const all = await db().list("coupons");
  const coupon = all.find((x) => x.code.toUpperCase() === c);
  if (!coupon || !coupon.active) return fail("தவறான குறியீடு", "Invalid code");
  if (coupon.event_id && coupon.event_id !== distance.event_id) return fail("இந்தப் போட்டிக்கு செல்லாது", "Not valid for this event");
  if (coupon.distance_id && coupon.distance_id !== distance.id) return fail("இந்த தூரப் பிரிவுக்கு செல்லாது", "Not valid for this distance");
  if (coupon.used_count >= coupon.max_uses) return fail("குறியீடு ஏற்கனவே பயன்படுத்தப்பட்டது", "Code already used up");
  const discount = Math.min(fee, coupon.kind === "percent" ? Math.round((fee * coupon.value) / 100) : coupon.value);
  return {
    ok: true, discount, total: fee - discount, coupon,
    message_ta: `குறியீடு ஏற்கப்பட்டது − ₹${discount} தள்ளுபடி`,
    message_en: `Code applied${coupon.tier ? ` (${coupon.tier})` : ""}`,
  };
}

const normPhone = (p?: string | null) => (p || "").replace(/\D/g, "").slice(-10);

export interface RegistrationInput {
  eventId: string;
  distanceId: string;
  p1MemberId: string;
  p2MemberId?: string | null;
  sameOwner: boolean;
  p1Phone?: string | null; // only when edited by user
  p2Phone?: string | null;
  couponCode?: string | null;
}

export async function createRegistration(input: RegistrationInput, userId?: string | null) {
  const full = await getEventFull(input.eventId);
  if (!full) throw new Error("போட்டி கிடைக்கவில்லை / Event not found");
  const { event, distances } = full;
  if (!event.registration_open) throw new Error("பதிவு மூடப்பட்டது / Registration closed");
  const distance = distances.find((d) => d.id === input.distanceId);
  if (!distance) throw new Error("தூரப் பிரிவைத் தேர்ந்தெடுக்கவும் / Select a distance category");
  if (distance.cap && (await paidCount(distance.id)) >= distance.cap)
    throw new Error("இந்தப் பிரிவில் இடங்கள் நிரம்பின / This category is full");

  const p1 = await db().get("members", String(input.p1MemberId));
  if (!p1) throw new Error("போட்டியாளர் 01 ஐத் தேர்ந்தெடுக்கவும் / Select Participant 01");
  if (!p1.verified) throw new Error("போட்டியாளர் 01 சரிபார்க்கப்படவில்லை / Participant 01 not verified");
  let p2: Member | null = null;
  if (!input.sameOwner) {
    if (!input.p2MemberId) throw new Error("போட்டியாளர் 02 ஐத் தேர்ந்தெடுக்கவும் / Select Participant 02");
    p2 = await db().get("members", String(input.p2MemberId));
    if (!p2) throw new Error("போட்டியாளர் 02 கிடைக்கவில்லை / Participant 02 not found");
    if (!p2.verified) throw new Error("போட்டியாளர் 02 சரிபார்க்கப்படவில்லை / Participant 02 not verified");
  }

  const p1Phone = normPhone(input.p1Phone) || normPhone(p1.phone);
  const p2Phone = p2 ? normPhone(input.p2Phone) || normPhone(p2.phone) : null;
  if (p1Phone.length !== 10) throw new Error("சரியான கைபேசி எண் தேவை / Valid 10-digit mobile required");
  if (p2 && (p2Phone || "").length !== 10) throw new Error("போட்டியாளர் 02 கைபேசி எண் தவறு / Invalid Participant 02 mobile");

  let discount = 0;
  let couponCode: string | null = null;
  if (input.couponCode?.trim()) {
    const chk = await checkCoupon(distance, input.couponCode);
    if (!chk.ok) throw new Error(`${chk.message_ta} / ${chk.message_en}`);
    discount = chk.discount;
    couponCode = chk.coupon!.code;
  } else if (distance.coupon_required) {
    throw new Error("இந்தப் பிரிவுக்கு தகுதிக் குறியீடு அவசியம் / Eligibility code is required for this category");
  }

  const fee = Number(distance.fee);
  const reg: Registration = {
    id: uid("reg_"),
    order_id: `KR${Date.now().toString().slice(-9)}${Math.floor(Math.random() * 90 + 10)}`,
    receipt_no: null,
    event_id: event.id,
    distance_id: distance.id,
    division: distance.division,
    user_id: userId ?? null,
    p1_member_id: p1.id,
    p2_member_id: p2 ? p2.id : null,
    same_owner: !!input.sameOwner,
    p1_phone: p1Phone,
    p2_phone: p2Phone,
    coupon_code: couponCode,
    base_fee: fee,
    discount,
    amount: fee - discount,
    status: "PENDING",
    gateway: null,
    payment_mode: null,
    gateway_payment_id: null,
    gateway_session: null,
    paid_at: null,
    whatsapp_status: null,
    created_at: nowIso(),
  };
  return db().insert("registrations", reg);
}

export async function findByOrderId(orderId: string) {
  const r = await db().list("registrations", { order_id: orderId } as Partial<Registration>);
  return r[0] ?? null;
}

async function nextReceiptNo(event: RaceEvent) {
  const regs = await db().list("registrations", { event_id: event.id } as Partial<Registration>);
  const n = regs.filter((r) => r.receipt_no).length + 1;
  // Prefix from the English title initials ("Kangeyam Rekla Registration 2026" → "KRR"); falls back to "KR".
  const prefix =
    event.title_en
      .split(/\s+/)
      .map((w) => w.replace(/[^A-Za-z]/g, ""))
      .filter(Boolean)
      .map((w) => w[0])
      .join("")
      .slice(0, 3)
      .toUpperCase() || "KR";
  return `${prefix}${event.date.slice(2, 4)}-${String(n).padStart(4, "0")}`;
}

/** Idempotent: mark an order PAID, allocate receipt, consume coupon, fire WhatsApp. */
export async function markPaid(
  orderId: string,
  info: { gateway: string; mode?: string | null; paymentId?: string | null; amount?: number | null }
) {
  const reg = await findByOrderId(orderId);
  if (!reg) throw new Error("Order not found");
  if (reg.status === "PAID") return reg;
  if (info.amount != null && Math.round(Number(info.amount)) !== Math.round(reg.amount))
    throw new Error("Amount mismatch");
  const event = (await db().get("events", reg.event_id))!;
  const updated = await db().update("registrations", reg.id, {
    status: "PAID",
    receipt_no: await nextReceiptNo(event),
    gateway: info.gateway,
    payment_mode: (info.mode || "UPI").toUpperCase(),
    gateway_payment_id: info.paymentId ?? null,
    paid_at: nowIso(),
  });
  if (reg.coupon_code) {
    const c = (await db().list("coupons")).find((x) => x.code === reg.coupon_code);
    if (c) await db().update("coupons", c.id, { used_count: c.used_count + 1 });
  }
  try {
    const wa = await sendRegistrationWhatsApp(updated);
    await db().update("registrations", reg.id, { whatsapp_status: wa });
    updated.whatsapp_status = wa;
  } catch (e) {
    await db().update("registrations", reg.id, { whatsapp_status: "FAILED" });
  }
  return updated;
}

export async function markFailed(orderId: string) {
  const reg = await findByOrderId(orderId);
  if (reg && reg.status === "PENDING") await db().update("registrations", reg.id, { status: "FAILED" });
}

/** Registration + joined event, distance, members (for summaries/receipts). */
export async function registrationView(reg: Registration) {
  const [event, distance, p1, p2] = await Promise.all([
    db().get("events", reg.event_id),
    db().get("distances", reg.distance_id),
    db().get("members", reg.p1_member_id),
    reg.p2_member_id ? db().get("members", reg.p2_member_id) : Promise.resolve(null),
  ]);
  return { reg, event: event!, distance: distance!, p1: p1!, p2 };
}
export type RegistrationView = Awaited<ReturnType<typeof registrationView>>;
