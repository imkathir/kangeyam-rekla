"use client";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, LogIn, UserPlus } from "lucide-react";
import Logo from "./Logo";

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
          <h1 className="mt-3 font-tamil text-2xl font-extrabold text-navy">{mode === "login" ? "உள்நுழைவு" : "புதிய கணக்கு"}</h1>
          <p className="text-sm text-slate-500">{mode === "login" ? "Login to your account" : "Create a public user account"}</p>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
          <button onClick={() => setMode("login")} className={`rounded-lg py-2 text-sm font-semibold ${mode === "login" ? "bg-white shadow-sm" : "text-slate-500"}`}>உள்நுழைவு / Login</button>
          <button onClick={() => setMode("signup")} className={`rounded-lg py-2 text-sm font-semibold ${mode === "signup" ? "bg-white shadow-sm" : "text-slate-500"}`}>பதிவு / Sign up</button>
        </div>
        <form onSubmit={submit} className="mt-5 space-y-4">
          {mode === "signup" && (
            <>
              <div><label className="label">பெயர் <small>/ Name</small></label><input required className="input" value={f.name} onChange={set("name")} /></div>
              <div><label className="label">கைபேசி <small>/ Mobile</small></label><input className="input" inputMode="numeric" value={f.phone} onChange={set("phone")} /></div>
            </>
          )}
          <div><label className="label">மின்னஞ்சல் <small>/ Email</small></label><input required type="email" className="input" value={f.email} onChange={set("email")} autoComplete="email" /></div>
          <div><label className="label">கடவுச்சொல் <small>/ Password</small></label><input required type="password" className="input" value={f.password} onChange={set("password")} autoComplete={mode === "login" ? "current-password" : "new-password"} /></div>
          {err && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700 ring-1 ring-rose-200">{err}</p>}
          <button disabled={busy} className="btn-primary w-full py-3">
            {busy ? <Loader2 size={18} className="animate-spin" /> : mode === "login" ? <LogIn size={18} /> : <UserPlus size={18} />}
            {mode === "login" ? "உள்நுழைக / Login" : "கணக்கு உருவாக்கு / Create account"}
          </button>
        </form>
        {demoHint && mode === "login" && (
          <p className="mt-5 rounded-xl bg-slate-50 p-3 text-center text-xs text-slate-500 ring-1 ring-slate-200">Demo admin: <b>admin@kongurekla.in</b> / <b>admin123</b><br />(set ADMIN_EMAIL / ADMIN_PASSWORD in production)</p>
        )}
      </div>
    </div>
  );
}
