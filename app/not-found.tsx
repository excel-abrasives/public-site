import Link from "next/link";

import { ArrowRight, ArrowUpRight } from "@/components/icons";

const quickLinks = [
  { label: "Products", href: "/products" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export default function NotFound() {
  return (
    <section className="relative isolate flex min-h-[80svh] items-center overflow-hidden bg-ink pt-[72px] md:pt-[84px]">
      <div className="absolute inset-0 grid-bg opacity-40" aria-hidden />
      <div className="shell relative py-20">
        <p className="eyebrow flex items-center gap-3">
          <span className="flex h-1.5 w-1.5 bg-signal" aria-hidden />
          Error 404
        </p>

        <h1 className="h1 display mt-6 max-w-[18ch] text-chalk">
          This page is out of <span className="text-signal">specification</span>.
        </h1>

        <p className="lede mt-6 max-w-lg">
          The page you were looking for does not exist, or has been replaced. The range is still
          here — start from the catalogue or get in touch.
        </p>

        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
          <Link href="/products" className="btn btn--signal">
            Browse the range
            <ArrowRight className="btn__arrow h-4 w-4" />
          </Link>
          <Link href="/" className="btn btn--ghost">
            Back to home
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-14 border-t border-line pt-6">
          <p className="eyebrow">Quick links</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {quickLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="border border-line px-3 py-2 font-mono text-[10px] tracking-[0.12em] text-mute uppercase transition-colors hover:border-signal/50 hover:text-chalk"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
