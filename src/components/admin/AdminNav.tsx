"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, CalendarRange, Users, ClipboardList, TicketPercent, MessageCircle } from "lucide-react";

const items = [
  { href: "/admin", icon: LayoutDashboard, ta: "முகப்பு", en: "Overview" },
  { href: "/admin/events", icon: CalendarRange, ta: "போட்டிகள்", en: "Events & Results" },
  { href: "/admin/members", icon: Users, ta: "உறுப்பினர்கள்", en: "Members / Bulls" },
  { href: "/admin/registrations", icon: ClipboardList, ta: "பதிவுகள்", en: "Registrations" },
  { href: "/admin/coupons", icon: TicketPercent, ta: "குறியீடுகள்", en: "Coupons" },
  { href: "/admin/notifications", icon: MessageCircle, ta: "WhatsApp", en: "Message Log" },
];

export default function AdminNav() {
  const p = usePathname();
  const active = (h: string) => (h === "/admin" ? p === h : p.startsWith(h));
  return (
    <nav className="no-scrollbar flex gap-1 overflow-x-auto lg:flex-col">
      {items.map((i) => (
        <Link key={i.href} href={i.href}
          className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${active(i.href) ? "bg-navy text-white" : "text-slate-600 hover:bg-white"}`}>
          <i.icon size={18} />
          <span className="leading-tight"><span className="font-tamil">{i.ta}</span><span className="block text-[11px] font-normal opacity-70">{i.en}</span></span>
        </Link>
      ))}
    </nav>
  );
}
