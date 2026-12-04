"use client";
import { useEffect, useState } from "react";

/** Reads the active language straight off <html data-lang> (set by the server from the cookie). */
export function useLang(): "ta" | "en" {
  const [lang, setLang] = useState<"ta" | "en">("ta");
  useEffect(() => {
    const read = () => setLang(document.documentElement.getAttribute("data-lang") === "en" ? "en" : "ta");
    read();
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-lang"] });
    return () => mo.disconnect();
  }, []);
  return lang;
}
