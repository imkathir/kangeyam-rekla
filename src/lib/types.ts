export type Role = "admin" | "user";
export type Division = "general" | "prize";
export type RegStatus = "PENDING" | "PAID" | "FAILED";

export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string | null;
  password_hash: string;
  role: Role;
  created_at: string;
}

export interface RaceEvent {
  id: string;
  title_ta: string;
  title_en: string;
  date: string; // YYYY-MM-DD
  location: string;
  location_ta?: string | null;
  venue_notes?: string | null;
  poster?: string | null; // URL or data URL
  helpline: string;
  organizer?: string | null;
  registration_open: boolean;
  results_published: boolean;
  created_at: string;
}

export interface Distance {
  id: string;
  event_id: string;
  division: Division;
  distance_m: number;
  label?: string | null; // custom label e.g. "Custom Distance"
  category_ta: string;
  category_en: string;
  race_date?: string | null;
  fee: number;
  cap?: number | null; // registration cap (null = unlimited)
  coupon_enabled: boolean;
  coupon_required: boolean;
  sort: number;
  created_at: string;
}

export interface Member {
  id: string; // Member ID e.g. "19"
  name: string;
  name_ta?: string | null;
  village: string;
  phone: string;
  bull_name?: string | null;
  verified: boolean;
  created_at: string;
}

export interface Coupon {
  id: string;
  code: string;
  event_id?: string | null;
  distance_id?: string | null;
  kind: "percent" | "flat";
  value: number;
  tier?: string | null; // e.g. "Top 20 - 300M"
  max_uses: number; // 1 = single use
  used_count: number;
  active: boolean;
  created_at: string;
}

export interface Registration {
  id: string;
  order_id: string;
  receipt_no?: string | null;
  event_id: string;
  distance_id: string;
  division: Division;
  user_id?: string | null;
  p1_member_id: string;
  p2_member_id?: string | null;
  same_owner: boolean;
  p1_phone: string;
  p2_phone?: string | null;
  coupon_code?: string | null;
  base_fee: number;
  discount: number;
  amount: number;
  status: RegStatus;
  gateway?: string | null;
  payment_mode?: string | null;
  gateway_payment_id?: string | null;
  gateway_session?: string | null;
  paid_at?: string | null;
  whatsapp_status?: string | null;
  created_at: string;
}

export interface Result {
  id: string;
  event_id: string;
  distance_id: string;
  rank: number;
  cart_no?: string | null;
  participant: string;
  village?: string | null;
  bull_details?: string | null;
  time: string; // e.g. 00:21.45
  registration_id?: string | null;
  created_at: string;
}

export interface Notification {
  id: string;
  registration_id: string;
  channel: "whatsapp";
  to: string;
  status: "SENT" | "FAILED" | "LOGGED";
  body: string;
  response?: string | null;
  created_at: string;
}

export interface Tables {
  users: User;
  events: RaceEvent;
  distances: Distance;
  members: Member;
  coupons: Coupon;
  registrations: Registration;
  results: Result;
  notifications: Notification;
}
export type TableName = keyof Tables;
