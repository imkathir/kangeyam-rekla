"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Menu, X, LogIn, LogOut, LayoutDashboard, Ticket } from "lucide-react";
import Logo from "./Logo";
import LangSwitch from "./LangSwitch";
import { T } from "./T";
import type { Lang } from "@/lib/lang";

const links = [
  { href: "/", ta: "போட்டி", en: "Events" },
  { href: "/results", ta: "முடிவுகள்", en: "Results" },
  { href: "/contact", ta: "தொடர்பு", en: "Contact" },
];

export default function Navbar({ session, lang }: { session: { name: string; role: string } | null; lang: Lang }) {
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
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4">
        <Link href="/" className="flex shrink-0 items-center gap-2.5" onClick={() => setOpen(false)}>
          <Logo size={38} />
          <span className="leading-tight">
            <span className="block font-tamil text-sm font-extrabold text-navy sm:text-[15px]">காங்கேயம் ரேக்ளா</span>
            <span className="hidden text-[11px] font-semibold uppercase tracking-[.18em] text-slate-500 sm:block">Kangeyam Rekla</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href}
              className={`rounded-xl px-3.5 py-2 text-sm font-semibold transition ${active(l.href) ? "bg-slate-100 text-navy" : "text-slate-600 hover:bg-slate-50 hover:text-navy"}`}>
              <T ta={<span className="font-tamil">{l.ta}</span>} en={l.en} inline />
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          <LangSwitch lang={lang} />
          {session ? (
            <>
              {session.role === "admin" ? (
                <Link href="/admin" className="btn-outline"><LayoutDashboard size={16} /> Admin</Link>
              ) : (
                <Link href="/my" className="btn-outline"><Ticket size={16} /> <T ta={<span className="font-tamil">என் பதிவுகள்</span>} en="My Registrations" inline /></Link>
              )}
              <button onClick={logout} className="btn-ghost" title="Logout"><LogOut size={16} /></button>
            </>
          ) : (
            <Link href="/login" className="btn-primary"><LogIn size={16} /> <T ta={<span className="font-tamil">உள்நுழைவு</span>} en="Login" inline /></Link>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-0.5 md:hidden">
          <LangSwitch lang={lang} compact />
          <button className="btn-ghost px-2" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <X size={20} /> : <Menu size={20} />}</button>
        </div>
      </div>
      {open && (
        <div className="border-t border-slate-200 bg-white px-4 pb-4 md:hidden">
          {links.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)}
              className={`block rounded-xl px-3 py-3 text-sm font-semibold ${active(l.href) ? "bg-slate-100 text-navy" : "text-slate-700"}`}>
              <T ta={<span className="font-tamil">{l.ta}</span>} en={l.en} inline />
            </Link>
          ))}
          <div className="mt-2 flex gap-2">
            {session ? (
              <>
                <Link href={session.role === "admin" ? "/admin" : "/my"} onClick={() => setOpen(false)} className="btn-outline flex-1">
                  <T ta={<span className="font-tamil">{session.role === "admin" ? "நிர்வாக பலகை" : "என் பதிவுகள்"}</span>} en={session.role === "admin" ? "Admin Dashboard" : "My Registrations"} inline />
                </Link>
                <button onClick={logout} className="btn-ghost"><LogOut size={16} /></button>
              </>
            ) : (
              <Link href="/login" onClick={() => setOpen(false)} className="btn-primary w-full"><LogIn size={16} /> <T ta={<span className="font-tamil">உள்நுழைவு</span>} en="Login" inline /></Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
