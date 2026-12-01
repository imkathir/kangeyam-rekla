import "server-only";
import { db, nowIso, uid } from "./db";
import type { Member, Registration } from "./types";
import { distanceLabelTa, fmtDateNumeric } from "./format";

/**
 * WhatsApp registration confirmation.
 * Providers (WHATSAPP_PROVIDER): "meta" (WhatsApp Business Cloud API – default when token present),
 * "aisensy", or "log" (no credentials → message is rendered & stored in notifications only).
 *
 * Meta template (create in WhatsApp Manager, language "ta", category UTILITY) must have
 * 7 body variables {{1}}..{{7}} in this order:
 *  1 event_date, 2 event_name, 3 category_and_distance, 4 receipt_number,
 *  5 cart_member_id, 6 participant_1_name_and_village, 7 participant_2_name_or_illai
 */

export interface WaParams {
  event_date: string;
  event_name: string;
  category_and_distance: string;
  receipt_number: string;
  cart_member_id: string;
  participant_1_name_and_village: string;
  participant_2_name_or_illai: string;
}

export function renderMessage(p: WaParams) {
  return `*ரேக்ளா போட்டி பதிவு உறுதி:*

${p.event_date} அன்று நடைபெறும் ${p.event_name} போட்டியில் ${p.category_and_distance} பிரிவில் உங்கள் பதிவு உறுதி செய்யப்பட்டுள்ளது.

▪ ரசீது எண்: ${p.receipt_number}
▪ வண்டி எண்: ${p.cart_member_id}
▪ பங்கேற்பாளர் பெயர்: ${p.participant_1_name_and_village}
▪ அலையன்ஸ் பெயர்: ${p.participant_2_name_or_illai}

இந்தச் செய்தியைக் காட்டி நிகழ்வு நாள் காலை பதிவு மையத்தில் உங்கள் டோக்கனைப் பெற்றுக்கொள்ளவும்.`;
}

const nameVillage = (m: Member) => `${m.name_ta || m.name}, ${m.village}`;
const toE164 = (p: string) => {
  const d = p.replace(/\D/g, "");
  return d.length === 10 ? `91${d}` : d;
};

export async function buildParams(reg: Registration): Promise<WaParams> {
  const [event, distance, p1, p2] = await Promise.all([
    db().get("events", reg.event_id),
    db().get("distances", reg.distance_id),
    db().get("members", reg.p1_member_id),
    reg.p2_member_id ? db().get("members", reg.p2_member_id) : Promise.resolve(null),
  ]);
  return {
    event_date: fmtDateNumeric(distance?.race_date || event!.date),
    event_name: event!.title_ta,
    category_and_distance: distanceLabelTa(distance!),
    receipt_number: reg.receipt_no || reg.order_id,
    cart_member_id: p1!.id,
    participant_1_name_and_village: nameVillage(p1!),
    participant_2_name_or_illai: !reg.same_owner && p2 ? nameVillage(p2) : "இல்லை",
  };
}

/** Recipients: P1 always; P2 only if different owner AND distinct number (deduplicated). */
export function recipients(reg: Registration): string[] {
  const list = [reg.p1_phone];
  if (!reg.same_owner && reg.p2_member_id && reg.p2_phone) list.push(reg.p2_phone);
  return Array.from(new Set(list.map(toE164).filter((x) => x.length >= 12)));
}

async function sendMeta(to: string, p: WaParams) {
  const token = process.env.WHATSAPP_TOKEN!;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID!;
  const version = process.env.WHATSAPP_API_VERSION || "v21.0";
  const res = await fetch(`https://graph.facebook.com/${version}/${phoneId}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to,
      type: "template",
      template: {
        name: process.env.WHATSAPP_TEMPLATE_NAME || "rekla_registration_confirm",
        language: { code: process.env.WHATSAPP_TEMPLATE_LANG || "ta" },
        components: [
          {
            type: "body",
            parameters: [
              p.event_date, p.event_name, p.category_and_distance, p.receipt_number,
              p.cart_member_id, p.participant_1_name_and_village, p.participant_2_name_or_illai,
            ].map((text) => ({ type: "text", text })),
          },
        ],
      },
    }),
  });
  const body = await res.text();
  return { ok: res.ok, body };
}

async function sendAiSensy(to: string, p: WaParams) {
  const res = await fetch("https://backend.aisensy.com/campaign/t1/api/v2", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      apiKey: process.env.AISENSY_API_KEY,
      campaignName: process.env.AISENSY_CAMPAIGN || "rekla_registration_confirm",
      destination: to,
      userName: p.participant_1_name_and_village,
      templateParams: Object.values(p),
    }),
  });
  return { ok: res.ok, body: await res.text() };
}

export function waProvider(): "meta" | "aisensy" | "log" {
  const p = process.env.WHATSAPP_PROVIDER;
  if (p === "aisensy" && process.env.AISENSY_API_KEY) return "aisensy";
  if ((p === "meta" || !p) && process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID) return "meta";
  return "log";
}

/** Returns summary status string e.g. "SENT:2" | "LOGGED:1" | "FAILED:1/2" */
export async function sendRegistrationWhatsApp(reg: Registration): Promise<string> {
  const params = await buildParams(reg);
  const body = renderMessage(params);
  const provider = waProvider();
  const tos = recipients(reg);
  let sent = 0;
  for (const to of tos) {
    let status: "SENT" | "FAILED" | "LOGGED" = "LOGGED";
    let response = "WhatsApp credentials not configured – message logged only";
    if (provider !== "log") {
      try {
        const r = provider === "meta" ? await sendMeta(to, params) : await sendAiSensy(to, params);
        status = r.ok ? "SENT" : "FAILED";
        response = r.body.slice(0, 1000);
      } catch (e: any) {
        status = "FAILED";
        response = String(e?.message || e);
      }
    }
    if (status !== "FAILED") sent++;
    await db().insert("notifications", {
      id: uid("wa_"), registration_id: reg.id, channel: "whatsapp", to, status, body, response, created_at: nowIso(),
    });
  }
  const tag = provider === "log" ? "LOGGED" : "SENT";
  return sent === tos.length ? `${tag}:${sent}` : `FAILED:${tos.length - sent}/${tos.length}`;
}
