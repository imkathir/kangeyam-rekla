import type { Member } from "./types";
import { maskPhone } from "./format";
export const toHit = (m: Member) => ({
  id: m.id, name: m.name, name_ta: m.name_ta, village: m.village, bull_name: m.bull_name, verified: m.verified, phone_masked: maskPhone(m.phone),
});
