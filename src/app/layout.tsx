import type { Metadata, Viewport } from "next";
import { Inter, Noto_Sans_Tamil } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getSession } from "@/lib/auth";
import { getLang } from "@/lib/lang";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const tamil = Noto_Sans_Tamil({ subsets: ["tamil"], weight: ["400", "500", "600", "700", "800"], variable: "--font-tamil", display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return {
    title: lang === "ta" ? "காங்கேயம் ரேக்ளா பதிவு | Kangeyam Rekla Registration" : "Kangeyam Rekla Registration | காங்கேயம் ரேக்ளா பதிவு",
    description:
      lang === "ta"
        ? "காங்கேயம் ரேக்ளா பதிவு – போட்டி பதிவு, கட்டணம், ரசீது மற்றும் முடிவுகள்."
        : "Kangeyam Rekla Registration – event registration, payments, receipts and results.",
    icons: { icon: "/logo.svg" },
  };
}
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0F172A" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [session, lang] = await Promise.all([getSession(), getLang()]);
  return (
    <html lang={lang} data-lang={lang} className={`${inter.variable} ${tamil.variable}`}>
      <body className="min-h-screen flex flex-col font-sans">
        <Navbar session={session ? { name: session.name, role: session.role } : null} lang={lang} />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
