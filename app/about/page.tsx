import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { ApiErrorState } from "@/components/api-error";
import { CtaBand } from "@/components/cta-band";
import { ArrowUpRight, Check } from "@/components/icons";
import { PageHero } from "@/components/page-hero";
import { PartnerStrip } from "@/components/partner-strip";
import { getAllProducts, getCategories, getSite } from "@/lib/api";
import { address, testimonials, values } from "@/lib/site";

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
        eyebrow="The company"
        title={
          <>
            Built on the shop floor, since{" "}
            <span className="text-signal">1997</span>.
          </>
        }
        body="Excel Abrasives manufactures diamond, CBN, bonded and coated abrasives from a single plant in Faridabad, Haryana. We are a specification business: the tool is designed around the part, then made in-house so the specification stays honest."
        meta={[
          { label: "Founded", value: "1997" },
          { label: "Plant", value: "IMT Faridabad, Haryana" },
          {
            label: "Product families",
            value: productsResult.ok ? String(products.length) : "—",
          },
          { label: "OEM & tier-1 partners", value: "21" },
        ]}
      />

      {/* ------------------------------------------------------------- Story */}
      <section className="band-paper relative border-b border-line">
        <div className="shell py-16 md:py-24">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <p className="eyebrow flex items-center gap-3">
                <span className="text-signal">01</span>
                <span className="h-px w-8 bg-line" aria-hidden />
                Who we are
              </p>
              <h2 className="h2 display mt-5 max-w-[20ch] text-chalk">
                A manufacturer first. A supplier second.
              </h2>

              <div className="prose-copy mt-6 max-w-xl text-[15px] leading-[1.8] text-mute">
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
                <Link href="/products" className="btn btn--ghost h-11">
                  The range
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
                <Link href="/contact" className="btn btn--ghost h-11">
                  Visit the plant
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              <figure>
                <div className="plate plate--dark plate--photo plate-ticks relative aspect-[4/3] w-full">
                  <Image
                    src="/images/sections/diamond-tooling.jpg"
                    alt="Diamond and CBN tooling produced by Excel Abrasives: cup wheels, profile wheels, cutters and core drills"
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-contain p-4"
                  />
                </div>
                <figcaption className="mt-4 flex items-start justify-between gap-6 border-t border-line pt-4">
                  <p className="max-w-xs text-[12.5px] leading-relaxed text-mute">
                    Diamond and CBN tooling — the half of the range that is built to drawing,
                    not to a catalogue number.
                  </p>
                  <span className="font-mono text-[9px] tracking-[0.16em] text-mute-2 uppercase">
                    Faridabad
                  </span>
                </figcaption>
              </figure>

              <div className="mt-8 grid grid-cols-2 gap-px border border-line bg-line">
                {[
                  { label: "Material control", value: "In-house" },
                  { label: "Bond development", value: "In-house" },
                  { label: "Trial builds", value: "Before PO" },
                  { label: "Batch traceability", value: "Per dispatch" },
                ].map((item) => (
                  <div key={item.label} className="bg-panel px-5 py-4">
                    <p className="font-mono text-[9px] tracking-[0.16em] text-mute-2 uppercase">
                      {item.label}
                    </p>
                    <p className="mt-1.5 text-[13.5px] text-chalk">{item.value}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------- Capabilities */}
      <section className="band-paper-2 relative border-b border-line">
        <div className="shell py-16 md:py-24">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <p className="eyebrow flex items-center gap-3">
                <span className="text-signal">02</span>
                <span className="h-px w-8 bg-line" aria-hidden />
                What we make
              </p>
              <h2 className="h2 display mt-5 text-chalk">Four capabilities, one plant.</h2>
              <p className="body-copy mt-5 max-w-sm">
                Superabrasives, bonded abrasives, coated and non-woven products, and diamond
                tooling — manufactured and finished together.
              </p>

              <div className="mt-8 border border-line bg-panel p-5">
                <p className="font-mono text-[9.5px] tracking-[0.18em] text-signal uppercase">
                  Working with us
                </p>
                <ul className="mt-4 space-y-3">
                  {[
                    "Direct access to application engineers",
                    "Trial tools before a production order",
                    "Custom grain, grit and bond formulations",
                    "Reorders against the same batch record",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-[12.5px] leading-snug text-chalk/80">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-signal/70" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="lg:col-span-8">
              <ul className="grid gap-px border border-line bg-line sm:grid-cols-2">
                {capabilities.map((item, index) => (
                  <li key={item.title} className="bg-panel p-6">
                    <span className="font-mono text-[10px] tracking-[0.16em] text-signal">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <h3 className="mt-4 text-[16px] font-semibold text-chalk">{item.title}</h3>
                    <p className="mt-2.5 text-[13px] leading-relaxed text-mute">{item.body}</p>
                  </li>
                ))}
              </ul>

              {catalogueError ? (
                <ApiErrorState
                  tone="paper"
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
                <div className="mt-8 grid gap-x-8 gap-y-3 sm:grid-cols-3">
                  {categories.map((category) => (
                    <div key={category.id} className="border-t border-line pt-4">
                      <p className="font-mono text-[9px] tracking-[0.16em] text-mute-2 uppercase">
                        {String(
                          products.filter(
                            (product) => product.category.slug === category.slug,
                          ).length,
                        ).padStart(2, "0")}{" "}
                        families
                      </p>
                      <Link
                        href={`/products?category=${category.slug}`}
                        className="mt-1.5 inline-flex items-center gap-1.5 text-[13.5px] text-chalk transition-colors hover:text-signal"
                      >
                        {category.name}
                        <ArrowUpRight className="h-3 w-3" />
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
      <section className="band-paper relative border-b border-line">
        <div className="shell py-16 md:py-24">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="eyebrow flex items-center gap-3">
                <span className="text-signal">03</span>
                <span className="h-px w-8 bg-line" aria-hidden />
                How we operate
              </p>
              <h2 className="h2 display mt-5 max-w-[20ch] text-chalk">
                Three rules we do not trade away.
              </h2>
            </div>
            <p className="max-w-sm text-[13.5px] leading-relaxed text-mute">
              They sound obvious written down. Holding them is what makes a specification
              repeatable in year fifteen of a customer relationship.
            </p>
          </div>

          <ol className="mt-12 grid gap-px border border-line bg-line lg:grid-cols-3">
            {values.map((value) => (
              <li key={value.index} className="bg-panel p-7 md:p-8">
                <span className="font-mono text-[10px] tracking-[0.16em] text-signal">
                  {value.index}
                </span>
                <h3 className="h3 mt-5 text-chalk">{value.title}</h3>
                <p className="mt-3 text-[13.5px] leading-relaxed text-mute">{value.body}</p>
              </li>
            ))}
          </ol>

          <figure className="mt-12 grid gap-6 border-t border-line pt-8 md:grid-cols-12 md:items-center">
            <blockquote className="text-[15px] leading-relaxed text-chalk/90 md:col-span-8 md:text-[17px]">
              &ldquo;{testimonials[2].quote}&rdquo;
            </blockquote>
            <figcaption className="md:col-span-4 md:text-right">
              <p className="text-[13px] text-chalk">{testimonials[2].name}</p>
              <p className="mt-1 font-mono text-[9.5px] tracking-[0.16em] text-mute-2 uppercase">
                {testimonials[2].context}
              </p>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* ----------------------------------------------------------- Partners */}
      <section className="relative overflow-hidden bg-paper text-ink-paper">
        <div className="absolute inset-0 grid-bg--paper opacity-70" aria-hidden />
        <div className="shell relative py-14 md:py-16">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="eyebrow flex items-center gap-3 text-mute-paper">
                <span className="text-ink-paper">04</span>
                <span className="h-px w-8 bg-paper-line" aria-hidden />
                Specified into
              </p>
              <h2 className="h2 display mt-4 max-w-[24ch] text-ink-paper">
                The lines of India&rsquo;s manufacturers.
              </h2>
            </div>
            <p className="max-w-sm text-[13px] leading-relaxed text-mute-paper">
              Automotive, bearings, defence, appliances, engineering and infrastructure — a
              partner list built over more than two decades of repeat orders.
            </p>
          </div>

          <div className="mt-10 border-t border-paper-line pt-6">
            <PartnerStrip duration={80} />
          </div>

          <p className="mt-8 max-w-2xl text-[12.5px] leading-relaxed text-mute-paper">
            {company
              ? `${company.legalName} · ${company.address} · ${company.hours}`
              : address.full}
          </p>
        </div>
      </section>

      <CtaBand
        eyebrow="Work with us"
        title="Start with the application, not the order form."
        body="Send a sample, a drawing or a production problem. We will respond with a specification, a trial plan and a realistic lead time."
        primary={{ label: "Talk to an engineer", href: "/contact" }}
      />
    </>
  );
}
