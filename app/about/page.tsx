import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { ApiErrorState } from "@/components/api-error";
import { CtaBand } from "@/components/cta-band";
import { ArrowUpRight, Check } from "@/components/icons";
import { PageHero } from "@/components/page-hero";
import { PartnerWall } from "@/components/partner-strip";
import { ScribbleMark } from "@/components/scribble-mark";
import { getAllProducts, getCategories, getSite } from "@/lib/api";
import { address, founded, partnerLogos, testimonials, values } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description:
    "Excel Abrasives Pvt. Ltd. has manufactured diamond, CBN, bonded and coated abrasives in Faridabad, India since 1997, supplying automotive, bearing, defence and engineering manufacturers.",
  alternates: { canonical: "/about" },
};

const capabilities = [
  {
    title: "Superabrasives",
    body: "Diamond and CBN wheels on premium metal bonds, plus diamond-plated honing mandrels built to bore drawings.",
  },
  {
    title: "Bonded abrasives",
    body: "Vitrified and resin-bonded wheels, segments, stones and mounted points, including the EXCEL bond range.",
  },
  {
    title: "Coated & non-woven",
    body: "Flap discs, fibre and Velcro discs, non-woven wheels and unitised discs for blending and finishing.",
  },
  {
    title: "Diamond tooling",
    body: "Segmented, turbo, rim, electroplated and vacuum-brazed blades for stone, concrete, glass and multi-material work.",
  },
];

