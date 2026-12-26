import Image from "next/image";
import Link from "next/link";

import type { Industry, ProductCard } from "@/lib/api";

type BentoIndustry = {
  slug: string;
  name: string;
  description: string;
  image: string;
  products: { slug: string; name: string }[];
};

export function toBentoItems(
  industries: Industry[],
  products: ProductCard[],
): BentoIndustry[] {
  const productBySlug = new Map(products.map((product) => [product.slug, product]));
  return industries.map((industry) => ({
    slug: industry.slug,
    name: industry.name,
    description: industry.description,
    image: industry.image,
    products: industry.productSlugs.flatMap((slug) => {
      const product = productBySlug.get(slug);
      return product ? [{ slug: product.slug, name: product.name }] : [];
    }),
  }));
}

type Props = {
  items: BentoIndustry[];
  variant?: "page" | "home";
};

// 4-column desktop mosaic: 10 tiles over 3 even rows. The two industries with
// three product chips (automotive, metal fabrication) get the wide 2-column
// slots so every square tile carries at most two chips and the hover reveal
// stays compact. Tablet uses 2 columns with the wide tiles spanning the row;
// mobile is a single column.
const spans = [
  "sm:col-span-2 lg:col-span-2",
  "",
  "",
  "",
  "",
  "",
  "",
  "sm:col-span-2 lg:col-span-2",
  "",
  "",
];

const variants = {
  page: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 lg:auto-rows-[minmax(272px,auto)]",
  home: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 lg:auto-rows-[minmax(248px,auto)]",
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
          className={`bento-tile group relative isolate flex min-h-[228px] flex-col scroll-mt-28 overflow-hidden rounded-card bg-ink-2 text-chalk [--focus-ring:var(--color-signal)] after:pointer-events-none after:absolute after:inset-0 after:rounded-card after:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)] focus-visible:outline-2 focus-visible:outline-offset-2 lg:min-h-0 ${
            spans[index] ?? ""
          }`}
        >
          <Image
            src={industry.image}
            alt={industry.name}
            fill
            sizes="(max-width: 1023px) 100vw, 50vw"
            className="object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04] group-focus-within:scale-[1.04]"
          />
          {/* Bottom scrim keeps the title legible over the photo; it stays
              transparent across the top so the upper image remains clean. */}
          <div
            aria-hidden
            className="absolute inset-0 bg-linear-to-t from-ink-2/95 via-ink-2/55 via-[58%] to-transparent to-[82%]"
          />

          <div className="relative flex flex-1 flex-col justify-end p-4 md:p-5 lg:p-2">
            <h2
              className={`display-logo px-0 leading-none text-chalk lg:px-2 lg:pb-1 ${
                home
                  ? "text-[clamp(0.98rem,1.4vw,1.28rem)]"
                  : "text-[clamp(1.1rem,1.6vw,1.55rem)]"
              }`}
            >
              {industry.name}
            </h2>

            {/* Desktop: reveal a compact bottom block (description clamped to two
                lines + all product links) on hover/focus, covering at most the
                lower half of the tile with no blur over the image. Mobile/touch:
                content stays visible in flow with no hover dependency. */}
            <div className="bento-reveal lg:max-h-0 lg:translate-y-3 lg:overflow-hidden lg:opacity-0 lg:transition-[max-height,opacity,transform] lg:duration-[420ms] lg:ease-[cubic-bezier(0.16,1,0.3,1)] lg:group-hover:max-h-[200px] lg:group-hover:translate-y-0 lg:group-hover:opacity-100 lg:group-focus-within:max-h-[200px] lg:group-focus-within:translate-y-0 lg:group-focus-within:opacity-100">
              <div className="mt-2 rounded-[8px] bg-ink-2/85 p-2">
                <p
                  className={`line-clamp-2 text-chalk/90 ${
                    home ? "text-[11px] leading-[1.35]" : "text-[12px] leading-[1.38]"
                  }`}
                >
                  {industry.description}
                </p>
                {industry.products.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {industry.products.map((product) => (
                      <Link
                        key={product.slug}
                        href={`/products/${product.slug}`}
                        className="inline-flex min-h-8 items-center rounded-full border border-white/30 bg-ink-2/70 px-2.5 text-[11px] leading-none font-semibold tracking-[0.03em] text-chalk uppercase transition-colors hover:border-signal hover:bg-signal hover:text-ink focus-visible:border-signal focus-visible:bg-signal focus-visible:text-ink lg:min-h-7"
                      >
                        {product.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
