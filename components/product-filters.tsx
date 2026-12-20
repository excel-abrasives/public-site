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
      <div className="flex flex-col gap-4 border-y border-rule py-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-0.5">
          {filters.map((filter) => {
            const isActive =
              filter.id === "all" ? activeCategory === "all" : activeCategory === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                onClick={() => selectCategory(filter.id)}
                aria-pressed={isActive}
                className={`flex h-10 shrink-0 items-center gap-2 rounded-chip border px-3.5 text-[12px] font-semibold tracking-[0.06em] uppercase transition-colors duration-200 ${
                  isActive
                    ? "border-ink/15 bg-signal text-ink"
                    : "border-rule bg-surface text-muted hover:border-ink/35 hover:text-ink"
                }`}
              >
                {filter.label}
                <span
                  className={`font-mono text-[11px] font-medium tabular ${
                    isActive ? "text-ink/70" : "text-muted-2"
                  }`}
                >
                  {filter.count}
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
            className="h-10 w-full rounded-chip border border-rule bg-surface px-3.5 text-[14px] text-ink transition-colors placeholder:text-muted-2 focus:border-link"
          />
        </div>
      </div>

      <p aria-live="polite" className="mt-4 text-[12px] text-muted">
        Showing <span className="font-mono font-medium tabular">{products.length}</span> of{" "}
        <span className="font-mono font-medium tabular">{totalCount}</span> families
        {isPending ? " · updating" : ""}
      </p>

      {products.length === 0 ? (
        <div className="mt-8 rounded-card border border-rule bg-surface px-6 py-14 text-center">
          <p className="text-[17px] font-bold text-ink">No family matches that search.</p>
          <p className="mx-auto mt-2 max-w-md text-[14px] leading-relaxed text-muted">
            Try &ldquo;honing&rdquo;, &ldquo;diamond&rdquo; or &ldquo;wheel&rdquo; — or tell
            us what you are grinding and we will specify it.
          </p>
          <button type="button" onClick={resetFilters} className="btn btn--outline mt-6 h-11">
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
