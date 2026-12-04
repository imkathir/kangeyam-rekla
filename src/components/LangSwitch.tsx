"use client";
import { useRouter } from "next/navigation";
import { Languages } from "lucide-react";
import type { Lang } from "@/lib/lang";

export default function LangSwitch({ lang, className = "", compact = false }: { lang: Lang; className?: string; compact?: boolean }) {
  const router = useRouter();

  function set(l: Lang) {
    if (l === lang) return;
    document.cookie = `kr_lang=${l}; path=/; max-age=31536000; samesite=lax`;
    document.documentElement.setAttribute("data-lang", l);
    document.documentElement.setAttribute("lang", l);
    router.refresh();
  }

  const opt = (l: Lang, label: string) => (
    <button
      type="button"
      onClick={() => set(l)}
      aria-pressed={lang === l}
      className={`rounded-lg ${compact ? "px-2 py-1" : "px-2.5 py-1.5"} text-xs font-bold transition ${
        lang === l ? "bg-navy text-white shadow-sm" : "text-slate-500 hover:text-navy"
      } ${l === "ta" ? "font-tamil" : ""}`}
    >
      {label}
    </button>
  );

  return (
    <div className={`inline-flex items-center gap-1 rounded-xl bg-slate-100 p-1 ${className}`} title="Language / மொழி">
      <Languages size={14} className={`ml-1 text-slate-400 ${compact ? "hidden sm:block" : ""}`} />
      {compact ? <>{opt("ta", "த")}<span className="sm:hidden">{opt("en", "EN")}</span><span className="hidden sm:inline">{opt("en", "English")}</span></> : <>{opt("ta", "தமிழ்")}{opt("en", "English")}</>}
    </div>
  );
}
