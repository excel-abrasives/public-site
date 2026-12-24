import type { CSSProperties } from "react";

import { Plus } from "./icons";

type Props = {
  items: string[];
  className?: string;
};

function MarqueeList({ items, decorative = false }: { items: string[]; decorative?: boolean }) {
  return (
    <ul
      aria-hidden={decorative ? "true" : undefined}
      className="flex shrink-0 items-center"
    >
      {items.map((name) => (
        <li
          key={name}
          className="flex shrink-0 items-center gap-5 pr-5 md:gap-8 md:pr-8"
        >
          <span className="text-[15px] leading-none font-bold tracking-[-0.012em] text-chalk [font-stretch:108%] md:text-[17px]">
            {name}
          </span>
          <Plus className="h-3 w-3 shrink-0 text-chalk/40" />
        </li>
      ))}
    </ul>
  );
}

// CSS-only looping marquee of the industries we serve. The second list is a
// decorative duplicate for the seamless loop; screen readers get one list.
export function BrandMarquee({ items, className = "" }: Props) {
  if (items.length === 0) return null;
  const duration = `${Math.max(24, items.length * 4)}s`;

  return (
    <div className={`marquee py-1 ${className}`}>
      <div className="marquee-track" style={{ "--marquee-duration": duration } as CSSProperties}>
        <MarqueeList items={items} />
        <MarqueeList items={items} decorative />
      </div>
    </div>
  );
}