export default async function AboutPage() {
  const [site, categoriesResult, productsResult] = await Promise.all([
    getSite(),
    getCategories(),
    getAllProducts(),
  ]);
  const company = site.ok ? site.data.company : null;
  const categories = categoriesResult.ok ? categoriesResult.data : [];
  const products = productsResult.ok ? productsResult.data : [];
  const catalogueError = !categoriesResult.ok || !productsResult.ok;

  return (
    <>
      <PageHero
        title={
          <>
            Built on the shop floor, since <ScribbleMark>{founded}</ScribbleMark>.
          </>
        }
        body="Excel Abrasives manufactures diamond, CBN, bonded and coated abrasives from a single plant in Faridabad, Haryana. We are a specification business: the tool is designed around the part, then made in-house so the specification stays honest."
        image="/images/sections/hero-sparks.jpg"
        imageAlt="Sparks streaming from a grinding wheel in a dark workshop"
        meta={[
          { label: "Founded", value: String(founded) },
          { label: "Plant", value: company?.address ?? address.region },
          {
            label: "Product families",
            value: productsResult.ok ? String(products.length) : "—",
          },
          { label: "OEM & tier-1 partners", value: String(partnerLogos.length) },
        ]}
      />

      {/* ------------------------------------------------------------- Story */}
      <section className="border-b border-rule bg-paper">
        <div className="shell py-14 md:py-20">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <h2 className="h2 display-logo max-w-[20ch] text-ink">
                A manufacturer first. A supplier second.
              </h2>

              <div className="prose-copy mt-6 max-w-[62ch] text-[16px] leading-[1.75] text-muted">
                <p>
                  We started in 1997 making bonded abrasives for the engineering cluster around
                  Faridabad — a belt of Automotive Component Manufacturers Association members,
                  bearing plants, tool rooms and defence suppliers that all needed the same
                  thing: a wheel that behaves exactly as specified, order after order.
                </p>
                <p>
                  That is still the business. Over the years the range has widened into diamond
                  and CBN superabrasives, single pass honing mandrels, diamond tooling and coated
                  abrasives, because our customers kept bringing us applications that the
                  catalogue did not cover.
                </p>
                <p>
                  What has not changed is where the work happens. Grain, bond, mixing, pressing,
                  curing and inspection sit under one roof, so a change agreed on the shop floor
                  is a change we can actually control — not a note passed to a third party.
                </p>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/products" className="btn btn--outline h-11">
                  The range
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
                <Link href="/contact" className="btn btn--outline h-11">
                  Visit the plant
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              <figure>
                <div className="plate plate--dark plate--photo relative aspect-[4/3] w-full">
                  <Image
                    src="/images/sections/diamond-tooling.jpg"
                    alt="Diamond and CBN tooling produced by Excel Abrasives: cup wheels, profile wheels, cutters and core drills"
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-contain p-3"
                  />
                </div>
                <figcaption className="mt-4 flex items-start justify-between gap-6 border-t border-rule pt-4">
                  <p className="max-w-xs text-[13px] leading-relaxed text-muted">
                    Diamond and CBN tooling — the half of the range that is built to drawing,
                    not to a catalogue number.
                  </p>
                  <span className="label shrink-0 text-muted-2">Faridabad</span>
                </figcaption>
              </figure>

              <dl className="mt-8 grid grid-cols-2 border-b border-rule">
                {[
                  { label: "Material control", value: "In-house" },
                  { label: "Bond development", value: "In-house" },
                  { label: "Trial builds", value: "Before PO" },
                  { label: "Batch traceability", value: "Per dispatch" },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="border-t border-rule py-3.5 sm:odd:border-r sm:odd:pr-5 sm:even:pl-5"
                  >
                    <dt className="label text-muted-2">{item.label}</dt>
                    <dd className="mt-1.5 text-[14.5px] font-medium text-ink">{item.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------- Capabilities */}
      <section className="border-b border-rule bg-surface">
        <div className="shell py-14 md:py-20">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <h2 className="h2 display-logo text-ink">Four capabilities, one plant.</h2>
              <p className="body-copy mt-5 max-w-sm">
                Superabrasives, bonded abrasives, coated and non-woven products, and diamond
                tooling — manufactured and finished together.
              </p>

              <div className="mt-8 border-t border-rule pt-5">
                <h3 className="text-[17px] leading-snug font-bold tracking-[-0.012em] text-ink [font-stretch:106%]">
                  Working with us
                </h3>
                <ul className="mt-4 space-y-3">
                  {[
                    "Direct access to application engineers",
                    "Trial tools before a production order",
                    "Custom grain, grit and bond formulations",
                    "Reorders against the same batch record",
                  ].map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-[14px] leading-snug text-ink"
                    >
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-link" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="lg:col-span-8">
              <ul className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
                {capabilities.map((item) => (
                  <li key={item.title} className="border-t border-rule pt-4">
                    <h3 className="text-[18px] leading-snug font-bold tracking-[-0.012em] text-ink [font-stretch:106%]">
                      {item.title}
                    </h3>
                    <p className="mt-2 max-w-sm text-[14px] leading-relaxed text-muted">
                      {item.body}
                    </p>
                  </li>
                ))}
              </ul>

              {catalogueError ? (
                <ApiErrorState
                  className="mt-8"
                  message={
                    !categoriesResult.ok
                      ? categoriesResult.message
                      : productsResult.ok
                        ? undefined
                        : productsResult.message
                  }
                />
              ) : (
                <div className="mt-8 grid gap-x-8 gap-y-4 border-t border-rule pt-6 sm:grid-cols-3">
                  {categories.map((category) => (
                    <div key={category.id}>
                      <p className="text-[12px] text-muted">
                        <span className="font-mono font-medium tabular">
                          {products.filter(
                            (product) => product.category.slug === category.slug,
                          ).length}
                        </span>{" "}
                        families
                      </p>
                      <Link
                        href={`/products?category=${category.slug}`}
                        className="mt-1 inline-flex items-center gap-1.5 text-[14px] font-semibold text-ink transition-colors hover:text-link"
                      >
                        {category.name}
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- Values */}
      <section className="on-dark border-b border-rule bg-ink text-chalk">
        <div className="shell py-14 md:py-20">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <h2 className="h2 display-logo max-w-[20ch] text-chalk">
              Three rules we do not trade away.
            </h2>
            <p className="max-w-sm text-[14px] leading-relaxed text-chalk/80">
              They sound obvious written down. Holding them is what makes a specification
              repeatable in year fifteen of a customer relationship.
            </p>
          </div>

          <ol className="mt-10 grid gap-8 border-t border-chalk/15 pt-8 lg:grid-cols-3 lg:gap-12">
            {values.map((value) => (
              <li key={value.index}>
                <span aria-hidden className="block h-1.5 w-8 bg-signal" />
                <h3 className="h3 mt-4 text-chalk">{value.title}</h3>
                <p className="mt-3 max-w-sm text-[14.5px] leading-relaxed text-chalk/80">
                  {value.body}
                </p>
              </li>
            ))}
          </ol>

          <figure className="mt-12 grid gap-6 border-t border-chalk/15 pt-8 md:grid-cols-12 md:items-center">
            <blockquote className="text-[17px] leading-relaxed text-chalk md:col-span-8 md:text-[20px]">
              &ldquo;{testimonials[2].quote}&rdquo;
            </blockquote>
            <figcaption className="md:col-span-4 md:text-right">
              <p className="text-[14px] font-semibold text-chalk">{testimonials[2].name}</p>
              <p className="mt-1 text-[12px] text-chalk/70">{testimonials[2].context}</p>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* ----------------------------------------------------------- Partners */}
      <section className="border-b border-rule bg-surface-2">
        <div className="shell py-14 md:py-16">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <h2 className="h2 display-logo max-w-[24ch] text-ink">
              The lines of India&rsquo;s manufacturers.
            </h2>
            <p className="max-w-sm text-[14px] leading-relaxed text-muted">
              Automotive, bearings, defence, appliances, engineering and infrastructure — a
              partner list built over more than two decades of repeat orders.
            </p>
          </div>

          <div className="mt-9">
            <PartnerWall />
          </div>

          <p className="mt-8 max-w-2xl text-[13px] leading-relaxed text-muted">
            {company
              ? `${company.legalName} · ${company.address} · ${company.hours}`
              : address.full}
          </p>
        </div>
      </section>

      <CtaBand
        title="Start with the application, not the order form."
        body="Send a sample, a drawing or a production problem. We will respond with a specification, a trial plan and a realistic lead time."
        primary={{ label: "Talk to an engineer", href: "/contact" }}
      />
    </>
  );
}
