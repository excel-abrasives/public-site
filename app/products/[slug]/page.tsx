import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { ApiErrorState, ApiLoading } from "@/components/api-error";
import { CtaBand } from "@/components/cta-band";
import { ArrowRight, ArrowUpRight, Check } from "@/components/icons";
import { ProductCard } from "@/components/product-card";
import { SpecTable } from "@/components/spec-table";
import type { SpecGroup } from "@/lib/api";
import {
  getAllProducts,
  getProduct,
  getProducts,
  getRedirect,
  getSite,
} from "@/lib/api";
import { address, shortName } from "@/lib/site";

export const ensureStatic = "navigation";

export async function generateStaticParams() {
  const result = await getAllProducts();
  if (result.ok && result.data.length > 0) {
    return result.data.map((product) => ({ slug: product.slug }));
  }
  // Cache Components requires at least one param; unknown slugs still render
  // or 404 at request time.
  return [{ slug: "single-pass-honing-tools" }];
}

export async function generateMetadata(
  props: PageProps<"/products/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const result = await getProduct(slug);
  if (!result.ok) {
    return {
      title: result.kind === "not-found" ? "Product not found" : "Product unavailable",
      robots: { index: false, follow: false },
    };
  }

  const product = result.data;
  const description = product.seoDescription || product.summary || product.tagline;
  const title = product.seoTitle || product.name;

  return {
    title,
    description,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      type: "website",
      title: `${product.name} — ${shortName}`,
      description,
      url: `/products/${product.slug}`,
      images: [{ url: product.image, alt: product.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.name} — ${shortName}`,
      description,
      images: [product.image],
    },
  };
}

async function ProductContent({
  params,
}: Pick<PageProps<"/products/[slug]">, "params">) {
  const { slug } = await params;
  const result = await getProduct(slug);

  if (!result.ok) {
    if (result.kind === "not-found") {
      const redirectResult = await getRedirect(`/products/${slug}`);
      if (redirectResult.ok) {
        redirect(redirectResult.data.toPath);
      }
      notFound();
    }

    return (
      <>
        <section className="relative isolate border-b border-line bg-ink pt-[72px] md:pt-[84px]">
          <div className="shell py-16 md:py-24">
            <ApiErrorState
              title="Product details are unavailable."
              message={result.message}
            />
            <div className="mt-8">
              <Link href="/products" className="btn btn--ghost">
                Browse the range
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
        <CtaBand
          eyebrow="Enquiry"
          title="Send the drawing. We will send a specification."
        />
      </>
    );
  }

  const product = result.data;
  const [relatedResult, site] = await Promise.all([
    getProducts({ category: product.category.slug }),
    getSite(),
  ]);
  const company = site.ok ? site.data.company : null;
  const related = relatedResult.ok
    ? relatedResult.data.filter((item) => item.slug !== product.slug).slice(0, 3)
    : [];
  const category = product.category;
  const hasVariants = product.variants.length > 0;
  const displayIndex = String(product.sortIndex).padStart(2, "0");
  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL ||
    company?.url ||
    "https://www.excelabrasive.com"
  ).replace(/\/+$/, "");
  const absoluteUrl = (url: string) =>
    url.startsWith("http") ? url : `${baseUrl}${url.startsWith("/") ? "" : "/"}${url}`;
  const description = product.seoDescription || product.summary || product.tagline;
  const enquiryHref = `/contact?product=${product.slug}#enquiry`;

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description,
    image: absoluteUrl(product.image),
    url: absoluteUrl(`/products/${product.slug}`),
    category: category.name,
    brand: { "@type": "Brand", name: shortName },
    manufacturer: {
      "@type": "Organization",
      name: company?.name ?? "Excel Abrasives Pvt. Ltd.",
      address: company?.address ?? address.full,
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${baseUrl}/` },
      { "@type": "ListItem", position: 2, name: "Products", item: `${baseUrl}/products` },
      {
        "@type": "ListItem",
        position: 3,
        name: product.name,
        item: absoluteUrl(`/products/${product.slug}`),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      {/* ---------------------------------------------------------------- Hero */}
      <section className="relative isolate overflow-hidden border-b border-line bg-ink pt-[72px] md:pt-[84px]">
        <div className="absolute inset-0 grid-bg opacity-40" aria-hidden />
        <div className="shell relative py-10 md:py-14">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-mute-2 uppercase">
              <li>
                <Link
                  href="/"
                  className="inline-flex min-h-7 items-center py-1 transition-colors hover:text-chalk"
                >
                  Home
                </Link>
              </li>
              <li className="flex items-center gap-2">
                <span className="text-line">/</span>
                <Link
                  href="/products"
                  className="inline-flex min-h-7 items-center py-1 transition-colors hover:text-chalk"
                >
                  Products
                </Link>
              </li>
              <li className="flex items-center gap-2">
                <span className="text-line">/</span>
                <span className="text-chalk/70">{product.name}</span>
              </li>
            </ol>
          </nav>

          <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-x-14 lg:gap-y-6">
            <div className="order-1 lg:col-span-7 lg:col-start-1 lg:row-start-1">
              <p className="eyebrow flex flex-wrap items-center gap-x-3 gap-y-2">
                <span className="text-signal">Family {displayIndex}</span>
                <span className="h-px w-6 bg-line" aria-hidden />
                {category.name}
              </p>

              <h1 className="h1 display mt-6 max-w-[16ch] text-chalk">{product.name}</h1>

              <p className="mt-5 font-mono text-[11px] tracking-[0.16em] text-signal uppercase">
                {product.tagline}
              </p>
            </div>

            <div className="order-2 lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1">
              <div
                className={`plate plate-ticks relative aspect-square w-full ${
                  product.imageTone === "dark" ? "plate--dark" : ""
                }`}
              >
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-contain p-8 md:p-10"
                />
                <span
                  className={`absolute top-4 left-5 z-10 font-mono text-[10px] tracking-[0.2em] uppercase ${
                    product.imageTone === "dark" ? "text-chalk/55" : "text-ink-paper/65"
                  }`}
                >
                  Fig. {displayIndex}
                </span>
              </div>
              <div className="mt-4 flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-mute-2 uppercase">
                <span>{product.name}</span>
                <span>Excel Abrasives</span>
              </div>
            </div>

            <div className="order-3 lg:col-span-7 lg:col-start-1 lg:row-start-2">
              <p className="lede max-w-xl">{product.summary}</p>

              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Link href={enquiryHref} className="btn btn--signal">
                  Request a quote
                  <ArrowRight className="btn__arrow h-4 w-4" />
                </Link>
                <Link href="/products" className="btn btn--ghost">
                  All families
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>

              <dl className="mt-10 grid grid-cols-2 gap-px border border-line bg-line">
                {product.facts.map((fact) => (
                  <div key={fact.label} className="bg-ink px-4 py-4">
                    <dt className="font-mono text-[10px] tracking-[0.16em] text-mute-2 uppercase">
                      {fact.label}
                    </dt>
                    <dd className="mt-1.5 text-[13px] leading-snug text-chalk">{fact.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- Highlights */}
      {product.highlights.length > 0 && (
        <section className="border-b border-line bg-ink-2">
          <div className="shell grid grid-cols-1 gap-px bg-line sm:grid-cols-2 lg:grid-cols-4">
            {product.highlights.map((highlight, index) => (
              <div key={highlight} className="flex items-start gap-3 bg-ink px-5 py-6">
                <span className="mt-0.5 font-mono text-[10px] text-signal">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <p className="text-[13px] leading-relaxed text-chalk/85">{highlight}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ---------------------------------------------------------- Overview */}
      <section className="band-paper relative border-b border-line">
        <div className="shell py-16 md:py-24">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <p className="eyebrow flex items-center gap-3">
                <span className="text-signal">Overview</span>
                <span className="h-px w-8 bg-line" aria-hidden />
                What it does
              </p>
              <div className="prose-copy mt-6 max-w-xl text-[15px] leading-[1.8] text-mute">
                {product.intro.map((paragraph, index) => (
                  <p key={`${index}-${paragraph.slice(0, 24)}`}>{paragraph}</p>
                ))}
              </div>

              {product.altImage && (
                <figure className="mt-9">
                  <div
                    className={`plate plate-ticks relative aspect-[16/9] w-full ${
                      product.imageTone === "dark" ? "plate--dark" : ""
                    }`}
                  >
                    <Image
                      src={product.altImage}
                      alt={`${product.name} — additional view`}
                      fill
                      sizes="(max-width: 1024px) 100vw, 58vw"
                      className="object-contain p-5"
                    />
                  </div>
                  <figcaption className="mt-3 flex items-center justify-between border-t border-line pt-3 font-mono text-[10px] tracking-[0.16em] text-mute-2 uppercase">
                    <span>{product.name} · additional view</span>
                    <span>Excel Abrasives</span>
                  </figcaption>
                </figure>
              )}
            </div>

            <div className="lg:col-span-5">
              <div className="border border-line bg-panel/40 p-6 lg:sticky lg:top-28">
                <p className="font-mono text-[10px] tracking-[0.18em] text-signal uppercase">
                  Typical applications
                </p>
                <ul className="mt-4 space-y-0">
                  {product.applications.map((application) => (
                    <li
                      key={application}
                      className="flex items-start gap-2.5 border-b border-line/70 py-2.5 text-[13px] leading-snug text-chalk/80 last:border-0"
                    >
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-signal/70" />
                      {application}
                    </li>
                  ))}
                </ul>
                <p className="mt-5 border-t border-line pt-4 font-mono text-[10px] leading-relaxed tracking-[0.1em] text-mute-2 uppercase">
                  Something else? Custom grain, grit and geometry are the norm here.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------------- Variants */}
      {hasVariants && (
        <section className="band-paper-2 relative border-b border-line">
          <div className="shell py-16 md:py-24">
            <div className="flex flex-col gap-4 border-b border-line pb-8 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="eyebrow flex items-center gap-3">
                  <span className="text-signal">Specifications</span>
                  <span className="h-px w-8 bg-line" aria-hidden />
                  {product.variants.length}{" "}
                  {product.variants.length === 1 ? "configuration" : "configurations"}
                </p>
                <h2 className="h2 display mt-4 text-chalk">Range and dimensions.</h2>
              </div>
              <p className="max-w-sm font-mono text-[10px] leading-relaxed tracking-[0.1em] text-mute-2 uppercase">
                Tables show standard production sizes. Sizes outside these envelopes are built
                to order.
              </p>
            </div>

            {product.variants.length > 1 && (
              <nav aria-label="Configurations" className="mt-6 flex flex-wrap gap-2">
                {product.variants.map((variant, index) => (
                  <a
                    key={variant.id}
                    href={`#${variant.variantKey}`}
                    className="inline-flex min-h-10 items-center gap-2 border border-line px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] text-chalk/75 uppercase transition-colors hover:border-ink/45 hover:text-chalk"
                  >
                    <span className="text-signal">{String(index + 1).padStart(2, "0")}</span>
                    {variant.name}
                  </a>
                ))}
              </nav>
            )}

            <div className="mt-2">
              {product.variants.map((variant, index) => (
                <article
                  key={variant.id}
                  id={variant.variantKey}
                  className="scroll-mt-28 border-b border-line py-10 last:border-0 md:py-12"
                >
                  <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
                    <div className="lg:col-span-5">
                      <div className="flex items-baseline gap-3">
                        <span className="font-mono text-[10px] tracking-[0.16em] text-signal">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        {variant.group && (
                          <span className="font-mono text-[10px] tracking-[0.16em] text-mute-2 uppercase">
                            {variant.group}
                          </span>
                        )}
                      </div>

                      <h3 className="h3 mt-3 text-chalk">{variant.name}</h3>
                      <p className="mt-3 max-w-md text-[13.5px] leading-relaxed text-mute">
                        {variant.description}
                      </p>

                      {variant.image && (
                        <div className="plate relative mt-5 aspect-[16/10] w-full max-w-sm">
                          <Image
                            src={variant.image}
                            alt={variant.name}
                            fill
                            sizes="(max-width: 1024px) 100vw, 30vw"
                            className="object-contain p-4"
                          />
                        </div>
                      )}

                      {variant.features.length > 0 && (
                        <ul className="mt-5 grid gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-1">
                          {variant.features.map((feature) => (
                            <li
                              key={feature}
                              className="flex items-start gap-2.5 text-[12.5px] leading-snug text-chalk/75"
                            >
                              <Check className="mt-0.5 h-3 w-3 shrink-0 text-signal/70" />
                              {feature}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="min-w-0 lg:col-span-7">
                      {variant.specGroups.map((group, groupIndex) => (
                        <div key={`${group.title}-${groupIndex}`} className={groupIndex > 0 ? "mt-6" : ""}>
                          <SpecGroupList group={group} />
                        </div>
                      ))}

                      {variant.specTables.map((table, tableIndex) => (
                        <div
                          key={table.title ?? tableIndex}
                          className={
                            variant.specGroups.length > 0 || tableIndex > 0 ? "mt-6" : ""
                          }
                        >
                          <div className="bg-paper p-3 md:p-5">
                            <SpecTable table={table} index={tableIndex + 1} />
                          </div>
                        </div>
                      ))}

                      {variant.note && (
                        <p className="mt-4 font-mono text-[10px] leading-relaxed tracking-[0.08em] text-mute-2 uppercase">
                          {variant.note}
                        </p>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ---------------------------------------------------------- Close note */}
      {product.closeNote && (
        <section className="band-paper border-b border-line">
          <div className="shell py-12 md:py-16">
            <div className="flex flex-col gap-6 border-l-2 border-signal bg-panel/40 px-6 py-7 md:flex-row md:items-center md:justify-between md:px-8">
              <p className="max-w-2xl text-[15px] leading-relaxed text-chalk/90">
                {product.closeNote}
              </p>
              <Link href={enquiryHref} className="btn btn--signal shrink-0">
                Send the details
                <ArrowRight className="btn__arrow h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ------------------------------------------------------------ Related */}
      <section className="band-paper-2 border-b border-line">
        <div className="shell py-16 md:py-24">
          <div className="flex items-end justify-between gap-6">
            <div>
              <p className="eyebrow flex items-center gap-3">
                <span className="text-signal">Related</span>
                <span className="h-px w-8 bg-line" aria-hidden />
                Same discipline
              </p>
              <h2 className="h2 display mt-4 text-chalk">Often specified together.</h2>
            </div>
            <Link
              href="/products"
              className="link-swipe hidden shrink-0 font-mono text-[10.5px] tracking-[0.18em] text-chalk uppercase hover:text-signal sm:inline-flex"
            >
              All families
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {!relatedResult.ok ? (
            <ApiErrorState className="mt-10" message={relatedResult.message} />
          ) : related.length > 0 ? (
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <ProductCard key={item.slug} product={item} />
              ))}
            </div>
          ) : (
            <p className="mt-10 font-mono text-[10px] tracking-[0.16em] text-mute-2 uppercase">
              More families in the full catalogue.
            </p>
          )}
        </div>
      </section>

      <CtaBand
        eyebrow={`Enquiry — ${product.name}`}
        title="Send the drawing. We will send a specification."
        primary={{ label: "Request a quote", href: enquiryHref }}
      />
    </>
  );
}

export default function ProductPage(props: PageProps<"/products/[slug]">) {
  return (
    <Suspense
      fallback={
        <section className="relative isolate border-b border-line bg-ink pt-[72px] md:pt-[84px]">
          <div className="shell py-16 md:py-24">
            <ApiLoading label="Loading product…" />
          </div>
        </section>
      }
    >
      <ProductContent params={props.params} />
    </Suspense>
  );
}

function SpecGroupList({ group }: { group: SpecGroup }) {
  return (
    <div className="border border-line bg-panel/30">
      {group.title && (
        <p className="border-b border-line px-5 py-3 font-mono text-[10px] tracking-[0.18em] text-signal uppercase">
          {group.title}
        </p>
      )}
      <dl>
        {group.rows.map((row) => (
          <div
            key={row.label}
            className="grid grid-cols-1 gap-1 border-b border-line/70 px-5 py-3 last:border-0 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] sm:gap-6"
          >
            <dt className="font-mono text-[10px] tracking-[0.14em] text-mute-2 uppercase sm:pt-1">
              {row.label}
            </dt>
            <dd className="text-[13px] leading-relaxed text-chalk">{row.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
