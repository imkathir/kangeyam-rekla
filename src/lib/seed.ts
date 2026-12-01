import type { Tables } from "./types";
import { hashPassword } from "./password";

type DB = { [K in keyof Tables]: Tables[K][] };

const now = () => new Date().toISOString();

export function buildSeed(): DB {
  const t = now();
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@kongurekla.in").toLowerCase();
  const adminPass = process.env.ADMIN_PASSWORD || "admin123";

  const events: DB["events"] = [
    {
      id: "kongu-rekla-2026",
      title_ta: "காங்கேயம் ரேக்ளா பதிவு 2026",
      title_en: "Kangeyam Rekla Registration 2026",
      date: "2026-12-20",
      location: "Perundurai, Erode",
      location_ta: "பெருந்துறை, ஈரோடு",
      venue_notes:
        "பந்தய மைதானம், சிப்காட் சாலை. காலை 6 மணிக்கு டோக்கன் வழங்கப்படும். / Race ground, SIPCOT Road. Tokens issued from 6:00 AM.",
      poster: "/posters/kongu-2026.svg",
      helpline: "+91 98765 43210",
      organizer: "காங்கேயம் ரேக்ளா சங்கம் / Kangeyam Rekla Sangam",
      registration_open: true,
      results_published: false,
      created_at: t,
    },
    {
      id: "pongal-rekla-2027",
      title_ta: "பொங்கல் ரேக்ளா திருவிழா 2027",
      title_en: "Pongal Rekla Festival 2027",
      date: "2027-01-15",
      location: "Kangeyam, Tiruppur",
      location_ta: "காங்கேயம், திருப்பூர்",
      venue_notes: "காங்கேயம் காளை சந்தை மைதானம். / Kangeyam cattle market ground.",
      poster: "/posters/pongal-2027.svg",
      helpline: "+91 94430 11223",
      organizer: "காங்கேயம் ரேக்ளா குழு / Kangeyam Rekla Committee",
      registration_open: true,
      results_published: false,
      created_at: t,
    },
    {
      id: "deepavali-rekla-2026",
      title_ta: "தீபாவளி ரேக்ளா போட்டி 2026",
      title_en: "Deepavali Rekla Race 2026",
      date: "2026-10-25",
      location: "Pollachi, Coimbatore",
      location_ta: "பொள்ளாச்சி, கோயம்புத்தூர்",
      venue_notes: "ஆனைமலை சாலை பந்தய திடல். / Anaimalai Road race track.",
      poster: "/posters/deepavali-2026.svg",
      helpline: "+91 90030 44556",
      organizer: "காங்கேயம் ரேக்ளா சங்கம் / Kangeyam Rekla Sangam",
      registration_open: false,
      results_published: true,
      created_at: t,
    },
    {
      id: "aadi-rekla-2026",
      title_ta: "ஆடிப்பெருக்கு ரேக்ளா 2026",
      title_en: "Aadi Perukku Rekla 2026",
      date: "2026-08-03",
      location: "Bhavani, Erode",
      location_ta: "பவானி, ஈரோடு",
      venue_notes: "கூடுதுறை அருகில். / Near Kooduthurai.",
      poster: "/posters/aadi-2026.svg",
      helpline: "+91 98940 77889",
      organizer: "பவானி ரேக்ளா நண்பர்கள் / Bhavani Rekla Friends",
      registration_open: false,
      results_published: false,
      created_at: t,
    },
  ];

  let s = 0;
  const d = (
    event_id: string,
    division: "general" | "prize",
    distance_m: number,
    fee: number,
    opts: Partial<DB["distances"][number]> = {}
  ): DB["distances"][number] => ({
    id: `${event_id}-${division}-${distance_m}${opts.label ? "-c" : ""}`,
    event_id,
    division,
    distance_m,
    label: null,
    category_ta: division === "general" ? "பொது பிரிவு" : "பரிசு பிரிவு",
    category_en: division === "general" ? "General Division" : "Prize Division",
    race_date: events.find((e) => e.id === event_id)?.date ?? null,
    fee,
    cap: null,
    coupon_enabled: false,
    coupon_required: false,
    sort: s++,
    created_at: t,
    ...opts,
  });

  const distances: DB["distances"] = [
    d("kongu-rekla-2026", "general", 200, 1000, { cap: 150 }),
    d("kongu-rekla-2026", "general", 300, 1000, { cap: 120 }),
    d("kongu-rekla-2026", "general", 400, 1500, { label: "Custom Distance", category_ta: "பொது - நீண்ட தூரம்", category_en: "General - Long Run", cap: 60 }),
    d("kongu-rekla-2026", "prize", 200, 1500, { coupon_enabled: true, cap: 25 }),
    d("kongu-rekla-2026", "prize", 300, 2000, { coupon_enabled: true, coupon_required: true, cap: 20 }),
    d("pongal-rekla-2027", "general", 200, 1000),
    d("pongal-rekla-2027", "general", 300, 1000),
    d("pongal-rekla-2027", "general", 100, 500, { category_ta: "சின்ன மாடு", category_en: "Junior Bulls" }),
    d("pongal-rekla-2027", "prize", 300, 2500, { coupon_enabled: true }),
    d("pongal-rekla-2027", "prize", 500, 3000, { coupon_enabled: true, coupon_required: true, label: "Custom Distance" }),
    d("deepavali-rekla-2026", "general", 200, 1000),
    d("deepavali-rekla-2026", "general", 300, 1000),
    d("deepavali-rekla-2026", "prize", 300, 2000),
    d("aadi-rekla-2026", "general", 200, 800),
    d("aadi-rekla-2026", "general", 300, 800),
  ];

  const m = (id: string, name: string, name_ta: string, village: string, phone: string, bull: string, verified = true) => ({
    id, name, name_ta, village, phone, bull_name: bull, verified, created_at: t,
  });
  const members: DB["members"] = [
    m("7", "Senthil Kumar", "செந்தில் குமார்", "Perundurai", "9842012345", "Kangeyam Raja"),
    m("11", "Muthusamy", "முத்துசாமி", "Kangeyam", "9443098765", "Veeran"),
    m("12", "Palanisamy K", "பழனிசாமி க", "Bhavani", "9787654321", "Karuppan"),
    m("15", "Ramasamy Gounder", "ராமசாமி கவுண்டர்", "Gobichettipalayam", "9894011122", "Singam"),
    m("19", "Karthikeyan R", "கார்த்திகேயன் ர", "Pollachi", "9003344556", "Kaali"),
    m("21", "Sivakumar", "சிவகுமார்", "Dharapuram", "9566778899", "Maruthu"),
    m("23", "Velusamy", "வேலுசாமி", "Udumalpet", "9445566778", "Komban"),
    m("27", "Arunachalam", "அருணாசலம்", "Tiruppur", "9842233445", "Thangam"),
    m("31", "Prabhu S", "பிரபு ச", "Sathyamangalam", "9750011223", "Mayilai"),
    m("34", "Manikandan", "மணிகண்டன்", "Avinashi", "9629988776", "Chinna Kaalai"),
    m("38", "Saravanan P", "சரவணன் ப", "Erode", "9894455667", "Puli"),
    m("42", "Ganesan", "கணேசன்", "Kodumudi", "9488123456", "Vellaiyan"),
    m("45", "Dhanapal", "தனபால்", "Vellakovil", "9659876543", "Sevalai"),
    m("51", "Kumaresan", "குமரேசன்", "Palladam", "9787001122", "Raasa"),
    m("56", "Thangavel", "தங்கவேல்", "Mettupalayam", "9443322110", "Kaari", false),
  ];

  const coupons: DB["coupons"] = [
    { id: "c1", code: "TOP20-300M", event_id: "kongu-rekla-2026", distance_id: "kongu-rekla-2026-prize-300", kind: "percent", value: 50, tier: "Top 20 Winners - 300M", max_uses: 20, used_count: 0, active: true, created_at: t },
    { id: "c2", code: "TOP25-200M", event_id: "kongu-rekla-2026", distance_id: "kongu-rekla-2026-prize-200", kind: "percent", value: 50, tier: "Top 25 Winners - 200M", max_uses: 25, used_count: 0, active: true, created_at: t },
    { id: "c3", code: "KONGU100", event_id: "kongu-rekla-2026", distance_id: null, kind: "flat", value: 100, tier: "General Discount", max_uses: 500, used_count: 0, active: true, created_at: t },
  ];

  const r = (distance_id: string, rank: number, cart: string, participant: string, village: string, bull: string, time: string) => ({
    id: `r-${distance_id}-${rank}`, event_id: "deepavali-rekla-2026", distance_id, rank, cart_no: cart, participant, village, bull_details: bull, time, registration_id: null, created_at: t,
  });
  const results: DB["results"] = [
    r("deepavali-rekla-2026-general-200", 1, "19", "கார்த்திகேயன் ர / Karthikeyan R", "Pollachi", "Kaali & Komban", "00:18.42"),
    r("deepavali-rekla-2026-general-200", 2, "7", "செந்தில் குமார் / Senthil Kumar", "Perundurai", "Kangeyam Raja & Veeran", "00:18.97"),
    r("deepavali-rekla-2026-general-200", 3, "23", "வேலுசாமி / Velusamy", "Udumalpet", "Komban & Puli", "00:19.30"),
    r("deepavali-rekla-2026-general-200", 4, "38", "சரவணன் ப / Saravanan P", "Erode", "Puli & Raasa", "00:19.85"),
    r("deepavali-rekla-2026-general-200", 5, "45", "தனபால் / Dhanapal", "Vellakovil", "Sevalai & Kaari", "00:20.11"),
    r("deepavali-rekla-2026-general-300", 1, "11", "முத்துசாமி / Muthusamy", "Kangeyam", "Veeran & Singam", "00:27.05"),
    r("deepavali-rekla-2026-general-300", 2, "15", "ராமசாமி கவுண்டர் / Ramasamy Gounder", "Gobichettipalayam", "Singam & Maruthu", "00:27.66"),
    r("deepavali-rekla-2026-general-300", 3, "27", "அருணாசலம் / Arunachalam", "Tiruppur", "Thangam & Mayilai", "00:28.20"),
    r("deepavali-rekla-2026-prize-300", 1, "21", "சிவகுமார் / Sivakumar", "Dharapuram", "Maruthu & Raasa", "00:25.88"),
    r("deepavali-rekla-2026-prize-300", 2, "12", "பழனிசாமி க / Palanisamy K", "Bhavani", "Karuppan & Vellaiyan", "00:26.40"),
    r("deepavali-rekla-2026-prize-300", 3, "34", "மணிகண்டன் / Manikandan", "Avinashi", "Chinna Kaalai & Kaali", "00:26.93"),
  ];

  return {
    users: [
      { id: "u-admin", email: adminEmail, name: "Admin", phone: null, password_hash: hashPassword(adminPass), role: "admin", created_at: t },
    ],
    events,
    distances,
    members,
    coupons,
    registrations: [],
    results,
    notifications: [],
  };
}
