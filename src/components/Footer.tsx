import Link from "next/link";
import Logo from "./Logo";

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
          <p className="font-semibold text-slate-800">விரைவு இணைப்புகள் / Quick links</p>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
            <Link href="/" className="hover:text-navy">போட்டி / Events</Link>
            <Link href="/results" className="hover:text-navy">முடிவுகள் / Results</Link>
            <Link href="/contact" className="hover:text-navy">தொடர்பு / Contact</Link>
          </div>
        </div>
        <p className="text-xs text-slate-500 sm:text-right">
          பாரம்பரிய ரேக்ளா பந்தயம் · Celebrating the traditional bullock-cart race of Kangeyam.<br />© {new Date().getFullYear()} Kangeyam Rekla Registration
        </p>
      </div>
    </footer>
  );
}
