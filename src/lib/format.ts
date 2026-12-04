// Client-safe helpers (no server imports)
import type { Distance } from "./types";

const TA_MONTHS = ["ஜனவரி", "பிப்ரவரி", "மார்ச்", "ஏப்ரல்", "மே", "ஜூன்", "ஜூலை", "ஆகஸ்ட்", "செப்டம்பர்", "அக்டோபர்", "நவம்பர்", "டிசம்பர்"];
const EN_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function parseDate(d: string) {
  const [y, m, day] = d.slice(0, 10).split("-").map(Number);
  return { y, m: m - 1, day };
}
export const fmtDateTa = (d?: string | null) => {
  if (!d) return "-";
  const { y, m, day } = parseDate(d);
  return `${day} ${TA_MONTHS[m]} ${y}`;
};
export const fmtDateEn = (d?: string | null) => {
  if (!d) return "-";
  const { y, m, day } = parseDate(d);
  return `${String(day).padStart(2, "0")} ${EN_MONTHS[m]} ${y}`;
};
export const fmtDateNumeric = (d?: string | null) => {
  if (!d) return "-";
  const { y, m, day } = parseDate(d);
  return `${String(day).padStart(2, "0")}-${String(m + 1).padStart(2, "0")}-${y}`;
};
export const dateBadge = (d: string) => {
  const { m, day } = parseDate(d);
  return { day: String(day).padStart(2, "0"), month: EN_MONTHS[m].toUpperCase(), monthTa: TA_MONTHS[m] };
};
export const fmtINR = (n: number) =>
  "₹" + Number(n || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const fmtDateTime = (iso?: string | null) => {
  if (!iso) return "-";
  return new Date(iso).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata", day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: true,
  });
};

export const divisionTa = (d: string) => (d === "prize" ? "பரிசு காளைகள்" : "பொது காளைகள்");
export const divisionEn = (d: string) => (d === "prize" ? "Prize Bulls" : "General Bulls");

/** e.g. "பொது பிரிவு 200 M" */
export const distanceLabelTa = (x: Pick<Distance, "category_ta" | "distance_m">) => `${x.category_ta} ${x.distance_m} M`;
export const distanceLabelEn = (x: Pick<Distance, "category_en" | "distance_m">) => `${x.category_en} ${x.distance_m} M`;

export const maskPhone = (p?: string | null) => {
  if (!p) return "";
  const d = p.replace(/\D/g, "").slice(-10);
  return d.length < 10 ? d : `${d.slice(0, 2)}XXXXXX${d.slice(-2)}`;
};
export const isToday = (d: string) => d.slice(0, 10) === new Date().toISOString().slice(0, 10);
export const isPast = (d: string) => d.slice(0, 10) < new Date().toISOString().slice(0, 10);

/** Split a stored bilingual string like "கொங்கு ரேக்ளா / Kongu Rekla" into its two halves. */
export function splitBi(v?: string | null): { ta: string; en: string } {
  const str = (v || "").trim();
  const i = str.indexOf("/");
  if (i === -1) return { ta: str, en: str };
  return { ta: str.slice(0, i).trim(), en: str.slice(i + 1).trim() };
}
