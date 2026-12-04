import Link from "next/link";
import Logo from "./Logo";
import { T } from "./T";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:grid-cols-3">
        <div className="flex items-start gap-3">
          <Logo size={36} />
          <div>
            <p className="font-tamil font-bold text-navy">காங்கேயம் ரேக்ளா சங்கம்</p>
            <p className="text-xs text-slate-500">Kangeyam Rekla Sangam · Erode, Tamil Nadu</p>
          </div>
        </div>
        <div className="text-sm text-slate-600">
          <T className="font-semibold text-slate-800" ta="விரைவு இணைப்புகள்" en="Quick links" />
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
            <Link href="/" className="hover:text-navy"><T ta="போட்டி" en="Events" inline /></Link>
            <Link href="/results" className="hover:text-navy"><T ta="முடிவுகள்" en="Results" inline /></Link>
            <Link href="/contact" className="hover:text-navy"><T ta="தொடர்பு" en="Contact" inline /></Link>
          </div>
        </div>
        <div className="text-xs text-slate-500 sm:text-right">
          <T
            ta="பாரம்பரிய ரேக்ளா பந்தயம் · காங்கேயத்தின் பாரம்பரிய காளை வண்டி பந்தயத்தைக் கொண்டாடுகிறோம்."
            en="Celebrating the traditional bullock-cart race of Kangeyam."
          />
          <p className="mt-1">© {new Date().getFullYear()} Kangeyam Rekla Registration</p>
        </div>
      </div>
    </footer>
  );
}
