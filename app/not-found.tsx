import Image from "next/image";
import Link from "next/link";

import { CtaButton } from "@/components/cta-button";
import { ScribbleMark } from "@/components/scribble-mark";
import { founded } from "@/lib/site";

const quickLinks = [
  { label: "Products", href: "/products" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export default function NotFound() {
  return (
    <section className="on-dark relative isolate -mt-[72px] flex min-h-[100svh] flex-col overflow-hidden bg-black text-chalk md:-mt-[76px]">
      <div className="absolute inset-0 -z-10">
        <Image
          src="/images/sections/hero-sparks.jpg"
          alt="Sparks streaming from a grinding wheel in a dark workshop"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div aria-hidden className="absolute inset-0 bg-black/70" />
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.05)_10%,rgba(0,0,0,0.78)_70%,rgba(0,0,0,0.95)_100%)]"
        />
        <div aria-hidden className="absolute inset-0 bg-linear-to-b from-black/85 via-black/10 to-black" />
      </div>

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
                  className="inline-flex min-h-10 items-center rounded-full border border-chalk/20 bg-chalk/10 px-4 text-[12px] font-semibold tracking-[0.06em] text-chalk uppercase transition-colors hover:border-chalk/40 hover:bg-chalk/20"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="pb-7 md:pb-9">
          <div className="flex items-center justify-center gap-4">
            <span aria-hidden className="h-px min-w-4 flex-1 bg-chalk/20" />
            <p className="text-center text-[12px] leading-relaxed font-medium text-chalk/75">
              Precision abrasives since{" "}
              <span className="font-semibold text-chalk tabular">{founded}</span>.
            </p>
            <span aria-hidden className="h-px min-w-4 flex-1 bg-chalk/20" />
          </div>
        </div>
      </div>
    </section>
  );
}
