/** Bilingual label: Tamil primary, English subtitle. */
export default function Bi({ ta, en, className = "", enClass = "", inline = false }: { ta: React.ReactNode; en: React.ReactNode; className?: string; enClass?: string; inline?: boolean }) {
  if (inline)
    return (
      <span className={className}>
        <span className="font-tamil">{ta}</span>
        <span className={`ml-1.5 font-normal opacity-70 ${enClass}`}>/ {en}</span>
      </span>
    );
  return (
    <span className={`flex flex-col leading-tight ${className}`}>
      <span className="font-tamil">{ta}</span>
      <span className={`text-[0.72em] font-normal opacity-70 ${enClass}`}>{en}</span>
    </span>
  );
}
