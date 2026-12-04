"use client";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, LogIn, UserPlus } from "lucide-react";
import Logo from "./Logo";
import { T } from "./T";

export default function LoginForm({ demoHint }: { demoHint: boolean }) {
  const router = useRouter();
  const next = useSearchParams().get("next");
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [f, setF] = useState({ name: "", email: "", phone: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErr("");
    const r = await fetch(`/api/auth/${mode}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
    const d = await r.json();
    if (!r.ok) { setErr(d.error); setBusy(false); return; }
    router.push(next || (d.role === "admin" ? "/admin" : "/my"));
    router.refresh();
  }
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="card p-6 sm:p-8">
        <div className="flex flex-col items-center text-center">
          <Logo size={52} />
          <h1 className="mt-3 text-2xl font-extrabold text-navy"><T ta={<span className="font-tamil">{mode === "login" ? "உள்நுழைவு" : "புதிய கணக்கு"}</span>} en={mode === "login" ? "Login" : "Create account"} inline /></h1>
          <p className="text-sm text-slate-500"><T ta={mode === "login" ? "உங்கள் கணக்கில் உள்நுழையவும்" : "புதிய பயனர் கணக்கை உருவாக்கவும்"} en={mode === "login" ? "Login to your account" : "Create a public user account"} inline /></p>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
          <button onClick={() => setMode("login")} className={`rounded-lg py-2 text-sm font-semibold ${mode === "login" ? "bg-white shadow-sm" : "text-slate-500"}`}><T ta="உள்நுழைவு" en="Login" inline /></button>
          <button onClick={() => setMode("signup")} className={`rounded-lg py-2 text-sm font-semibold ${mode === "signup" ? "bg-white shadow-sm" : "text-slate-500"}`}><T ta="பதிவு" en="Sign up" inline /></button>
        </div>
        <form onSubmit={submit} className="mt-5 space-y-4">
          {mode === "signup" && (
            <>
              <div><label className="label"><T ta="பெயர்" en="Name" inline /></label><input required className="input" value={f.name} onChange={set("name")} /></div>
              <div><label className="label"><T ta="கைபேசி" en="Mobile" inline /></label><input className="input" inputMode="numeric" value={f.phone} onChange={set("phone")} /></div>
            </>
          )}
          <div><label className="label"><T ta="மின்னஞ்சல்" en="Email" inline /></label><input required type="email" className="input" value={f.email} onChange={set("email")} autoComplete="email" /></div>
          <div><label className="label"><T ta="கடவுச்சொல்" en="Password" inline /></label><input required type="password" className="input" value={f.password} onChange={set("password")} autoComplete={mode === "login" ? "current-password" : "new-password"} /></div>
          {err && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700 ring-1 ring-rose-200">{err}</p>}
          <button disabled={busy} className="btn-primary w-full py-3">
            {busy ? <Loader2 size={18} className="animate-spin" /> : mode === "login" ? <LogIn size={18} /> : <UserPlus size={18} />}
            <T ta={mode === "login" ? "உள்நுழைக" : "கணக்கு உருவாக்கு"} en={mode === "login" ? "Login" : "Create account"} inline />
          </button>
        </form>
        {demoHint && mode === "login" && (
          <p className="mt-5 rounded-xl bg-slate-50 p-3 text-center text-xs text-slate-500 ring-1 ring-slate-200">Demo admin: <b>admin@kongurekla.in</b> / <b>admin123</b><br />(set ADMIN_EMAIL / ADMIN_PASSWORD in production)</p>
        )}
      </div>
    </div>
  );
}
