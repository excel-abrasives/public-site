import Image from "next/image";

import { partnerLogos } from "@/lib/site";

export function PartnerStrip() {
  return (
    <ul className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
      {partnerLogos.map((logo) => (
        <li
          key={logo.src}
          className="glass glass--flat flex items-center justify-center rounded-card px-2.5 py-2.5"
        >
          <Image
            src={logo.src}
            alt={logo.alt}
            width={153}
            height={79}
            sizes="(max-width: 640px) 28vw, (max-width: 1024px) 22vw, 150px"
            className="h-6 w-auto max-w-full object-contain sm:h-7"
          />
        </li>
      ))}
    </ul>
  );
}

export function PartnerWall() {
  return (
    <ul className="flex flex-wrap justify-center gap-3">
      {partnerLogos.map((logo) => (
        <li
          key={logo.src}
          className="glass glass--flat flex w-[calc(50%-0.375rem)] items-center justify-center rounded-card px-4 py-4 sm:w-[calc(33.333%-0.5rem)] lg:w-[calc(14.2857%-0.6429rem)]"
        >
          <Image
            src={logo.src}
            alt={logo.alt}
            width={153}
            height={79}
            sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 220px"
            className="h-8 w-auto max-w-[140px] object-contain"
          />
        </li>
      ))}
    </ul>
  );
}
