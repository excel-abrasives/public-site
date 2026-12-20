import Link from "next/link";

import { ArrowRight, ArrowUpRight } from "@/components/icons";

const quickLinks = [
  { label: "Products", href: "/products" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export default function NotFound() {
  return (
    <section className="flex min-h-[70svh] items-center bg-paper">
      <div className="shell py-16 md:py-24">
        <h1 className="h1 display max-w-[18ch] text-ink">
          This page is out of <span className="mark">specification</span>.
        </h1>

        <p className="lede mt-6 max-w-lg">
          The page you were looking for does not exist, or has been replaced. The range is still
          here — start from the catalogue or get in touch.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href="/products" className="btn btn--signal">
            Browse the range
            <ArrowRight className="btn__arrow h-4 w-4" />
          </Link>
          <Link href="/" className="btn btn--outline">
            Back to home
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-12 max-w-xl border-t border-rule pt-6">
          <p className="label text-muted-2">Quick links</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {quickLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="inline-flex min-h-10 items-center rounded-chip border border-rule bg-surface px-4 text-[12px] font-semibold tracking-[0.06em] text-ink uppercase transition-colors hover:border-link hover:text-link"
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
