import Link from "next/link";
import type { ReactNode } from "react";

import { ArrowUpRight } from "./icons";

type Props = {
  index?: string;
  label: string;
  title?: ReactNode;
  body?: string;
  link?: { label: string; href: string };
  tone?: "dark" | "paper";
  className?: string;
};

export function SectionHeading({
  index,
  label,
  title,
  body,
  link,
  tone = "dark",
  className = "",
}: Props) {
  const dark = tone === "dark";
  return (
    <div className={`flex flex-col gap-6 md:flex-row md:items-end md:justify-between ${className}`}>
      <div className="max-w-2xl">
        <p className={`eyebrow flex items-center gap-3 ${dark ? "" : "text-mute-paper"}`}>
          {index && <span className={dark ? "text-signal" : "text-ink-paper"}>{index}</span>}
          <span className={`h-px w-8 ${dark ? "bg-line" : "bg-paper-line"}`} aria-hidden />
          {label}
        </p>
        {title && (
          <h2 className={`h2 display mt-5 ${dark ? "text-chalk" : "text-ink-paper"}`}>{title}</h2>
        )}
        {body && (
          <p className={`lede mt-5 max-w-xl ${dark ? "" : "text-mute-paper"}`}>{body}</p>
        )}
      </div>
      {link && (
        <Link
          href={link.href}
          className={`link-swipe shrink-0 font-mono text-[10.5px] tracking-[0.18em] uppercase ${
            dark ? "text-chalk hover:text-signal" : "text-ink-paper hover:text-ink"
          }`}
        >
          {link.label}
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      )}
    </div>
  );
}
