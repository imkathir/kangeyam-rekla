"use client";
import { useEffect, useRef, useState } from "react";
import { Search, Loader2, BadgeCheck, X, Lock, Pencil, AlertTriangle } from "lucide-react";
import { T } from "./T";
import { useLang } from "./useLang";

export interface MemberHit {
  id: string; name: string; name_ta?: string | null; village: string; bull_name?: string | null; verified: boolean; phone_masked: string;
}

export function MemberCard({ m, onClear, compact = false }: { m: MemberHit; onClear?: () => void; compact?: boolean }) {
  return (
    <div className={`flex items-center gap-3 rounded-xl border ${m.verified ? "border-emerald-200 bg-emerald-50/40" : "border-amber-200 bg-amber-50/50"} ${compact ? "p-2.5" : "p-3.5"}`}>
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-navy text-lg font-bold text-white">
        {(m.name || "?").charAt(0).toUpperCase()}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="truncate font-semibold text-slate-900"><T ta={<span className="font-tamil">{m.name_ta || m.name}</span>} en={m.name} inline /></p>
          {m.verified ? (
            <span className="badge bg-emerald-600 text-white"><BadgeCheck size={12} /> <T ta="சரிபார்க்கப்பட்டது" en="VERIFIED" inline /></span>
          ) : (
            <span className="badge-amber"><AlertTriangle size={12} /> <T ta="சரிபார்க்கப்படவில்லை" en="NOT VERIFIED" inline /></span>
          )}
        </div>
        <p className="truncate text-xs text-slate-500">
          <span className="font-semibold text-slate-700">ID: {m.id}</span> · {m.village}{m.bull_name ? ` · ${m.bull_name}` : ""}
        </p>
      </div>
      {onClear && (
        <button type="button" onClick={onClear} className="rounded-lg p-1.5 text-slate-400 hover:bg-white hover:text-slate-700" aria-label="Clear">
          <X size={18} />
        </button>
      )}
    </div>
  );
}

export default function MemberSearch({
  label, value, onChange, phone, onPhoneChange, excludeId,
}: {
  label: React.ReactNode;
  value: MemberHit | null;
  onChange: (m: MemberHit | null) => void;
  phone: string | null; // null = use registered (locked)
  onPhoneChange: (p: string | null) => void;
  excludeId?: string | null;
}) {
  const lang = useLang();
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<MemberHit[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!q.trim()) { setHits([]); return; }
    setLoading(true);
    const t = setTimeout(async () => {
      try {
        const r = await fetch(`/api/members/search?q=${encodeURIComponent(q)}`);
        const d = await r.json();
        setHits((d.members || []).filter((m: MemberHit) => m.id !== excludeId));
        setHi(0);
      } finally { setLoading(false); }
    }, 220);
    return () => clearTimeout(t);
  }, [q, excludeId]);

  useEffect(() => {
    const h = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const pick = (m: MemberHit) => { onChange(m); onPhoneChange(null); setQ(""); setOpen(false); };

  return (
    <div className="space-y-2.5">
      <div className="label">{label}</div>
      {value ? (
        <>
          <MemberCard m={value} onClear={() => onChange(null)} />
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600"><T ta="கைபேசி எண் (வாட்ஸ்அப்)" en="Mobile Number (WhatsApp)" inline /></label>
            {phone === null ? (
              <div className="flex gap-2">
                <div className="input flex items-center gap-2 bg-slate-50 text-slate-600"><Lock size={14} className="text-slate-400" /> +91 {value.phone_masked} <span className="ml-auto text-[11px] text-emerald-700"><T ta="பதிவு எண்" en="Registered" inline /></span></div>
                <button type="button" onClick={() => onPhoneChange("")} className="btn-outline shrink-0 px-3" title="Edit"><Pencil size={14} /> <span className="hidden sm:inline"><T ta="மாற்று" en="Edit" inline /></span></button>
              </div>
            ) : (
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-500">+91</span>
                  <input className="input pl-12" inputMode="numeric" maxLength={10} autoFocus placeholder="10-digit number"
                    value={phone} onChange={(e) => onPhoneChange(e.target.value.replace(/\D/g, "").slice(0, 10))} />
                </div>
                <button type="button" onClick={() => onPhoneChange(null)} className="btn-outline shrink-0 px-3" title="Use registered"><Lock size={14} /></button>
              </div>
            )}
          </div>
        </>
      ) : (
        <div ref={box} className="relative">
          <Search size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            className="input pl-10"
            placeholder={lang === "ta" ? "உறுப்பினர் எண் அல்லது பெயர் (எ.கா. 19)" : "Member ID or Name (e.g. 19)"}
            value={q}
            onChange={(e) => { setQ(e.target.value); setOpen(true); }}
            onFocus={() => setOpen(true)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") { e.preventDefault(); setHi((h) => Math.min(h + 1, hits.length - 1)); }
              if (e.key === "ArrowUp") { e.preventDefault(); setHi((h) => Math.max(h - 1, 0)); }
              if (e.key === "Enter" && hits[hi]) { e.preventDefault(); if (hits[hi].verified) pick(hits[hi]); }
            }}
          />
          {loading && <Loader2 size={16} className="absolute right-3.5 top-1/2 -translate-y-1/2 animate-spin text-slate-400" />}
          {open && q.trim() && !loading && (
            <div className="absolute z-30 mt-1.5 max-h-80 w-full overflow-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
              {hits.length === 0 ? (
                <p className="p-3 text-center text-sm text-slate-500"><T ta="உறுப்பினர் இல்லை" en="No member found" inline /></p>
              ) : hits.map((m, i) => (
                <button type="button" key={m.id} disabled={!m.verified} onMouseEnter={() => setHi(i)} onClick={() => pick(m)}
                  className={`flex w-full items-center gap-3 rounded-lg p-2.5 text-left disabled:opacity-60 ${i === hi ? "bg-slate-100" : ""}`}>
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-200 font-bold text-navy">{m.name.charAt(0)}</div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{m.name_ta ? `${m.name_ta} · ` : ""}{m.name}</p>
                    <p className="text-xs text-slate-500">ID: <b>{m.id}</b> · {m.village}</p>
                  </div>
                  {m.verified ? <BadgeCheck size={18} className="text-emerald-600" /> : <span className="text-[10px] font-bold text-amber-600"><T ta="சரிபார்ப்பு இல்லை" en="NOT VERIFIED" inline /></span>}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
