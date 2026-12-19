import Image from "next/image";
import Link from "next/link";

import type { ProductCard as ProductCardData } from "@/lib/api";

import { ArrowUpRight } from "./icons";

type Props = {
  product: ProductCardData;
  priority?: boolean;
};

export function ProductCard({ product, priority = false }: Props) {
  const dark = product.imageTone === "dark";
  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-card border border-rule bg-surface transition-[border-color,box-shadow] duration-300 hover:border-ink/30 hover:shadow-[0_18px_34px_-24px_rgba(18,35,46,0.45)]"
    >
      <div
        className={`relative aspect-[16/11] w-full shrink-0 border-b border-rule ${
          dark ? "bg-ink-2" : "bg-surface"
        }`}
      >
        <Image
          src={product.image}
          alt={product.name}
          fill
          priority={priority}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className={`object-contain p-5 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04] ${
            dark ? "" : "mix-blend-multiply"
          }`}
        />
      </div>

      <div className="flex flex-1 flex-col p-5 md:p-6">
        <h3 className="text-[19px] leading-tight font-bold tracking-[-0.015em] text-ink [font-stretch:106%] transition-colors group-hover:text-link-deep">
          {product.name}
        </h3>

        <p className="mt-2 text-[13.5px] leading-snug font-semibold text-signal-ink">
          {product.tagline}
        </p>

        <p className="mt-3 text-[14px] leading-relaxed text-muted">{product.summary}</p>

        <div className="mt-auto pt-5">
          <div className="flex items-center justify-between gap-3 border-t border-rule pt-4">
            <span className="label text-muted-2">{product.category.name}</span>
            <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold tracking-[0.06em] text-ink uppercase transition-colors group-hover:text-link">
              View family
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
