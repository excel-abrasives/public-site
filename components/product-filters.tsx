"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

import type { Category, ProductCard as ProductCardData } from "@/lib/api";

import { ProductCard } from "./product-card";

type Props = {
  categories: Category[];
  products: ProductCardData[];
  totalCount: number;
  categoryCounts: Record<string, number>;
  activeCategory: string;
  query: string;
};

export function ProductFilters({
  categories,
  products,
  totalCount,
  categoryCounts,
  activeCategory,
  query: propQuery,
}: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(propQuery);
  const [lastPropQuery, setLastPropQuery] = useState(propQuery);
  const [isPending, startTransition] = useTransition();
  const suppressSearch = useRef(false);

  if (lastPropQuery !== propQuery) {
    setLastPropQuery(propQuery);
    setQuery(propQuery);
  }

  // Debounced URL sync for the search box.
  useEffect(() => {
    if (suppressSearch.current) {
      suppressSearch.current = false;
      return;
    }
    if (query === propQuery) return;
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      const trimmed = query.trim();
      if (trimmed) {
        // Searching covers the whole catalogue, matching the original UX.
        params.delete("category");
        params.set("q", trimmed);
      } else {
        params.delete("q");
      }
      const qs = params.toString();
      startTransition(() => {
        router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
      });
    }, 300);
    return () => window.clearTimeout(timer);
  }, [query, propQuery, searchParams, pathname, router]);

  function selectCategory(slug: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (slug === "all") params.delete("category");
    else params.set("category", slug);
    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    });
  }

  function resetFilters() {
    suppressSearch.current = true;
    setQuery("");
    startTransition(() => {
      router.push(pathname, { scroll: false });
    });
  }

  const filters = [
    { id: "all", label: "All families", count: totalCount },
    ...categories.map((category) => ({
      id: category.slug,
      label: category.short,
      count: categoryCounts[category.slug] ?? 0,
    })),
  ];

  return (
    <div>
      {categories.map((category) => (
        <span
          key={category.id}
          id={category.slug}
          aria-hidden
          className="block h-0 scroll-mt-28"
        />
      ))}
      <div className="flex flex-col gap-5 border-y border-line py-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1">
          {filters.map((filter) => {
            const isActive =
              filter.id === "all" ? activeCategory === "all" : activeCategory === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                onClick={() => selectCategory(filter.id)}
                aria-pressed={isActive}
                className={`flex h-10 shrink-0 items-center gap-2 border px-4 font-mono text-[10.5px] tracking-[0.16em] uppercase transition-colors duration-300 ${
                  isActive
                    ? "border-signal bg-signal text-ink"
                    : "border-line text-mute hover:border-chalk/40 hover:text-chalk"
                }`}
              >
                {filter.label}
                <span className={`text-[10px] ${isActive ? "text-ink/60" : "text-mute-2"}`}>
                  {String(filter.count).padStart(2, "0")}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <label htmlFor="product-search" className="sr-only">
            Search product families
          </label>
          <input
            id="product-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search families…"
            className="h-10 w-full border border-line bg-transparent px-4 font-mono text-[11px] tracking-[0.06em] text-chalk transition-colors placeholder:text-mute-2 focus:border-signal focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <p
        aria-live="polite"
        className="mt-4 font-mono text-[10px] tracking-[0.18em] text-mute-2 uppercase"
      >
        Showing {String(products.length).padStart(2, "0")} of {totalCount} families
        {isPending ? " · updating" : ""}
      </p>

      {products.length === 0 ? (
        <div className="mt-10 border border-line bg-panel/40 px-6 py-16 text-center">
          <p className="text-[15px] text-chalk">No family matches that search.</p>
          <p className="mt-2 text-[13px] text-mute">
            Try &ldquo;honing&rdquo;, &ldquo;diamond&rdquo; or &ldquo;wheel&rdquo; — or tell us
            what you are grinding and we will specify it.
          </p>
          <button type="button" onClick={resetFilters} className="btn btn--ghost mt-6 h-11">
            Reset filters
          </button>
        </div>
      ) : (
        <div
          className={`mt-6 grid gap-5 transition-opacity duration-200 sm:grid-cols-2 xl:grid-cols-3 ${
            isPending ? "opacity-60" : ""
          }`}
        >
          {products.map((product, index) => (
            <ProductCard key={product.slug} product={product} priority={index < 3} />
          ))}
        </div>
      )}
    </div>
  );
}
