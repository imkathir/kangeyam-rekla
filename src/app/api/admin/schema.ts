import type { TableName } from "@/lib/types";

type FieldType = "string" | "number" | "boolean" | "nstring" | "nnumber";
// Whitelisted, typed fields per admin-editable table
export const ADMIN_SCHEMA: Partial<Record<TableName, Record<string, FieldType>>> = {
  events: {
    title_ta: "string", title_en: "string", date: "string", location: "string", location_ta: "nstring",
    venue_notes: "nstring", poster: "nstring", helpline: "string", organizer: "nstring",
    registration_open: "boolean", results_published: "boolean",
  },
  distances: {
    event_id: "string", division: "string", distance_m: "number", label: "nstring", category_ta: "string",
    category_en: "string", race_date: "nstring", fee: "number", cap: "nnumber", coupon_enabled: "boolean",
    coupon_required: "boolean", sort: "number",
  },
  members: { id: "string", name: "string", name_ta: "nstring", village: "string", phone: "string", bull_name: "nstring", verified: "boolean" },
  coupons: {
    code: "string", event_id: "nstring", distance_id: "nstring", kind: "string", value: "number", tier: "nstring",
    max_uses: "number", used_count: "number", active: "boolean",
  },
  registrations: {},
  results: {},
  notifications: {},
};

export function clean(table: TableName, body: Record<string, unknown>) {
  const schema = ADMIN_SCHEMA[table] || {};
  const out: Record<string, unknown> = {};
  for (const [k, t] of Object.entries(schema)) {
    if (!(k in body)) continue;
    const v = body[k];
    if (t === "string") out[k] = String(v ?? "").trim();
    else if (t === "nstring") out[k] = v === null || v === undefined || String(v).trim() === "" ? null : String(v).trim();
    else if (t === "number") out[k] = Number(v) || 0;
    else if (t === "nnumber") out[k] = v === null || v === undefined || v === "" ? null : Number(v);
    else if (t === "boolean") out[k] = v === true || v === "true" || v === "on" || v === 1;
  }
  if (table === "coupons" && typeof out.code === "string") out.code = out.code.toUpperCase();
  if (table === "members" && typeof out.phone === "string") out.phone = out.phone.replace(/\D/g, "").slice(-10);
  return out;
}
