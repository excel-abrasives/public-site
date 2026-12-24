import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { ApiErrorState, ApiLoading } from "@/components/api-error";
import { CtaBand } from "@/components/cta-band";
import { ArrowUpRight, Check } from "@/components/icons";
import { PageHero } from "@/components/page-hero";
import { ProductFilters } from "@/components/product-filters";
import { ScribbleMark } from "@/components/scribble-mark";
import type { Category } from "@/lib/api";
import { getAllProducts, getCategories, getProducts } from "@/lib/api";

export async function generateMetadata(): Promise<Metadata> {
  const result = await getAllProducts();
  const fallback =
    "Abrasive families from Excel Abrasives: single pass honing tools, finish stones, CBN and diamond wheels, mounted points, grinding wheels, cutting wheels, DCD wheels, non-woven wheels, flap discs, Velcro and PSA discs, diamond cutters, polishing sticks and segments.";
  const description =
    result.ok && result.data.length > 0
      ? `${result.data.length} abrasive families from Excel Abrasives: ${result.data
          .map((product) => product.name)
          .join(", ")}.`
      : fallback;
  return {
    title: "Products",
    description,
    alternates: { canonical: "/products" },
  };
}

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
    return <ApiErrorState message={result.message} />;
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
        title={
          <>
            Every family, specified to the <ScribbleMark>application</ScribbleMark>.
          </>
        }
        body="Not a stock list. Each family is a set of variables — grain, grit, hardness, bond, geometry, mounting — that we resolve against your part, your machine and your finish target."
        image="/images/sections/diamond-tooling.jpg"
        imageAlt="Diamond and CBN tooling — cup wheels, profile wheels, cutters and core drills on a dark surface"
        meta={[
          {
            label: "Product families",
            value: productsResult.ok ? String(allProducts.length) : "—",
          },
          { label: "Disciplines", value: categories.length > 0 ? categories.map((category) => category.short).join(" · ") : "—" },
          { label: "Custom builds", value: "To drawing" },
        ]}
      />

      {catalogueError ? (
        <section className="border-b border-rule bg-paper">
          <div className="shell py-14 md:py-20">
            <ApiErrorState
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
          <section className="border-b border-rule bg-paper">
            <div className="shell py-8 md:py-12">
              <h2 className="sr-only">Catalogue</h2>
              <Suspense
                fallback={
                  <div className="py-2">
                    <ApiLoading label="Loading products…" />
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

          <section className="border-b border-rule bg-surface">
            <div className="shell py-14 md:py-20">
              <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
                <div className="lg:col-span-4">
                  <h2 className="h2 display max-w-[18ch] text-ink">
                    Three questions before the first sample.
                  </h2>
                  <p className="body-copy mt-5 max-w-sm">
                    Most grinding problems are specification problems. Answer these and the
                    shortlist usually writes itself.
                  </p>
                  <Link href="/contact" className="link-action mt-6">
                    Ask our engineers
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="lg:col-span-8">
                  <ol className="border-t border-rule">
                    {guides.map((guide) => (
                      <li
                        key={guide.title}
                        className="grid gap-x-8 gap-y-1.5 border-b border-rule py-5 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)]"
                      >
                        <h3 className="text-[17px] leading-snug font-bold tracking-[-0.012em] text-ink [font-stretch:106%]">
                          {guide.title}
                        </h3>
                        <p className="max-w-lg text-[14px] leading-relaxed text-muted">
                          {guide.body}
                        </p>
                      </li>
                    ))}
                  </ol>

                  <div className="mt-8 grid gap-3 sm:grid-cols-3">
                    {categories.map((category) => (
                      <Link
                        key={category.id}
                        href={`/products?category=${category.slug}`}
                        className="group flex min-h-12 items-center justify-between gap-3 rounded-full border border-rule bg-surface px-5 py-2.5 text-[13px] font-semibold text-ink transition-colors hover:border-link hover:text-link"
                      >
                        <span>{category.name}</span>
                        <span className="flex items-center gap-2 text-[12px] font-medium text-muted">
                          <span className="font-mono tabular">
                            {categoryCounts[category.slug] ?? 0}
                          </span>
                          <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </span>
                      </Link>
                    ))}
                  </div>

                  <ul className="mt-8 grid gap-x-8 gap-y-2.5 sm:grid-cols-2">
                    {[
                      "Custom grain and bond formulations",
                      "Mounted or unmounted, to drawing",
                      "Trial samples before production",
                      "Batch traceability on every dispatch",
                    ].map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-[14px] leading-relaxed text-muted"
                      >
                        <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-link" />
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
        title="The custom build is usually the answer."
        body="A large share of what leaves our plant is not a catalogue item. Send the drawing, the material and the failure you are trying to fix."
      />
    </>
  );
}
