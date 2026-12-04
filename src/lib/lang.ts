import { cookies } from "next/headers";

export type Lang = "ta" | "en";
export const LANG_COOKIE = "kr_lang";
export const DEFAULT_LANG: Lang = "ta";

export function normalizeLang(v?: string | null): Lang {
  return v === "en" ? "en" : "ta";
}

/** Language chosen by the visitor (cookie), Tamil by default. */
export async function getLang(): Promise<Lang> {
  try {
    return normalizeLang((await cookies()).get(LANG_COOKIE)?.value);
  } catch {
    return DEFAULT_LANG;
  }
}

export { splitBi } from "./format";
