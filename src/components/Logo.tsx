export default function Logo({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <rect width="64" height="64" rx="16" fill="#0F172A" />
      <circle cx="32" cy="32" r="21" fill="none" stroke="#F59E0B" strokeWidth="2.5" strokeDasharray="4 3" />
      <path d="M18 26c3-5 7-6 9-3 2-3 8-3 10 0 2-3 6-2 9 3-3 0-5 1-6 3l-2 9c-1 4-3 6-6 6s-5-2-6-6l-2-9c-1-2-3-3-6-3z" fill="#fff" />
      <circle cx="28" cy="31" r="1.6" fill="#0F172A" />
      <circle cx="36" cy="31" r="1.6" fill="#0F172A" />
      <path d="M17 24c-2-3-2-6 0-8M47 24c2-3 2-6 0-8" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" fill="none" />
    </svg>
  );
}
