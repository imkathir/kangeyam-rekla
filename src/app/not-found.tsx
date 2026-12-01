import Link from "next/link";
import Logo from "@/components/Logo";
export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <Logo size={64} />
      <h1 className="mt-4 font-tamil text-2xl font-extrabold text-navy">பக்கம் கிடைக்கவில்லை</h1>
      <p className="text-slate-500">Page not found</p>
      <Link href="/" className="btn-primary mt-6">போட்டிகள் / Events</Link>
    </div>
  );
}
