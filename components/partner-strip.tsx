import Image from "next/image";

import { partnerLogos } from "@/lib/site";

export function PartnerStrip() {
  return (
    <ul className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
      {partnerLogos.map((logo) => (
        <li
          key={logo.src}
          className="flex items-center justify-center rounded-card border border-rule bg-surface px-2.5 py-3"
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
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {partnerLogos.map((logo) => (
        <li
          key={logo.src}
          className="flex items-center justify-center rounded-card border border-rule bg-surface px-4 py-4"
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
