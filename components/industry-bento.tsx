import Image from "next/image";
import Link from "next/link";

export type BentoIndustry = {
  slug: string;
  name: string;
  description: string;
  image: string;
  products: { slug: string; name: string }[];
};

type Props = {
  items: BentoIndustry[];
  variant?: "page" | "home";
};

// 4-column mosaic: 2x2 hero, wide + square pairs, tall tile, full-width close.
const spans = [
  "sm:col-span-2 lg:col-span-2 lg:row-span-2",
  "sm:col-span-2 lg:col-span-2",
  "",
  "",
  "lg:col-span-1 lg:row-span-2",
  "sm:col-span-2 lg:col-span-2",
  "",
  "",
  "sm:col-span-2 lg:col-span-2",
  "sm:col-span-2 lg:col-span-4",
];

const variants = {
  page: "grid-cols-1 auto-rows-[230px] sm:grid-cols-2 sm:auto-rows-[210px] lg:grid-cols-4 lg:auto-rows-[200px]",
  home: "grid-cols-1 auto-rows-[230px] sm:grid-cols-2 sm:auto-rows-[200px] lg:grid-cols-4 lg:auto-rows-[clamp(112px,12.5vh,140px)]",
} as const;

export function IndustryBento({ items, variant = "page" }: Props) {
  const home = variant === "home";
  return (
    <div className={`grid grid-flow-dense gap-3 ${variants[variant]}`}>
      {items.map((industry, index) => (
        <article
          key={industry.slug}
          id={industry.slug}
          tabIndex={0}
          className={`bento-tile group relative isolate scroll-mt-28 overflow-hidden rounded-card border border-white/20 bg-ink-2 text-chalk [--focus-ring:var(--color-signal)] transition-[border-color,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-2 focus-visible:outline-offset-2 hover:border-white/45 focus-visible:border-white/45 ${spans[index % spans.length]}`}
        >
          <Image
            src={industry.image}
            alt={industry.name}
            fill
            sizes={home ? "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"}
            className="object-cover transition-transform duration-[450ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05] group-focus-within:scale-[1.05]"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-linear-to-t from-ink-2 via-ink-2/90 to-ink-2/35 transition-[background-color,opacity] duration-400 group-hover:from-ink-2 group-hover:via-ink-2/95 group-hover:to-ink-2/45 group-focus-within:from-ink-2 group-focus-within:via-ink-2/95 group-focus-within:to-ink-2/45"
          />

          <div className="relative flex h-full flex-col justify-end p-4 md:p-5">
            <h2
              className={`display-logo leading-none text-chalk ${
                home ? "text-[clamp(0.98rem,1.4vw,1.28rem)]" : "text-[clamp(1.1rem,1.6vw,1.55rem)]"
              }`}
            >
              {industry.name}
            </h2>

            {/* Desktop: reveal description + real product links on hover/focus.
                Mobile/touch: content stays visible with no hover dependency. */}
            <div className="bento-reveal mt-2 lg:mt-0 lg:max-h-0 lg:translate-y-3 lg:overflow-hidden lg:opacity-0 lg:transition-[max-height,opacity,transform] lg:duration-[420ms] lg:ease-[cubic-bezier(0.16,1,0.3,1)] lg:group-hover:mt-2 lg:group-hover:max-h-[240px] lg:group-hover:translate-y-0 lg:group-hover:opacity-100 lg:group-focus-within:mt-2 lg:group-focus-within:max-h-[240px] lg:group-focus-within:translate-y-0 lg:group-focus-within:opacity-100">
              <p
                className={`text-chalk/85 ${
                  home ? "text-[12px] leading-snug" : "text-[13px] leading-snug"
                }`}
              >
                {industry.description}
              </p>
              {industry.products.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {industry.products.map((product) => (
                    <Link
                      key={product.slug}
                      href={`/products/${product.slug}`}
                      className={`inline-flex items-center rounded-full border border-white/30 bg-ink-2/80 text-chalk backdrop-blur-sm transition-colors hover:border-signal hover:bg-signal hover:text-ink ${
                        home
                          ? "min-h-7 px-2.5 text-[10px] font-semibold tracking-[0.04em] uppercase"
                          : "min-h-8 px-3 text-[10.5px] font-semibold tracking-[0.05em] uppercase"
                      }`}
                    >
                      {product.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
