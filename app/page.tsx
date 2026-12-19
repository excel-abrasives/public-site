import Image from "next/image";
import Link from "next/link";

import { ApiErrorState } from "@/components/api-error";
import { CtaBand } from "@/components/cta-band";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Phone,
  Spark,
  WhatsApp,
} from "@/components/icons";
import { Marquee } from "@/components/marquee";
import { PartnerStrip } from "@/components/partner-strip";
import { SectionHeading } from "@/components/section-heading";
import { getAllProducts, getCategories, getIndustries, getSite } from "@/lib/api";
import {
  differentiators,
  founded,
  partnerLogos,
  processSteps,
  telHref,
  testimonials,
} from "@/lib/site";

const categoryImages: Record<string, string> = {
  precision: "/images/products/single-pass-honing-tools-alt.jpg",
  cutting: "/images/products/diamond-cutters-2.jpg",
  finishing: "/images/products/flap-disc-wheels-alt.jpg",
};

const ticker = [
  "Single pass honing",
  "CBN & diamond wheels",
  "Centreless grinding",
  "Cut-off wheels",
  "Depressed centre discs",
  "Flap discs",
  "Diamond blades",
  "Non-woven finishing",
  "Segment abrasives",
  "Finish stones",
];

export default async function HomePage() {
  const [site, categoriesResult, productsResult, industriesResult] = await Promise.all([
    getSite(),
    getCategories(),
    getAllProducts(),
    getIndustries(),
  ]);
  const company = site.ok ? site.data.company : null;
  const categories = categoriesResult.ok ? categoriesResult.data : [];
  const products = productsResult.ok ? productsResult.data : [];
  const industries = industriesResult.ok ? industriesResult.data : [];
  const catalogueError = !categoriesResult.ok || !productsResult.ok;
  const productBySlug = new Map(products.map((product) => [product.slug, product]));

  // Counts come from the same API payload the rest of the page renders, so the
  // hero never claims a range size the catalogue does not have.
  const stats = [
    { value: String(founded), label: "Manufacturing since" },
    {
      value: productsResult.ok ? String(products.length) : "—",
      label: "Product families",
    },
    { value: String(partnerLogos.length), label: "OEM partners" },
    {
      value: industriesResult.ok ? `${industries.length}` : "—",
      label: "Industries served",
    },
  ];

  return (
    <>
      {/* ---------------------------------------------------------------- Hero */}
      <section className="relative isolate overflow-hidden pt-[72px] md:pt-[84px]">
        <div className="absolute inset-0 -z-10">
          <Image
            src="/images/sections/hero-sparks.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-[62%_center] opacity-60 grayscale contrast-125"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/80 to-ink/15" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/25 to-ink/55" />
          <div className="absolute inset-0 grid-bg opacity-30" />
        </div>

        <div className="shell relative">
          <div className="grid items-start gap-12 pt-16 pb-14 md:pt-24 lg:grid-cols-12 lg:gap-8 lg:pt-28 lg:pb-20">
            <div className="lg:col-span-8">
              <p className="eyebrow flex flex-wrap items-center gap-x-3 gap-y-2">
                <span className="flex h-1.5 w-1.5 bg-signal" aria-hidden />
                Manufacturer
                <span className="text-line">/</span>
                Faridabad, India
                <span className="hidden text-line sm:inline">/</span>
                <span className="hidden sm:inline">Since 1997</span>
              </p>

              <h1 className="h1 display mt-7 max-w-[15ch] text-chalk">
                Abrasives that hold the{" "}
                <span className="relative inline-block text-signal">
                  tolerance
                  <svg
                    className="absolute -bottom-1 left-0 h-[8px] w-full text-signal/40"
                    viewBox="0 0 100 8"
                    preserveAspectRatio="none"
                    aria-hidden
                  >
                    <path d="M0 6 H100" stroke="currentColor" strokeWidth="2" />
                  </svg>
                </span>
                .
              </h1>

              <p className="lede mt-7 max-w-xl">
                Diamond, CBN, bonded and coated abrasives, specified around your material,
                machine and finish target — then manufactured in one plant, batch after batch.
              </p>

              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Link href="/products" className="btn btn--signal">
                  Explore the range
                  <ArrowRight className="btn__arrow h-4 w-4" />
                </Link>
                <Link href="/contact" className="btn btn--ghost">
                  Talk to an engineer
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="hidden lg:col-span-4 lg:block lg:pt-4">
              <div className="border border-white/12 bg-ink/55 p-5 backdrop-blur-md md:p-6">
                <p className="font-mono text-[10px] tracking-[0.2em] text-signal uppercase">
                  Specification desk
                </p>
                <ul className="mt-4 space-y-0">
                  {[
                    "Honing & superfinishing",
                    "CBN & diamond superabrasives",
                    "Centreless & internal grinding",
                    "Cutting, grinding & blending",
                    "Polishing & surface refinement",
                  ].map((item, index) => (
                    <li
                      key={item}
                      className="flex items-baseline gap-3 border-b border-white/10 py-2.5 last:border-0"
                    >
                      <span className="font-mono text-[10px] text-mute-2">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="text-[13px] text-chalk/85">{item}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 font-mono text-[10px] leading-relaxed tracking-[0.1em] text-mute-2 uppercase">
                  Custom grain, grit, bond and geometry — built to drawing.
                </p>
              </div>
            </div>
          </div>

          <div className="relative grid grid-cols-2 border-t border-white/12 md:grid-cols-4">
            {stats.map((stat, index) => (
              <div
                key={stat.label}
                className={`py-6 md:py-7 ${
                  index !== 0 ? "md:border-l md:border-white/12 md:pl-6" : ""
                } ${index % 2 === 1 ? "border-l border-white/12 pl-5 md:pl-6" : ""} ${
                  index < 2 ? "border-b border-white/12 md:border-b-0" : ""
                }`}
              >
                <p className="font-mono text-[26px] leading-none tracking-[-0.02em] text-chalk tabular md:text-[32px]">
                  {stat.value}
                </p>
                <p className="mt-2 font-mono text-[10px] tracking-[0.18em] text-mute-2 uppercase">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------------- Ticker */}
      <div className="relative border-y border-line bg-ink-2">
        <Marquee duration={54} className="py-4">
          {ticker.map((item) => (
            <span
              key={item}
              className="mr-8 flex shrink-0 items-center gap-8 font-mono text-[10.5px] tracking-[0.2em] text-mute uppercase"
            >
              {item}
              <Spark className="h-2 w-2 shrink-0 text-signal/80" />
            </span>
          ))}
        </Marquee>
      </div>

      {/* ---------------------------------------------------------- Positioning */}
      <section className="band-paper relative overflow-hidden border-b border-line">
        <div className="shell py-20 md:py-28">
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <SectionHeading
                index="01"
                label="How we work"
                title={
                  <>
                    We do not sell abrasives off a shelf. We{" "}
                    <em className="font-normal text-signal italic">specify</em> them.
                  </>
                }
              />
              <p className="body-copy mt-6 max-w-md">
                Grain, grit, hardness, bond and geometry are variables, not stock codes. The
                right combination turns a grinding problem into a cycle time — and the wrong
                one turns a good machine into a bottleneck.
              </p>
              <p className="body-copy mt-4 max-w-md">
                So we start from your part: the material, the machine, the stock allowance and
                the finish you have to hit. Then we build the tool around it, and prove it on
                your line before it becomes a purchase order.
              </p>

              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
                {["Material", "Machine", "Finish", "Volume"].map((item) => (
                  <span
                    key={item}
                    className="flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-chalk/70 uppercase"
                  >
                    <Check className="h-3 w-3 text-signal" />
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7">
              <ul className="border-t border-line">
                {differentiators.map((item) => (
                  <li
                    key={item.index}
                    className="group grid gap-4 border-b border-line py-7 transition-colors duration-500 hover:bg-panel/50 md:grid-cols-[auto_1fr] md:gap-8 md:px-4"
                  >
                    <span className="font-mono text-[11px] tracking-[0.1em] text-signal/80 transition-colors group-hover:text-signal md:pt-1">
                      {item.index}
                    </span>
                    <div>
                      <h3 className="h4 text-chalk">{item.title}</h3>
                      <p className="mt-2 max-w-lg text-[13.5px] leading-relaxed text-mute">
                        {item.body}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* --------------------------------------------------------------- Range */}
      <section className="band-paper relative overflow-hidden">
        <div className="absolute inset-0 grid-bg--paper opacity-70" aria-hidden />
        <div className="shell relative py-16 md:py-20">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="eyebrow flex items-center gap-3 text-mute-paper">
                <span className="text-ink-paper">02</span>
                <span className="h-px w-8 bg-paper-line" aria-hidden />
                The range
              </p>
              <h2 className="h2 display mt-4 max-w-[22ch] text-ink-paper">
                {productsResult.ok
                  ? `${products.length} families. One specification desk.`
                  : "One specification desk."}
              </h2>
            </div>
            <div className="md:text-right">
              <p className="font-mono text-[10px] tracking-[0.18em] text-mute-paper uppercase">
                Honing · Grinding · Cutting
              </p>
              <p className="font-mono text-[10px] tracking-[0.18em] text-mute-paper uppercase">
                Blending · Finishing · Polishing
              </p>
            </div>
          </div>

          <figure className="mt-10 border border-paper-line bg-white/50 p-4 md:p-6">
            <div className="relative aspect-[16/7] w-full">
              <Image
                src="/images/sections/all-products.jpg"
                alt="The Excel Abrasives range: bonded wheels, cut-off discs, diamond blades, honing mandrels and finishing products"
                fill
                sizes="(max-width: 1460px) 100vw, 1460px"
                className="object-contain object-center mix-blend-multiply"
              />
            </div>
            <figcaption className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-paper-line pt-3 font-mono text-[10px] tracking-[0.16em] text-mute-paper uppercase">
              <span>Fig. 01 — Bonded, coated and superabrasive families</span>
              <span>Excel Abrasives · Faridabad</span>
            </figcaption>
          </figure>

          <div className="mt-10 flex flex-col gap-5 border-t border-paper-line pt-8 md:flex-row md:items-center md:justify-between">
            <p className="max-w-md text-[13.5px] leading-relaxed text-mute-paper">
              Specified into the production lines of India&rsquo;s automotive, bearing, defence and
              appliance manufacturers.
            </p>
            <Link
              href="/products"
              className="link-swipe shrink-0 font-mono text-[10.5px] tracking-[0.18em] text-ink-paper uppercase"
            >
              {productsResult.ok ? `Browse all ${products.length} families` : "Browse the range"}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-8 border-t border-paper-line pt-6">
            <PartnerStrip />
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- Families */}
      <section className="relative border-b border-line bg-ink">
        <div className="shell py-20 md:py-28">
          <SectionHeading
            index="03"
            label="Product families"
            title={
              catalogueError
                ? "Product families."
                : `${categories.length} disciplines, ${products.length} families.`
            }
            body="Each family is a specification system: grain, grit, bond, geometry and mounting chosen for the application."
            link={{ label: "All products", href: "/products" }}
          />

          {catalogueError ? (
            <ApiErrorState
              className="mt-12"
              message={
                categoriesResult.ok
                  ? productsResult.ok
                    ? ""
                    : productsResult.message
                  : categoriesResult.message
              }
            />
          ) : (
            <div className="mt-12 grid gap-5 lg:grid-cols-3">
              {categories.map((category) => {
                const items = products.filter(
                  (product) => product.category.slug === category.slug,
                );
                return (
                  <div
                    key={category.id}
                    className="group flex flex-col border border-line bg-panel/30 transition-colors duration-500 hover:border-signal/40"
                  >
                    <div className="plate plate-ticks relative aspect-[16/10] w-full">
                      <Image
                        src={categoryImages[category.slug] ?? "/images/sections/all-products.jpg"}
                        alt={category.name}
                        fill
                        sizes="(max-width: 1024px) 100vw, 33vw"
                        className="object-contain p-6 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
                      />
                      <span className="absolute top-3.5 left-4 z-10 font-mono text-[10px] tracking-[0.2em] text-ink-paper/70 uppercase">
                        {String(category.sortIndex + 1).padStart(2, "0")} /{" "}
                        {String(items.length).padStart(2, "0")} families
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col p-6">
                      <h3 className="h3 text-chalk">{category.name}</h3>
                      <p className="mt-3 text-[13px] leading-relaxed text-mute">{category.blurb}</p>

                      <ul className="mt-6 flex-1 border-t border-line">
                        {items.map((product) => (
                          <li key={product.slug} className="border-b border-line/70">
                            <Link
                              href={`/products/${product.slug}`}
                              className="group/link flex items-center justify-between gap-3 py-2.5 text-[13.5px] text-chalk/75 transition-colors hover:text-signal"
                            >
                              <span className="flex items-baseline gap-2.5">
                                <span className="font-mono text-[10px] text-mute-2">
                                  {String(product.sortIndex).padStart(2, "0")}
                                </span>
                                {product.name}
                              </span>
                              <ArrowUpRight className="h-3.5 w-3.5 -translate-x-1 text-signal opacity-0 transition-all duration-300 group-hover/link:translate-x-0 group-hover/link:opacity-100" />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ----------------------------------------------------------- Industries */}
      <section id="industries" className="band-paper relative border-b border-line">
        <div className="shell py-20 md:py-28">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4 lg:self-start">
              <div className="lg:sticky lg:top-28">
                <SectionHeading
                  index="04"
                  label="Industries"
                  title="Where the tolerance is decided."
                />
                <p className="body-copy mt-6 max-w-sm">
                  The same abrasive behaves differently in a cylinder bore, a bearing race and a
                  granite slab. These are the industries we have specified for, most of them for
                  decades.
                </p>
                <Link
                  href="/contact"
                  className="mt-7 inline-flex items-center gap-2 font-mono text-[10.5px] tracking-[0.18em] text-signal uppercase"
                >
                  Your industry not listed?
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-8">
              {!industriesResult.ok ? (
                <ApiErrorState tone="paper" message={industriesResult.message} />
              ) : (
                <ul className="border-t border-line">
                  {industries.map((industry) => (
                    <li key={industry.slug} className="border-b border-line">
                      <div className="group grid gap-2 px-1 py-5 transition-colors duration-300 hover:bg-panel/60 sm:grid-cols-[1fr_1.1fr] sm:items-baseline sm:gap-8 sm:px-3">
                        <h3 className="text-[15px] font-medium text-chalk transition-colors group-hover:text-signal">
                          {industry.name}
                        </h3>
                        <div>
                          <p className="text-[13px] leading-relaxed text-mute">
                            {industry.description}
                          </p>
                          <div className="mt-3 flex flex-wrap gap-2">
                            {industry.productSlugs.map((slug) => {
                              const product = productBySlug.get(slug);
                              if (!product) return null;
                              return (
                                <Link
                                  key={slug}
                                  href={`/products/${slug}`}
                                  className="inline-flex min-h-8 items-center border border-line px-2.5 py-1 font-mono text-[10px] tracking-[0.1em] text-mute-2 uppercase transition-colors hover:border-chalk/50 hover:text-chalk"
                                >
                                  {product.name}
                                </Link>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------------- Capability */}
      <section className="relative overflow-hidden border-b border-line bg-ink">
        <div className="shell py-20 md:py-28">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-6">
              <div className="plate plate--photo plate-ticks relative aspect-[4/3] w-full">
                <Image
                  src="/images/sections/quality.jpg"
                  alt="Machined tool bodies and honing sleeves produced at the Excel Abrasives plant"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
              <div className="mt-4 flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-mute-2 uppercase">
                <span>Tool bodies · machined in house</span>
                <span>IMT Faridabad</span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <SectionHeading
                index="05"
                label="Manufacturing"
                title="Specification, bond, batch — controlled in one plant."
              />
              <p className="body-copy mt-6 max-w-lg">
                Abrasives are unforgiving of variation. A batch that runs ten percent harder will
                burn the work; one that runs softer will lose its form halfway through a shift.
                Control is what makes a specification repeatable, so it sits inside our own walls.
              </p>
              <ul className="mt-8 grid gap-4 sm:grid-cols-2">
                {[
                  { title: "Mix control", body: "Grain, bond and filler weighed and recorded per batch." },
                  { title: "Traceability", body: "Batch reference against every dispatch, back to the mix." },
                  { title: "Bond development", body: "In-house formulations including the EXCEL bond range." },
                  { title: "Safety margins", body: "Wheels tested to operating speeds up to 60 m/s." },
                ].map((item) => (
                  <li key={item.title} className="border-t border-line pt-4">
                    <p className="flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-signal uppercase">
                      <Check className="h-3 w-3" />
                      {item.title}
                    </p>
                    <p className="mt-2 text-[13px] leading-relaxed text-mute">{item.body}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------------- Process */}
      <section className="band-paper-2 relative border-b border-line">
        <div className="shell py-20 md:py-28">
          <SectionHeading
            index="06"
            label="From enquiry to reorder"
            title="Five steps, no guesswork."
            body="A trial tool is the fastest way to settle a specification argument. Here is how that happens."
          />

          <ol className="mt-12 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-5">
            {processSteps.map((step) => (
              <li key={step.index} className="group bg-panel p-6 transition-colors hover:bg-white">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] tracking-[0.16em] text-signal">
                    {step.index}
                  </span>
                  <span className="h-px flex-1 bg-line" aria-hidden />
                </div>
                <h3 className="mt-5 text-[16px] font-semibold text-chalk">{step.title}</h3>
                <p className="mt-2.5 text-[12.5px] leading-relaxed text-mute">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* --------------------------------------------------------- Testimonials */}
      <section className="band-paper relative overflow-hidden border-b border-line">
        <div className="shell py-20 md:py-28">
          <SectionHeading
            index="07"
            label="From the shop floor"
            title="Judged on the line, not in the brochure."
          />

          <div className="mt-12 grid gap-5 lg:grid-cols-12">
            <figure className="relative flex flex-col justify-center gap-8 border border-line bg-panel p-8 lg:col-span-7 lg:p-10">
              <Spark className="h-4 w-4 text-signal" />
              <blockquote className="text-[clamp(1.2rem,2.2vw,1.75rem)] leading-[1.35] font-medium tracking-[-0.022em] text-chalk">
                &ldquo;{testimonials[0].quote}&rdquo;
              </blockquote>
              <figcaption className="flex items-center gap-4 border-t border-line pt-5"> 
                <span className="flex h-9 w-9 items-center justify-center bg-signal font-mono text-[11px] font-semibold text-ink">
                  {testimonials[0].name.charAt(0)}
                </span>
                <div>
                  <p className="text-[13.5px] text-chalk">{testimonials[0].name}</p>
                  <p className="font-mono text-[10px] tracking-[0.16em] text-mute-2 uppercase">
                    {testimonials[0].context}
                  </p>
                </div>
              </figcaption>
            </figure>

            <div className="grid gap-5 lg:col-span-5">
              {testimonials.slice(1).map((item) => (
                <figure
                  key={item.name}
                  className="border border-line bg-panel p-6 transition-colors hover:border-ink/25"
                >
                  <blockquote className="text-[13.5px] leading-relaxed text-chalk/85">
                    &ldquo;{item.quote}&rdquo;
                  </blockquote>
                  <figcaption className="mt-4 flex items-baseline gap-3">
                    <span className="text-[12.5px] text-chalk">{item.name}</span>
                    <span className="font-mono text-[10px] tracking-[0.14em] text-mute-2 uppercase">
                      {item.context}
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </div>
      </section>

      <CtaBand
        eyebrow="Request a specification"
        title="Tell us what you are grinding."
        primary={{ label: "Start an enquiry", href: "/contact" }}
      />

      {/* Keep contact affordances in the document flow for mobile users */}
      {(company?.phone || company?.whatsapp) && (
        <div className="border-t border-line bg-ink-2 md:hidden">
          <div className="shell grid grid-cols-2 divide-x divide-line">
            {company?.phone && (
              <a
                href={telHref(company.phone)}
                className="flex items-center justify-center gap-2 py-5 font-mono text-[10px] tracking-[0.16em] text-chalk uppercase"
              >
                <Phone className="h-3.5 w-3.5" />
                Call
              </a>
            )}
            {company?.whatsapp && (
              <a
                href={company.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 py-5 font-mono text-[10px] tracking-[0.16em] text-chalk uppercase"
              >
                <WhatsApp className="h-3.5 w-3.5" />
                WhatsApp
              </a>
            )}
          </div>
        </div>
      )}

    </>
  );
}
