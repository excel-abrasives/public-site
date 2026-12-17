import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { ApiErrorState, ApiLoading } from "@/components/api-error";
import { CtaBand } from "@/components/cta-band";
import { ArrowUpRight, Check } from "@/components/icons";
import { PageHero } from "@/components/page-hero";
import { ProductFilters } from "@/components/product-filters";
import type { Category } from "@/lib/api";
import { getAllProducts, getCategories, getProducts } from "@/lib/api";

export const metadata: Metadata = {
  title: "Products",
  description:
    "Thirteen abrasive families from Excel Abrasives: single pass honing tools, finish stones, CBN and diamond wheels, mounted points, grinding wheels, cutting wheels, DCD wheels, non-woven wheels, flap discs, Velcro and PSA discs, diamond cutters, polishing sticks and segments.",
  alternates: { canonical: "/products" },
};

const guides = [
  {
    title: "Start with the material",
    body: "Ferrous, non-ferrous, carbide, stone, glass or wood — the workpiece rules out half the catalogue before you open it.",
  },
  {
    title: "Then the operation",
    body: "Bore finishing, form grinding, cut-off, weld blending or polish. The operation sets the geometry and the bond.",
  },
  {
    title: "Then the finish",
    body: "Target Ra, tolerance and cycle time decide grain and grit. That is the point where a standard tool stops being enough.",
  },
];

async function CatalogueBrowser({
  searchParams,
  categories,
  totalCount,
  categoryCounts,
}: {
  searchParams: PageProps<"/products">["searchParams"];
  categories: Category[];
  totalCount: number;
  categoryCounts: Record<string, number>;
}) {
  const params = await searchParams;
  const rawCategory = typeof params.category === "string" ? params.category : "";
  const activeCategory =
    rawCategory && categories.some((category) => category.slug === rawCategory)
      ? rawCategory
      : "all";
  const query = typeof params.q === "string" ? params.q.trim() : "";

  const result = await getProducts({
    category: activeCategory === "all" ? undefined : activeCategory,
    q: query || undefined,
  });

  if (!result.ok) {
    return <ApiErrorState tone="paper" message={result.message} />;
  }

  return (
    <ProductFilters
      categories={categories}
      products={result.data}
      totalCount={totalCount}
      categoryCounts={categoryCounts}
      activeCategory={activeCategory}
      query={query}
    />
  );
}

export default async function ProductsPage(props: PageProps<"/products">) {
  const [categoriesResult, productsResult] = await Promise.all([
    getCategories(),
    getAllProducts(),
  ]);

  const catalogueError = !categoriesResult.ok || !productsResult.ok;
  const categories = categoriesResult.ok ? categoriesResult.data : [];
  const allProducts = productsResult.ok ? productsResult.data : [];

  const categoryCounts = Object.fromEntries(
    categories.map((category) => [
      category.slug,
      allProducts.filter((product) => product.category.slug === category.slug).length,
    ]),
  );

  return (
    <>
      <PageHero
        eyebrow={
          productsResult.ok
            ? `Catalogue — ${allProducts.length} product families`
            : "Catalogue"
        }
        title={
          <>
            Every family, specified to the{" "}
            <span className="text-signal">application</span>.
          </>
        }
        body="Not a stock list. Each family is a set of variables — grain, grit, hardness, bond, geometry, mounting — that we resolve against your part, your machine and your finish target."
        meta={[
          {
            label: "Product families",
            value: productsResult.ok ? String(allProducts.length) : "—",
          },
          { label: "Disciplines", value: "Precision · Cutting · Finishing" },
          { label: "Custom builds", value: "To drawing" },
          { label: "Manufactured in", value: "Faridabad, India" },
        ]}
      />

      {catalogueError ? (
        <section className="band-paper relative border-b border-line">
          <div className="shell py-16 md:py-24">
            <ApiErrorState
              tone="paper"
              message={
                !categoriesResult.ok
                  ? categoriesResult.message
                  : productsResult.ok
                    ? undefined
                    : productsResult.message
              }
            />
          </div>
        </section>
      ) : (
        <>
          <section className="band-paper relative border-b border-line">
            <div className="shell py-10 md:py-14">
              <Suspense
                fallback={
                  <div className="py-4">
                    <ApiLoading tone="paper" label="Loading products…" />
                  </div>
                }
              >
                <CatalogueBrowser
                  searchParams={props.searchParams}
                  categories={categories}
                  totalCount={allProducts.length}
                  categoryCounts={categoryCounts}
                />
              </Suspense>
            </div>
          </section>

          <section className="band-paper-2 relative border-b border-line">
            <div className="shell py-16 md:py-24">
              <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
                <div className="lg:col-span-4">
                  <p className="eyebrow flex items-center gap-3">
                    <span className="text-signal">Guide</span>
                    <span className="h-px w-8 bg-line" aria-hidden />
                    Choosing a specification
                  </p>
                  <h2 className="h2 display mt-5 max-w-[18ch] text-chalk">
                    Three questions before the first sample.
                  </h2>
                  <p className="body-copy mt-5 max-w-sm">
                    Most grinding problems are specification problems. Answer these and the
                    shortlist usually writes itself.
                  </p>
                  <Link
                    href="/contact"
                    className="mt-7 inline-flex items-center gap-2 font-mono text-[10.5px] tracking-[0.18em] text-signal uppercase"
                  >
                    Ask our engineers
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="lg:col-span-8">
                  <ol className="grid gap-px border border-line bg-line sm:grid-cols-3">
                    {guides.map((guide, index) => (
                      <li key={guide.title} className="bg-panel p-6">
                        <span className="font-mono text-[10px] tracking-[0.16em] text-signal">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <h3 className="mt-4 text-[15px] font-semibold text-chalk">
                          {guide.title}
                        </h3>
                        <p className="mt-2.5 text-[12.5px] leading-relaxed text-mute">
                          {guide.body}
                        </p>
                      </li>
                    ))}
                  </ol>

                  <div className="mt-8 grid gap-5 sm:grid-cols-3">
                    {categories.map((category) => (
                      <div key={category.id} className="border-t border-line pt-4">
                        <p className="font-mono text-[9.5px] tracking-[0.16em] text-mute-2 uppercase">
                          {String(category.sortIndex + 1).padStart(2, "0")} /{" "}
                          {String(categoryCounts[category.slug] ?? 0).padStart(2, "0")}
                        </p>
                        <Link
                          href={`/products?category=${category.slug}`}
                          className="mt-2 inline-flex items-center gap-1.5 text-[13.5px] text-chalk transition-colors hover:text-signal"
                        >
                          {category.name}
                          <ArrowUpRight className="h-3 w-3" />
                        </Link>
                      </div>
                    ))}
                  </div>

                  <ul className="mt-8 grid gap-x-8 gap-y-2 sm:grid-cols-2">
                    {[
                      "Custom grain and bond formulations",
                      "Mounted or unmounted, to drawing",
                      "Trial samples before production",
                      "Batch traceability on every dispatch",
                    ].map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-[13px] leading-relaxed text-mute"
                      >
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-signal" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </section>
        </>
      )}

      <CtaBand
        eyebrow="Cannot find it in the catalogue?"
        title="The custom build is usually the answer."
        body="A large share of what leaves our plant is not a catalogue item. Send the drawing, the material and the failure you are trying to fix."
      />
    </>
  );
}
