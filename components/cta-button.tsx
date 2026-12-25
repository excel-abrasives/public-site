import Link from "next/link";
import type { ReactNode } from "react";

import { ArrowUpRight } from "./icons";

type Props = {
  href: string;
  children: ReactNode;
  size?: "sm" | "md" | "lg";
  tone?: "signal" | "ink";
  className?: string;
};

// Concentric pill + badge (formula in globals.css):
// pill radius = height / 2; badge diameter = height − 2g; padding-right = g.
// md: h 48, radius 24, badge 32 (radius 16), g 8 ✓
// sm: h 44, radius 22, badge 32 (radius 16), g 6 ✓
// lg: h 56, radius 28, badge 40 (radius 20), g 8 ✓
// The badge carries -mr-px to cancel the 1px transparent button border, so the
// visible gap at the cap equals the gap at top/bottom (g) and padding-right = g.
const sizes = {
  sm: {
    link: "h-11 gap-2.5 rounded-[22px] pr-1.5 pl-4",
    badge: "h-8 w-8 rounded-[16px]",
    icon: "h-3.5 w-3.5",
  },
  md: {
    link: "h-12 gap-3.5 rounded-[24px] pr-2 pl-6",
    badge: "h-8 w-8 rounded-[16px]",
    icon: "h-4 w-4",
  },
  lg: {
    link: "h-14 gap-4 rounded-[28px] pr-2 pl-8 text-[13px] font-bold tracking-[0.08em]",
    badge: "h-10 w-10 rounded-[20px]",
    icon: "h-5 w-5",
  },
} as const;

const tones = {
  signal: {
    link: "btn--signal",
    badge: "bg-ink text-signal",
  },
  ink: {
    link: "btn--ink hover:-translate-y-0.5 active:translate-y-0",
    badge: "bg-signal text-ink",
  },
} as const;

// Signal (or ink, for use on signal-yellow bands) CTA with an arrow badge
// sitting inside the pill.
export function CtaButton({
  href,
  children,
  size = "md",
  tone = "signal",
  className = "",
}: Props) {
  const s = sizes[size];
  const t = tones[tone];
  return (
    <Link href={href} className={`btn ${t.link} group ${s.link} ${className}`}>
      <span>{children}</span>
      <span
        aria-hidden="true"
        className={`-mr-px flex ${s.badge} shrink-0 items-center justify-center ${t.badge} transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:rotate-45`}
      >
        <ArrowUpRight className={s.icon} />
      </span>
    </Link>
  );
}
