"use client";
import { useRef, useState } from "react";
import { Download, Loader2, Printer } from "lucide-react";
import Logo from "./Logo";
import { fmtDateTa, fmtDateTime, fmtINR } from "@/lib/format";

interface P { id: string; name: string; nameTa: string; village: string }
export interface ReceiptData {
  org: string; eventTa: string; eventEn: string; eventDate: string; location: string; receiptNo: string; orderId: string;
  p1: P; p2: P | null; sameOwner: boolean; categoryTa: string; categoryEn: string; amount: number; discount: number; coupon: string;
  mode: string; paidAt: string; helpline: string;
}

// Inline styles (hex colours only) so html2canvas renders a faithful PNG.
const C = { navy: "#0F172A", slate: "#64748B", line: "#E2E8F0", green: "#059669", greenBg: "#ECFDF5" };

export default function ReceiptDownload({ data }: { data: ReceiptData }) {
  const ref = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);

  async function download() {
    if (!ref.current) return;
    setBusy(true);
    try {
      await document.fonts?.ready;
      const html2canvas = (await import("html2canvas")).default;
      const canvas = await html2canvas(ref.current, { scale: 2, backgroundColor: "#ffffff", useCORS: true });
      const a = document.createElement("a");
      a.href = canvas.toDataURL("image/png");
      a.download = `Rekla-Receipt-${data.receiptNo || data.orderId}.png`;
      a.click();
    } finally { setBusy(false); }
  }

  const Row = ({ k, v, bold }: { k: string; v: React.ReactNode; bold?: boolean }) => (
    <div style={{ display: "flex", justifyContent: "space-between", gap: 16, padding: "9px 0", borderBottom: `1px dashed ${C.line}`, fontSize: 13 }}>
      <span style={{ color: C.slate }}>{k}</span>
      <span style={{ color: C.navy, fontWeight: bold ? 800 : 600, textAlign: "right" }}>{v}</span>
    </div>
  );
  const Person = ({ label, p }: { label: string; p: P }) => (
    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: 10, border: `1px solid ${C.line}`, borderRadius: 12, marginTop: 8 }}>
      <div style={{ width: 36, height: 36, borderRadius: 999, background: C.navy, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800 }}>{p.name.charAt(0)}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 11, color: C.slate }}>{label}</div>
        <div style={{ fontSize: 14, fontWeight: 700, color: C.navy }}>{p.nameTa || p.name} {p.nameTa ? <span style={{ fontWeight: 500, color: C.slate, fontSize: 12 }}>· {p.name}</span> : null}</div>
        <div style={{ fontSize: 12, color: C.slate }}>ID: <b style={{ color: C.navy }}>{p.id}</b> · {p.village}</div>
      </div>
      <span style={{ fontSize: 10, fontWeight: 800, color: "#fff", background: C.green, borderRadius: 999, padding: "0 8px", height: 20, lineHeight: "20px" }}>VERIFIED</span>
    </div>
  );

  return (
    <div className="mt-6">
      <div className="overflow-x-auto rounded-2xl ring-1 ring-slate-200">
        <div ref={ref} style={{ width: 520, margin: "0 auto", background: "#fff", padding: 28, fontFamily: "var(--font-tamil), var(--font-inter), sans-serif", color: C.navy }}>
          <div style={{ textAlign: "center", borderBottom: `2px solid ${C.navy}`, paddingBottom: 14 }}>
            <div style={{ display: "flex", justifyContent: "center", marginBottom: 6 }}><Logo size={44} /></div>
            <div style={{ fontSize: 15, fontWeight: 800 }}>{data.org}</div>
            <div style={{ fontSize: 19, fontWeight: 800, marginTop: 6 }}>{data.eventTa}</div>
            <div style={{ fontSize: 12, color: C.slate }}>{data.eventEn} · {fmtDateTa(data.eventDate)} · {data.location}</div>
            <div style={{ display: "inline-block", marginTop: 10, fontSize: 11, fontWeight: 800, letterSpacing: 2, background: C.navy, color: "#fff", padding: "0 12px", height: 24, lineHeight: "24px", borderRadius: 999 }}>பதிவு ரசீது / REGISTRATION RECEIPT</div>
          </div>
          <div style={{ marginTop: 12 }}>
            <Row k="ரசீது எண் / Receipt No" v={data.receiptNo} bold />
            <Row k="ஆர்டர் எண் / Order ID" v={data.orderId} />
            <Row k="வண்டி எண் / Cart No" v={data.p1.id} />
            <Row k="தூரப் பிரிவு / Category" v={<span>{data.categoryTa}<br /><span style={{ fontSize: 11, color: C.slate, fontWeight: 500 }}>{data.categoryEn}</span></span>} />
          </div>
          <Person label="போட்டியாளர் 01 / Participant 01" p={data.p1} />
          {data.p2 ? <Person label="போட்டியாளர் 02 / Participant 02" p={data.p2} /> : (
            <div style={{ fontSize: 12, color: C.slate, marginTop: 8 }}>✓ இரண்டு காளைகளும் ஒரே உரிமையாளர் / Both bulls – same owner</div>
          )}
          <div style={{ marginTop: 10 }}>
            {data.discount > 0 && <Row k={`தள்ளுபடி / Discount (${data.coupon})`} v={`− ${fmtINR(data.discount)}`} />}
            <Row k="செலுத்திய தொகை / Amount Paid" v={fmtINR(data.amount)} bold />
            <Row k="கட்டண முறை / Payment Mode" v={data.mode} />
            <Row k="நிலை / Status" v={<span style={{ color: C.green, background: C.greenBg, padding: "0 10px", display: "inline-block", height: 24, lineHeight: "24px", borderRadius: 999, fontWeight: 800 }}>PAID / வெற்றி</span>} />
            <Row k="நேரம் / Timestamp" v={fmtDateTime(data.paidAt)} />
          </div>
          <div style={{ marginTop: 14, background: "#F8FAFC", borderRadius: 12, padding: 12, fontSize: 12, textAlign: "center", color: C.slate }}>
            நிகழ்வு நாள் காலை பதிவு மையத்தில் இந்த ரசீதைக் காட்டி டோக்கன் பெறவும்.<br />
            Show this receipt at the registration desk on race morning to collect your token.<br />
            <b style={{ color: C.navy }}>உதவி எண் / Helpline: {data.helpline}</b>
          </div>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <button onClick={download} disabled={busy} className="btn-primary py-3">
          {busy ? <Loader2 size={18} className="animate-spin" /> : <Download size={18} />} <span className="flex flex-col items-start leading-tight"><span className="font-tamil">ரசீது பதிவிறக்கவும்</span><span className="text-[11px] font-normal opacity-70">DOWNLOAD IMAGE</span></span>
        </button>
        <button onClick={() => window.print()} className="btn-outline py-3"><Printer size={18} /> அச்சிடு / Print</button>
      </div>
    </div>
  );
}
