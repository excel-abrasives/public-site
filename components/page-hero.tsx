import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { founded } from "@/lib/site";

type Props = {
  title: ReactNode;
  body?: string;
  meta?: { label: string; value: string }[];
  aside?: ReactNode;
  breadcrumb?: { label: string; href: string }[];
  image?: string;
  imageAlt?: string;
};

const DEFAULT_IMAGE = "/images/sections/grinding-sparks.jpg";
const DEFAULT_IMAGE_ALT = "A grinding wheel throwing sparks across a dark workshop floor";

export function PageHero({
  title,
  body,
  meta,
  aside,
  breadcrumb,
  image = DEFAULT_IMAGE,
  imageAlt = DEFAULT_IMAGE_ALT,
}: Props) {
  return (
    <section className="on-dark relative isolate -mt-[72px] flex min-h-[100svh] flex-col overflow-hidden bg-black text-chalk md:-mt-[76px]">
      <div className="absolute inset-0 -z-10">
        <Image
          src={image}
          alt={imageAlt}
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
          {breadcrumb && (
            <nav aria-label="Breadcrumb" className="enter mb-6">
              <ol className="flex flex-wrap items-center justify-center gap-2 text-[12px] text-chalk/60">
                {breadcrumb.map((item, index) => (
                  <li key={`${item.href}-${index}`} className="flex items-center gap-2">
                    {index > 0 && (
                      <span aria-hidden className="text-chalk/30">
                        /
                      </span>
                    )}
                    <Link
                      href={item.href}
                      aria-current={index === breadcrumb.length - 1 ? "page" : undefined}
                      className="underline decoration-transparent underline-offset-4 transition-colors hover:text-chalk hover:decoration-current"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ol>
            </nav>
          )}

          <h1 className="h1 display enter max-w-5xl text-balance text-chalk">{title}</h1>

          {body && (
            <p className="lede enter enter-delay mt-6 max-w-2xl text-balance text-chalk/80">
              {body}
            </p>
          )}

          {aside && (
            <div className="enter enter-delay mt-8 w-full max-w-2xl text-left [--focus-ring:var(--color-link)]">
              {aside}
            </div>
          )}

          {meta && meta.length > 0 && (
            <dl className="enter enter-delay mt-8 flex max-w-3xl flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-[12px] leading-relaxed text-chalk/70">
              {meta.map((item, index) => (
                <div key={item.label} className="flex items-baseline gap-2">
                  {index > 0 && (
                    <span aria-hidden className="text-chalk/30">
                      &middot;
                    </span>
                  )}
                  <dt>{item.label}</dt>
                  <dd className="font-semibold text-chalk tabular">{item.value}</dd>
                </div>
              ))}
            </dl>
          )}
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
