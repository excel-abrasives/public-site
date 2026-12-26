import Link from "next/link";
import type { ReactNode } from "react";

import { HeroBackdrop, HeroFootNote } from "@/components/hero-backdrop";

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
    <HeroBackdrop image={image} imageAlt={imageAlt}>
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
            <div className="enter enter-delay mt-8 w-full max-w-2xl text-left">
              {aside}
            </div>
          )}

          {meta && meta.length > 0 && (
            <dl className="enter enter-delay mt-8 flex max-w-3xl flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[12px] leading-relaxed text-chalk/70 sm:gap-x-5">
              {meta.map((item) => (
                <div
                  key={item.label}
                  className="inline-flex max-w-full items-baseline gap-2 whitespace-nowrap"
                >
                  <dt className="shrink-0">{item.label}</dt>
                  <dd className="whitespace-normal font-semibold text-chalk tabular">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        <HeroFootNote />
      </div>
    </HeroBackdrop>
  );
}
