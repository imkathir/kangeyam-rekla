import { MapPin, Phone, MessageCircle, Mail } from "lucide-react";
import { listEvents } from "@/lib/service";
import { T } from "@/components/T";

export const dynamic = "force-dynamic";

export default async function Contact() {
  const events = (await listEvents()).filter((e) => e.date >= new Date().toISOString().slice(0, 10));
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:py-12">
      <h1 className="text-2xl font-extrabold text-navy sm:text-3xl"><T ta={<span className="font-tamil">தொடர்பு கொள்ள</span>} en="Contact Us" inline /></h1>
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div className="card space-y-4 p-6">
          <p className="text-lg font-bold"><T ta={<span className="font-tamil">காங்கேயம் ரேக்ளா சங்கம்</span>} en="Kangeyam Rekla Sangam" inline /></p>
          <p className="flex items-start gap-3 text-sm text-slate-600">
            <MapPin size={18} className="mt-0.5 shrink-0 text-slate-400" />
            <T ta={<span className="font-tamil">12, காமராஜர் சாலை, பெருந்துறை, ஈரோடு – 638052</span>} en="12, Kamarajar Road, Perundurai, Erode – 638052" inline />
          </p>
          <p className="flex items-center gap-3 text-sm"><Phone size={18} className="text-slate-400" /> <a className="font-semibold text-navy" href="tel:+919876543210">+91 98765 43210</a></p>
          <p className="flex items-center gap-3 text-sm"><MessageCircle size={18} className="text-emerald-600" /> <a className="font-semibold text-navy" href="https://wa.me/919876543210">WhatsApp: +91 98765 43210</a></p>
          <p className="flex items-center gap-3 text-sm"><Mail size={18} className="text-slate-400" /> <a className="font-semibold text-navy" href="mailto:info@kangeyamrekla.in">info@kangeyamrekla.in</a></p>
          <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
            <T
              ta="புதிய உறுப்பினர் / காளை பதிவு மற்றும் சரிபார்ப்புக்கு ஆதார் மற்றும் காளை விவரங்களுடன் அலுவலகத்தைத் தொடர்பு கொள்ளவும்."
              en="For new member / bull registration and verification, please contact the office with Aadhaar and bull details."
            />
          </p>
        </div>
        <div className="card p-6">
          <p className="font-bold text-navy"><T ta="போட்டி உதவி எண்கள்" en="Event Helplines" inline /></p>
          <ul className="mt-3 divide-y divide-slate-100">
            {events.map((e) => (
              <li key={e.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <span className="min-w-0">
                  <span className="block truncate font-semibold"><T ta={<span className="font-tamil">{e.title_ta}</span>} en={e.title_en} inline /></span>
                  <span className="text-xs text-slate-500"><T ta={<span className="font-tamil">{e.location_ta || e.location}</span>} en={e.location} inline /></span>
                </span>
                <a href={`tel:${e.helpline.replace(/\s/g, "")}`} className="btn-outline shrink-0 px-3 py-1.5"><Phone size={14} /> {e.helpline}</a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
