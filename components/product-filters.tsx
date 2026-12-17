"use client";

import { useEffect, useMemo, useState } from "react";

import { categories, products, type CategoryId } from "@/lib/products";

import { ProductCard } from "./product-card";

type Filter = CategoryId | "all";

const filters: { id: Filter; label: string; count: number }[] = [
  { id: "all", label: "All families", count: products.length },
  ...categories.map((category) => ({
    id: category.id as Filter,
    label: category.short,
    count: products.filter((product) => product.category === category.id).length,
  })),
];

export function ProductFilters() {
  const [active, setActive] = useState<Filter>("all");
  const [query, setQuery] = useState("");

  // Links elsewhere in the site point at /products#precision and friends, so
  // treat the hash as a category selection instead of a dead anchor.
  useEffect(() => {
    const applyHash = () => {
      const id = window.location.hash.replace("#", "");
      if (id && filters.some((filter) => filter.id === id)) {
        setActive(id as Filter);
      }
    };
    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, []);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return products.filter((product) => {
      const inCategory = active === "all" || product.category === active;
      if (!inCategory) return false;
      if (!needle) return true;
      return [product.name, product.tagline, product.summary, ...product.applications]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
  }, [active, query]);

  return (
    <div>
      {categories.map((category) => (
        <span
          key={category.id}
          id={category.id}
          aria-hidden
          className="block h-0 scroll-mt-28"
        />
      ))}
      <div className="flex flex-col gap-5 border-y border-line py-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1">
          {filters.map((filter) => {
            const isActive = active === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                onClick={() => setActive(filter.id)}
                aria-pressed={isActive}
                className={`flex h-10 shrink-0 items-center gap-2 border px-4 font-mono text-[10.5px] tracking-[0.16em] uppercase transition-colors duration-300 ${
                  isActive
                    ? "border-signal bg-signal text-ink"
                    : "border-line text-mute hover:border-chalk/40 hover:text-chalk"
                }`}
              >
                {filter.label}
                <span
                  className={`text-[9px] ${isActive ? "text-ink/60" : "text-mute-2"}`}
                >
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
            onChange={(event) => {
              // Typing searches the whole catalogue: a leftover category chip
              // would otherwise silently hide the match.
              if (event.target.value && active !== "all") setActive("all");
              setQuery(event.target.value);
            }}
            placeholder="Search applications…"
            className="h-10 w-full border border-line bg-transparent px-4 font-mono text-[11px] tracking-[0.06em] text-chalk placeholder:text-mute-2 focus:border-signal focus:outline-none"
          />
        </div>
      </div>

      <p className="mt-4 font-mono text-[10px] tracking-[0.18em] text-mute-2 uppercase">
        Showing {String(visible.length).padStart(2, "0")} of {products.length} families
      </p>

      {visible.length === 0 ? (
        <div className="mt-10 border border-line bg-panel/40 px-6 py-16 text-center">
          <p className="text-[15px] text-chalk">No family matches that search.</p>
          <p className="mt-2 text-[13px] text-mute">
            Try &ldquo;honing&rdquo;, &ldquo;stainless&rdquo; or &ldquo;granite&rdquo; — or tell us
            what you are grinding and we will specify it.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setActive("all");
            }}
            className="btn btn--ghost mt-6 h-11"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((product, index) => (
            <ProductCard key={product.slug} product={product} priority={index < 3} />
          ))}
        </div>
      )}
    </div>
  );
}
