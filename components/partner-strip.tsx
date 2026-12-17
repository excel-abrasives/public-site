import Image from "next/image";

import { partnerLogos } from "@/lib/site";

import { Marquee } from "./marquee";

/**
 * Client logos are opaque white-background files, so they sit on a white
 * strip inside the paper bands. The strip is what makes the whites line up.
 */
export function PartnerStrip({ duration = 72 }: { duration?: number }) {
  return (
    <div className="relative bg-white py-5">
      <Marquee duration={duration} fade={false}>
        {partnerLogos.map((logo) => (
          <div key={logo.src} className="mr-10 flex shrink-0 items-center md:mr-14">
            <Image
              src={logo.src}
              alt={logo.alt}
              width={153}
              height={79}
              sizes="153px"
              className="h-7 w-auto max-w-[124px] object-contain opacity-80 contrast-125 md:h-8 md:max-w-[140px]"
            />
          </div>
        ))}
      </Marquee>
      <div
        className="pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-white to-transparent"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-white to-transparent"
        aria-hidden
      />
    </div>
  );
}
