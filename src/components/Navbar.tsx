"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Menu, X, LogIn, LogOut, LayoutDashboard, Ticket } from "lucide-react";
import Logo from "./Logo";

const links = [
  { href: "/", ta: "போட்டி", en: "Events" },
  { href: "/results", ta: "முடிவுகள்", en: "Results" },
  { href: "/contact", ta: "தொடர்பு", en: "Contact" },
];

export default function Navbar({ session }: { session: { name: string; role: string } | null }) {
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const active = (h: string) => (h === "/" ? path === "/" || path.startsWith("/event") : path.startsWith(h));

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2.5" onClick={() => setOpen(false)}>
          <Logo size={38} />
          <span className="leading-tight">
            <span className="block font-tamil text-[15px] font-extrabold text-navy">காங்கேயம் ரேக்ளா</span>
            <span className="block text-[11px] font-semibold uppercase tracking-[.18em] text-slate-500">Kangeyam Rekla</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href}
              className={`rounded-xl px-3.5 py-2 text-sm font-semibold transition ${active(l.href) ? "bg-slate-100 text-navy" : "text-slate-600 hover:bg-slate-50 hover:text-navy"}`}>
              <span className="font-tamil">{l.ta}</span> <span className="font-normal text-slate-400">/ {l.en}</span>
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          {session ? (
            <>
              {session.role === "admin" ? (
                <Link href="/admin" className="btn-outline"><LayoutDashboard size={16} /> Admin</Link>
              ) : (
                <Link href="/my" className="btn-outline"><Ticket size={16} /> <span className="font-tamil">என் பதிவுகள்</span></Link>
              )}
              <button onClick={logout} className="btn-ghost" title="Logout"><LogOut size={16} /></button>
            </>
          ) : (
            <Link href="/login" className="btn-primary"><LogIn size={16} /> <span className="font-tamil">உள்நுழைவு</span> <span className="font-normal opacity-70">/ Login</span></Link>
          )}
        </div>
        <button className="btn-ghost md:hidden" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <X /> : <Menu />}</button>
      </div>
      {open && (
        <div className="border-t border-slate-200 bg-white px-4 pb-4 md:hidden">
          {links.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)}
              className={`block rounded-xl px-3 py-3 text-sm font-semibold ${active(l.href) ? "bg-slate-100 text-navy" : "text-slate-700"}`}>
              <span className="font-tamil">{l.ta}</span> <span className="font-normal text-slate-400">/ {l.en}</span>
            </Link>
          ))}
          <div className="mt-2 flex gap-2">
            {session ? (
              <>
                <Link href={session.role === "admin" ? "/admin" : "/my"} onClick={() => setOpen(false)} className="btn-outline flex-1">
                  {session.role === "admin" ? "Admin Dashboard" : "என் பதிவுகள் / My Registrations"}
                </Link>
                <button onClick={logout} className="btn-ghost"><LogOut size={16} /></button>
              </>
            ) : (
              <Link href="/login" onClick={() => setOpen(false)} className="btn-primary w-full"><LogIn size={16} /> உள்நுழைவு / Login</Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
