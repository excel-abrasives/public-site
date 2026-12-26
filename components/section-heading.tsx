import Link from "next/link";
import type { ReactNode } from "react";

import { ArrowUpRight } from "./icons";

type Props = {
  title: ReactNode;
  body?: string;
  link?: { label: string; href: string };
  tone?: "light" | "dark";
  className?: string;
};

export function SectionHeading({
  title,
  body,
  link,
  tone = "light",
  className = "",
}: Props) {
  const dark = tone === "dark";
  return (
    <div
      className={`flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between ${className}`}
    >
      <div className="max-w-6xl">
        <h2 className={`h2 display-logo ${dark ? "text-chalk" : "text-ink"}`}>{title}</h2>
        {body && (
          <p
            className={`lede mt-5 max-w-xl ${dark ? "text-chalk/80" : "text-muted"}`}
          >
            {body}
          </p>
        )}
      </div>
      {link && (
        <Link
          href={link.href}
          className={`link-action shrink-0 ${dark ? "link-action--on-dark" : ""}`}
        >
          {link.label}
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      )}
    </div>
  );
}
