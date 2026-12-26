import Image from "next/image";
import type { ReactNode } from "react";

import { founded } from "@/lib/site";

type HeroBackdropProps = {
  image: string;
  imageAlt: string;
  scrimClassName?: string;
  vignetteClassName?: string;
  children: ReactNode;
};

const DEFAULT_SCRIM = "absolute inset-0 bg-black/70";
const DEFAULT_VIGNETTE =
  "absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.05)_10%,rgba(0,0,0,0.78)_70%,rgba(0,0,0,0.95)_100%)]";

export function HeroBackdrop({
  image,
  imageAlt,
  scrimClassName = DEFAULT_SCRIM,
  vignetteClassName = DEFAULT_VIGNETTE,
  children,
}: HeroBackdropProps) {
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
        <div aria-hidden className={scrimClassName} />
        <div aria-hidden className={vignetteClassName} />
        <div aria-hidden className="absolute inset-0 bg-linear-to-b from-black/85 via-black/10 to-black" />
      </div>

      {children}
    </section>
  );
}

export function HeroFootNote() {
  return (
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
  );
}
