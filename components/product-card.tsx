import Image from "next/image";
import Link from "next/link";

import { categoryOf, type Product } from "@/lib/products";

import { ArrowUpRight } from "./icons";

type Props = {
  product: Product;
  priority?: boolean;
};

export function ProductCard({ product, priority = false }: Props) {
  const dark = product.imageTone === "dark";
  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex h-full flex-col border border-line bg-panel transition-[border-color,box-shadow,transform] duration-500 hover:border-signal-bright hover:shadow-[0_22px_44px_-28px_rgba(16,16,20,0.45)]"
    >
      <div
        className={`plate plate-ticks relative aspect-[4/3] w-full shrink-0 ${
          dark ? "plate--dark" : ""
        }`}
      >
        <Image
          src={product.image}
          alt={product.name}
          fill
          priority={priority}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-contain p-6 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
        />
        <span
          className={`absolute top-3 left-4 z-10 font-mono text-[9px] tracking-[0.2em] uppercase ${
            dark ? "text-white/45" : "text-ink-paper/55"
          }`}
        >
          {product.index}
        </span>
        <span
          className={`absolute top-3 right-4 z-10 font-mono text-[9px] tracking-[0.16em] uppercase ${
            dark ? "text-white/35" : "text-ink-paper/45"
          }`}
        >
          {categoryOf(product).short}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5 md:p-6">
        <div className="flex items-start justify-between gap-4">
          <h3 className="text-[17px] leading-tight font-semibold tracking-[-0.015em] text-chalk">
            {product.name}
          </h3>
          <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-mute-2 transition-all duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-signal" />
        </div>

        <p className="mt-2.5 font-mono text-[10px] tracking-[0.14em] text-signal/85 uppercase">
          {product.tagline}
        </p>

        <p className="mt-3 text-[13px] leading-relaxed text-mute">{product.summary}</p>

        <div className="mt-auto flex flex-wrap gap-x-4 gap-y-1 border-t border-line pt-4 text-[10px] text-mute-2">
          {product.facts.slice(0, 2).map((fact) => (
            <span key={fact.label} className="flex items-baseline gap-1.5">
              <span className="font-mono tracking-[0.12em] uppercase">{fact.label}</span>
              <span className="text-chalk/70">{fact.value}</span>
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
}
