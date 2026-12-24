import Link from "next/link";
import type { ReactNode } from "react";

import { ArrowUpRight } from "./icons";

type Props = {
  href: string;
  children: ReactNode;
  size?: "sm" | "md";
  className?: string;
};

const sizes = {
  sm: { link: "h-11 gap-2.5 pr-1.5 pl-4", badge: "h-7 w-7", icon: "h-3.5 w-3.5" },
  md: { link: "h-12 gap-3.5 pr-2 pl-6", badge: "h-8 w-8", icon: "h-4 w-4" },
} as const;

// Signal CTA with a circular arrow badge sitting inside the button.
export function CtaButton({ href, children, size = "md", className = "" }: Props) {
  const s = sizes[size];
  return (
    <Link href={href} className={`btn btn--signal group rounded-full ${s.link} ${className}`}>
      <span>{children}</span>
      <span
        aria-hidden="true"
        className={`flex ${s.badge} shrink-0 items-center justify-center rounded-full bg-ink text-signal transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:rotate-45`}
      >
        <ArrowUpRight className={s.icon} />
      </span>
    </Link>
  );
}
