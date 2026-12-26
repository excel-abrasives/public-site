import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { ApiErrorState, ApiLoading } from "@/components/api-error";
import { CtaBand } from "@/components/cta-band";
import { CtaButton } from "@/components/cta-button";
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
import { safeRedirectTarget } from "@/lib/redirect";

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
      const target = redirectResult.ok
        ? safeRedirectTarget(redirectResult.data.toPath, "http://localhost")
        : null;
      if (target) {
        redirect(`${target.pathname}${target.search}${target.hash}`);
      }
      notFound();
    }

    return (
      <>
        <section className="on-dark relative isolate -mt-[72px] flex min-h-[100svh] flex-col overflow-hidden bg-black text-chalk md:-mt-[76px]">
          <div className="shell flex flex-1 flex-col pt-[72px] md:pt-[76px]">
            <div className="flex flex-1 flex-col items-center justify-center py-14 text-center">
              <ApiErrorState tone="dark" title="Product details are unavailable." message={result.message} />
              <div className="mt-8">
                <Link href="/products" className="btn btn--outline">
                  Browse the range
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>
        <CtaBand title="Send the drawing. We will send a specification." />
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
      <section className="on-dark relative isolate -mt-[72px] flex min-h-[100svh] flex-col overflow-hidden bg-black text-chalk md:-mt-[76px]">
        <div className="absolute inset-0 -z-10">
          <Image
            src="/images/sections/diamond-tooling.jpg"
            alt="Diamond and CBN tooling — cup wheels, profile wheels, cutters and core drills on a dark surface"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
          <div aria-hidden className="absolute inset-0 bg-black/75" />
          <div
            aria-hidden
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.05)_10%,rgba(0,0,0,0.82)_70%,rgba(0,0,0,0.96)_100%)]"
          />
          <div aria-hidden className="absolute inset-0 bg-linear-to-b from-black/85 via-black/10 to-black" />
        </div>

        <div className="shell flex flex-1 flex-col pt-[72px] md:pt-[76px]">
          <div className="flex flex-1 flex-col items-center justify-center py-6 text-center md:py-8">
            <nav aria-label="Breadcrumb" className="enter">
              <ol className="flex flex-wrap items-center justify-center gap-2 text-[12px] text-chalk/60">
                <li>
                  <Link
                    href="/"
                    className="underline decoration-transparent underline-offset-4 transition-colors hover:text-chalk hover:decoration-current"
                  >
                    Home
                  </Link>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-chalk/30" aria-hidden>
                    /
                  </span>
                  <Link
                    href="/products"
                    className="underline decoration-transparent underline-offset-4 transition-colors hover:text-chalk hover:decoration-current"
                  >
                    Products
                  </Link>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-chalk/30" aria-hidden>
                    /
                  </span>
                  <Link
                    href={`/products?category=${category.slug}`}
                    className="underline decoration-transparent underline-offset-4 transition-colors hover:text-chalk hover:decoration-current"
                  >
                    {category.name}
                  </Link>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-chalk/30" aria-hidden>
                    /
                  </span>
                  <span aria-current="page" className="text-chalk/80">
                    {product.name}
                  </span>
                </li>
              </ol>
            </nav>

            <h1 className="h1 display enter mt-5 max-w-5xl text-balance text-chalk">
              {product.name}
            </h1>
            <p className="enter enter-delay mt-3 text-[15px] leading-snug font-semibold text-signal">
              {product.tagline}
            </p>
            <p className="lede enter enter-delay mt-4 max-w-2xl text-balance text-chalk/80">
              {product.summary}
            </p>

            <div className="enter enter-delay mt-6 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-7">
              <CtaButton href={enquiryHref}>Request a quote</CtaButton>
              <Link href="/products" className="link-action link-action--on-dark">
                All families
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {product.facts.length > 0 && (
              <dl className="enter enter-delay mt-5 flex max-w-3xl flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[12px] leading-relaxed text-chalk/70 sm:gap-x-5">
                {product.facts.map((fact) => (
                  <div
                    key={fact.label}
                    className="inline-flex max-w-full items-baseline gap-2 whitespace-nowrap"
                  >
                    <dt className="shrink-0">{fact.label}</dt>
                    <dd className="whitespace-normal font-semibold text-chalk tabular">
                      {fact.value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}

            {/* Framed plate: outer radius 24px, padding 8px → inner plate radius 16px = 24 − 8 */}
            <div className="glass glass--dark enter enter-delay mt-5 rounded-[24px] p-2 md:mt-6">
              <div
                className={`plate relative aspect-square w-[160px] overflow-hidden md:w-[200px] ${
                  product.imageTone === "dark" ? "plate--dark" : ""
                }`}
              >
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  priority
                  sizes="200px"
                  className="object-contain p-4"
                />
              </div>
            </div>
          </div>

          <div className="pb-5 md:pb-7">
            <div className="flex items-center justify-center gap-4">
              <span aria-hidden className="h-px min-w-4 flex-1 bg-chalk/20" />
              <p className="text-center text-[12px] leading-relaxed font-medium text-chalk/75">
                Product family · <span className="font-semibold text-chalk">{category.name}</span>
              </p>
              <span aria-hidden className="h-px min-w-4 flex-1 bg-chalk/20" />
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- Highlights */}
      {product.highlights.length > 0 && (
        <section className="border-b border-rule bg-surface">
          <div className="shell grid gap-x-8 gap-y-3.5 py-6 sm:grid-cols-2 lg:grid-cols-4">
            {product.highlights.map((highlight) => (
              <p
                key={highlight}
                className="flex items-start gap-2.5 text-[13.5px] leading-snug font-medium text-ink"
              >
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-link" />
                {highlight}
              </p>
            ))}
          </div>
        </section>
      )}

      {/* ---------------------------------------------------------- Overview */}
      <section className="border-b border-rule bg-paper">
        <div className="shell py-14 md:py-20">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <h2 className="h2 display-logo text-ink">Overview</h2>
              <div className="prose-copy mt-5 max-w-[62ch] text-[16px] leading-[1.75] text-muted">
                {product.intro.map((paragraph, index) => (
                  <p key={`${index}-${paragraph.slice(0, 24)}`}>{paragraph}</p>
                ))}
              </div>

              {product.altImage && (
                <figure className="mt-8">
                  <div
                    className={`plate relative aspect-[16/9] w-full ${
                      product.imageTone === "dark" ? "plate--dark" : ""
                    }`}
                  >
                    <Image
                      src={product.altImage}
                      alt={`${product.name} — additional view`}
                      fill
                      sizes="(max-width: 1024px) 100vw, 58vw"
                      className="object-contain p-4"
                    />
                  </div>
                  <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-rule pt-3 text-[12px] text-muted">
                    <span>{product.name} · additional view</span>
                    <span>Excel Abrasives</span>
                  </figcaption>
                </figure>
              )}
            </div>

            <div className="lg:col-span-5">
              <div className="glass rounded-card p-6 lg:sticky lg:top-24">
                <h3 className="text-[18px] leading-snug font-bold tracking-[-0.012em] text-ink [font-stretch:106%]">
                  Typical applications
                </h3>
                <ul className="mt-4 border-t border-rule">
                  {product.applications.map((application) => (
                    <li
                      key={application}
                      className="flex items-start gap-2.5 border-b border-rule/70 py-3 text-[14px] leading-snug text-ink last:border-0"
                    >
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-link" />
                      {application}
                    </li>
                  ))}
                </ul>
                <p className="mt-4 border-t border-rule pt-4 text-[13px] leading-relaxed text-muted">
                  Something else? Custom grain, grit and geometry are the norm here.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------------- Variants */}
      {hasVariants && (
        <section className="border-b border-rule bg-surface-2">
          <div className="shell py-14 md:py-20">
            <div className="grid gap-4 border-b border-rule pb-7 lg:grid-cols-12 lg:items-end lg:gap-8">
              <div className="lg:col-span-7">
                <h2 className="h2 display-logo text-ink">Range and dimensions.</h2>
                <p className="mt-2 text-[13px] text-muted">
                  <span className="font-mono font-medium tabular">
                    {product.variants.length}
                  </span>{" "}
                  {product.variants.length === 1 ? "configuration" : "configurations"}
                </p>
              </div>
              <p className="max-w-md text-[13px] leading-relaxed text-muted lg:col-span-5">
                Tables show standard production sizes. Sizes outside these envelopes are built
                to order.
              </p>
            </div>

            {product.variants.length > 1 && (
              <nav aria-label="Configurations" className="mt-6 flex flex-wrap gap-2">
                {product.variants.map((variant) => (
                  <a
                    key={variant.id}
                    href={`#${variant.variantKey}`}
                    className="glass inline-flex min-h-10 items-center gap-2 rounded-full px-4 py-1.5 text-[13px] font-semibold text-ink transition-colors hover:border-link hover:text-link"
                  >
                    {variant.name}
                  </a>
                ))}
              </nav>
            )}

            <div className="mt-2">
              {product.variants.map((variant) => (
                <article
                  key={variant.id}
                  id={variant.variantKey}
                  className="scroll-mt-28 border-b border-rule py-9 last:border-0 md:py-11"
                >
                  <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
                    <div className="lg:col-span-5">
                      {variant.group && (
                        <p className="label text-muted">{variant.group}</p>
                      )}

                      <h3 className={`h3 text-ink ${variant.group ? "mt-2" : ""}`}>
                        {variant.name}
                      </h3>
                      <p className="mt-3 max-w-md text-[14.5px] leading-relaxed text-muted">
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
                        <ul className="mt-5 grid gap-x-6 gap-y-2">
                          {variant.features.map((feature) => (
                            <li
                              key={feature}
                              className="flex items-start gap-2.5 text-[13.5px] leading-snug text-ink"
                            >
                              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-link" />
                              {feature}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="min-w-0 lg:col-span-7">
                      {variant.specGroups.map((group, groupIndex) => (
                        <div
                          key={`${group.title}-${groupIndex}`}
                          className={groupIndex > 0 ? "mt-5" : ""}
                        >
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
                          <SpecTable table={table} index={tableIndex + 1} />
                        </div>
                      ))}

                      {variant.note && (
                        <p className="mt-4 max-w-2xl text-[13px] leading-relaxed text-muted">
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
        <section className="on-dark bg-ink-2 text-chalk">
          <div className="shell py-8 md:py-10">
            <div className="glass glass--dark rounded-card px-6 py-7 md:px-9 md:py-8">
              <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                <p className="max-w-2xl text-[16px] leading-relaxed text-chalk">
                  {product.closeNote}
                </p>
                <Link href={enquiryHref} className="btn btn--signal shrink-0">
                  Send the details
                  <ArrowRight className="btn__arrow h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ------------------------------------------------------------ Related */}
      <section className="border-b border-rule bg-paper">
        <div className="shell py-14 md:py-20">
          <div className="flex items-end justify-between gap-6">
            <h2 className="h2 display-logo text-ink">Often specified together.</h2>
            <span className="hidden shrink-0 sm:block">
              <Link href="/products" className="link-action">
                All families
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </span>
          </div>

          {!relatedResult.ok ? (
            <ApiErrorState className="mt-9" message={relatedResult.message} />
          ) : related.length > 0 ? (
            <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <ProductCard key={item.slug} product={item} />
              ))}
            </div>
          ) : (
            <p className="mt-8 text-[14px] text-muted">
              More families in the full catalogue.
            </p>
          )}
        </div>
      </section>

      <CtaBand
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
        <section className="on-dark relative -mt-[72px] flex min-h-[100svh] flex-col bg-black text-chalk md:-mt-[76px]">
          <div className="shell flex flex-1 flex-col justify-center pt-[72px] pb-14 md:pt-[76px]">
            <ApiLoading tone="dark" label="Loading product…" />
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
    <div className="glass overflow-hidden rounded-card">
      {group.title && (
        <p className="border-b border-rule bg-surface-2 px-4 py-2.5 text-[12px] font-semibold tracking-[0.06em] text-muted uppercase">
          {group.title}
        </p>
      )}
      <dl>
        {group.rows.map((row) => (
          <div
            key={row.label}
            className="grid gap-x-6 gap-y-1 border-b border-rule px-4 py-3 last:border-0 sm:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)]"
          >
            <dt className="text-[12px] leading-snug font-semibold tracking-[0.05em] text-muted-2 uppercase sm:pt-0.5">
              {row.label}
            </dt>
            <dd className="font-mono text-[13px] leading-relaxed text-ink">{row.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
