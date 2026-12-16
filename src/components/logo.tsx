import Link from 'next/link';
export function LogoMark({ size = 30 }: { size?: number }) {
  // Two pillars joined by an arch: a bridge between skill and opportunity.
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <rect width="32" height="32" rx="9" fill="#171A20" />
      <path d="M7 23V15.5C7 10.8 11 7.5 16 7.5s9 3.3 9 8V23" fill="none" stroke="#12A383" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M11.5 23v-6.2a4.5 4.5 0 0 1 9 0V23" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="16" cy="7.5" r="1.9" fill="#fff" />
    </svg>
  );
}
export function Logo({ href = '/', light }: { href?: string; light?: boolean }) {
  return (
    <Link href={href} className="flex items-center gap-2.5" aria-label="SkillBridge home">
      <LogoMark />
      <span className={`text-[19px] font-semibold tracking-tight ${light ? 'text-white' : 'text-ink'}`}>Skill<span className="text-brand">Bridge</span></span>
    </Link>
  );
}
