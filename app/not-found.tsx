import Link from "next/link";

import { CtaButton } from "@/components/cta-button";
import { HeroBackdrop, HeroFootNote } from "@/components/hero-backdrop";
import { ScribbleMark } from "@/components/scribble-mark";

const quickLinks = [
  { label: "Products", href: "/products" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export default function NotFound() {
  return (
    <HeroBackdrop
      image="/images/sections/hero-sparks.jpg"
      imageAlt="Sparks streaming from a grinding wheel in a dark workshop"
    >
      <div className="shell flex flex-1 flex-col pt-[72px] md:pt-[76px]">
        <div className="flex flex-1 flex-col items-center justify-center py-10 text-center md:py-14">
          <h1 className="h1 display enter max-w-4xl text-balance text-chalk">
            This page is out of <ScribbleMark>specification</ScribbleMark>.
          </h1>

          <p className="lede enter enter-delay mt-6 max-w-2xl text-balance text-chalk/80">
            The page you were looking for does not exist, or has been replaced. The range is
            still here — start from the catalogue or get in touch.
          </p>

          <div className="enter enter-delay mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-7">
            <CtaButton href="/products">Browse the range</CtaButton>
            <Link href="/" className="link-action link-action--on-dark">
              Back to home
            </Link>
          </div>

          <div className="enter enter-delay mt-10 w-full max-w-md border-t border-chalk/15 pt-6">
            <p className="label text-chalk/60">Quick links</p>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {quickLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="glass glass--dark inline-flex min-h-11 items-center rounded-full px-4 text-[12px] font-semibold tracking-[0.06em] text-chalk uppercase transition-colors hover:border-chalk/40 hover:bg-chalk/15"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        <HeroFootNote />
      </div>
    </HeroBackdrop>
  );
}
