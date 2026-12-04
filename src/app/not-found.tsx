import Link from "next/link";
import Logo from "@/components/Logo";
import { T } from "@/components/T";
export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <Logo size={64} />
      <h1 className="mt-4 text-2xl font-extrabold text-navy"><T ta={<span className="font-tamil">பக்கம் கிடைக்கவில்லை</span>} en="Page not found" inline /></h1>
      <Link href="/" className="btn-primary mt-6"><T ta="போட்டிகள்" en="Events" inline /></Link>
    </div>
  );
}
