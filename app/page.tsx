import Image from "next/image";
import Link from "next/link";

import { ApiErrorState } from "@/components/api-error";
import { BrandMarquee } from "@/components/brand-marquee";
import { CtaBand } from "@/components/cta-band";
import { CtaButton } from "@/components/cta-button";
import { ArrowUpRight, Check, Phone, WhatsApp } from "@/components/icons";
import { PartnerStrip } from "@/components/partner-strip";
import { SectionHeading } from "@/components/section-heading";
import { ScribbleMark } from "@/components/scribble-mark";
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

  return (
    <>
      {/* ---------------------------------------------------------------- Hero */}
      <section className="on-dark relative isolate -mt-[72px] flex min-h-[100svh] flex-col overflow-hidden bg-black text-chalk md:-mt-[76px]">
        <div className="absolute inset-0 -z-10">
          <Image
            src="/images/sections/hero-sparks.jpg"
            alt="Bright sparks streaming from a grinding wheel in a dark workshop"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
          <div aria-hidden className="absolute inset-0 bg-black/70" />
          <div
            aria-hidden
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.05)_10%,rgba(0,0,0,0.78)_70%,rgba(0,0,0,0.95)_100%)]"
          />
          <div aria-hidden className="absolute inset-0 bg-linear-to-b from-black/85 via-black/10 to-black" />
        </div>

        <div className="shell flex flex-1 flex-col pt-[72px] md:pt-[76px]">
          <div className="flex flex-1 flex-col items-center justify-center py-10 text-center md:py-14">
            <h1 className="h1 display enter text-balance text-chalk">
              Abrasives specified
              <br className="hidden sm:block" />{" "}
              for the <ScribbleMark>work.</ScribbleMark>
            </h1>
            <p className="lede enter enter-delay mt-6 max-w-2xl text-balance text-chalk/80">
              {company ? company.tagline : "Precision abrasives, engineered to the application."}
            </p>
            <div className="enter enter-delay mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-7">
              <CtaButton href="/products">Explore the range</CtaButton>
              <Link href="/contact" className="link-action link-action--on-dark">
                Talk to an engineer
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <p className="enter enter-delay mt-8 flex max-w-2xl flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-[12px] leading-relaxed text-chalk/70">
              <span className="font-semibold text-chalk">Founded {founded}</span>
              <span aria-hidden className="text-chalk/30">
                &middot;
              </span>
              <span>
                <span className="font-semibold text-chalk tabular">
                  {productsResult.ok ? products.length : "—"}
                </span>{" "}
                product families
              </span>
              <span aria-hidden className="text-chalk/30">
                &middot;
              </span>
              <span>
                <span className="font-semibold text-chalk tabular">{partnerLogos.length}</span> OEM
                partners
              </span>
              <span aria-hidden className="text-chalk/30">
                &middot;
              </span>
              <span>
                <span className="font-semibold text-chalk tabular">
                  {industriesResult.ok ? industries.length : "—"}
                </span>{" "}
                industries served
              </span>
            </p>
          </div>

          {industriesResult.ok && industries.length > 0 && (
            <div className="pb-7 md:pb-9">
              <div className="flex items-center justify-center gap-4">
                <span aria-hidden className="h-px min-w-4 flex-1 bg-chalk/20" />
                <p className="text-center text-[12px] leading-relaxed font-medium text-chalk/75">
                  Specifying for{" "}
                  <span className="font-semibold text-chalk tabular">{industries.length}</span>{" "}
                  {industries.length === 1 ? "industry" : "industries"} since{" "}
                  <span className="font-semibold text-chalk tabular">{founded}</span>
                </p>
                <span aria-hidden className="h-px min-w-4 flex-1 bg-chalk/20" />
              </div>
              <BrandMarquee
                items={industries.map((industry) => industry.name)}
                className="mt-4"
              />
            </div>
          )}
        </div>
      </section>

      {/* --------------------------------------------------------------- Range */}
      <section className="flex min-h-[100svh] items-center border-b border-rule bg-surface">
        <div className="shell w-full py-14 md:py-20">
          <SectionHeading
            title={
              productsResult.ok
                ? `${products.length} families across ${categories.length} disciplines.`
                : "One specification desk."
            }
            body="Each family is a specification system: grain, grit, bond, geometry and mounting chosen for the application."
            link={{ label: "All products", href: "/products" }}
          />

          {catalogueError ? (
            <ApiErrorState
              className="mt-10"
              message={
                categoriesResult.ok
                  ? productsResult.ok
                    ? ""
                    : productsResult.message
                  : categoriesResult.message
              }
            />
          ) : (
            <div className="mt-10 grid gap-5 lg:grid-cols-3 lg:gap-6">
              {categories.map((category) => {
                const items = products.filter(
                  (product) => product.category.slug === category.slug,
                );
                return (
                  <div key={category.id} className="glass group flex flex-col rounded-[24px] p-2">
                    {/* Concentric: outer 24px − 8px padding = inner plate 16px */}
                    <div className="plate relative aspect-[16/10] w-full">
                      <Image
                        src={
                          categoryImages[category.slug] ??
                          items[0]?.image ??
                          "/images/sections/all-products.jpg"
                        }
                        alt={category.name}
                        fill
                        sizes="(max-width: 1024px) 100vw, 33vw"
                        className="object-contain p-5 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                      />
                    </div>

                    <div className="flex flex-1 flex-col px-3 pt-4 pb-2">
                      <div className="flex items-baseline justify-between gap-3">
                        <h3 className="h3 text-ink">{category.name}</h3>
                        <span className="text-[12px] whitespace-nowrap text-muted">
                          <span className="font-mono font-medium tabular">{items.length}</span>{" "}
                          {items.length === 1 ? "family" : "families"}
                        </span>
                      </div>
                      <p className="mt-2.5 text-[14px] leading-relaxed text-muted">
                        {category.blurb}
                      </p>

                      <ul className="mt-4 border-t border-rule/70">
                        {items.map((product) => (
                          <li key={product.slug} className="border-b border-rule/70 last:border-0">
                            <Link
                              href={`/products/${product.slug}`}
                              className="group/link flex items-center justify-between gap-3 py-2.5 text-[15px] font-medium text-ink transition-colors hover:text-link"
                            >
                              {product.name}
                              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted-2 transition-all duration-200 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 group-hover/link:text-link" />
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

      {/* ------------------------------------------------ How we specify */}
      <section className="on-dark flex min-h-[100svh] items-center border-b border-rule bg-ink text-chalk">
        <div className="shell w-full py-14 md:py-24">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <h2 className="h2 display max-w-[16ch] text-chalk">
                We do not sell abrasives off a shelf. We specify them.
              </h2>
              <p className="lede mt-6 max-w-md text-chalk/80">
                Grain, grit, hardness, bond and geometry are variables, not stock codes. The
                right combination turns a grinding problem into a cycle time — and the wrong
                one turns a good machine into a bottleneck.
              </p>
              <p className="body-copy mt-4 max-w-md text-chalk/80">
                So we start from your part: the material, the machine, the stock allowance and
                the finish you have to hit. Then we build the tool around it, and prove it on
                your line before it becomes a purchase order.
              </p>

              <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3">
                {["Material", "Machine", "Finish", "Volume"].map((item) => (
                  <span
                    key={item}
                    className="flex items-center gap-2 text-[12px] font-semibold tracking-[0.06em] text-chalk/85 uppercase"
                  >
                    <Check className="h-3.5 w-3.5 text-signal" />
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7">
              <ul className="border-t border-chalk/15">
                {differentiators.map((item) => (
                  <li
                    key={item.index}
                    className="grid gap-x-8 gap-y-1.5 border-b border-chalk/15 py-5 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)]"
                  >
                    <h3 className="text-[17px] leading-snug font-semibold tracking-[-0.01em] text-chalk">
                      {item.title}
                    </h3>
                    <p className="max-w-lg text-[14px] leading-relaxed text-chalk/75">
                      {item.body}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-14 border-t border-chalk/15 pt-10">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <h3 className="text-[22px] leading-tight font-bold tracking-[-0.018em] text-chalk [font-stretch:110%]">
                Five steps, no guesswork.
              </h3>
              <p className="max-w-xl text-[14px] leading-relaxed text-chalk/75">
                A trial tool is the fastest way to settle a specification argument. Here is
                how that happens.
              </p>
            </div>

            <ol className="mt-8 grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-5">
              {processSteps.map((step) => (
                <li key={step.index} className="border-t border-chalk/25 pt-4">
                  <span className="font-mono text-[12px] font-medium text-signal tabular">
                    {step.index}
                  </span>
                  <h4 className="mt-2 text-[16px] font-semibold text-chalk">{step.title}</h4>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-chalk/75">
                    {step.body}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------------- Industries */}
      <section id="industries" className="flex min-h-[100svh] items-center border-b border-rule bg-paper">
        <div className="shell w-full py-14 md:py-24">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <h2 className="h2 display max-w-[18ch] text-ink">
              Where the tolerance is decided.
            </h2>
            <div className="max-w-md">
              <p className="text-[15px] leading-relaxed text-muted">
                The same abrasive behaves differently in a cylinder bore, a bearing race and a
                granite slab. These are the industries we have specified for, most of them
                for decades.
              </p>
              <Link href="/contact" className="link-action mt-4">
                Your industry not listed?
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {!industriesResult.ok ? (
            <ApiErrorState className="mt-10" message={industriesResult.message} />
          ) : (
            <ul className="mt-10 grid gap-5 md:grid-cols-2 md:gap-6">
              {industries.map((industry) => (
                <li key={industry.slug} className="group glass rounded-[24px] p-2">
                  <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[16px] border border-rule/70 bg-surface-2">
                    <Image
                      src={industry.image}
                      alt={industry.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="px-3 pt-4 pb-3">
                    <h3 className="text-[20px] leading-tight font-bold tracking-[-0.015em] text-ink [font-stretch:108%]">
                      {industry.name}
                    </h3>
                    <p className="mt-2 max-w-xl text-[14.5px] leading-relaxed text-muted">
                      {industry.description}
                    </p>
                    <div className="mt-3.5 flex flex-wrap gap-2">
                      {industry.productSlugs.map((slug) => {
                        const product = productBySlug.get(slug);
                        if (!product) return null;
                        return (
                          <Link
                            key={slug}
                            href={`/products/${slug}`}
                            className="glass glass--strong inline-flex min-h-9 items-center rounded-full px-3.5 text-[11px] font-semibold tracking-[0.05em] text-ink uppercase transition-colors hover:border-link hover:text-link"
                          >
                            {product.name}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* --------------------------------------------------------- Manufacturing */}
      <section className="flex min-h-[100svh] items-center border-b border-rule bg-surface">
        <div className="shell w-full py-14 md:py-24">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
            <figure className="lg:col-span-6">
              <div className="plate plate--photo relative aspect-[4/3] w-full">
                <Image
                  src="/images/sections/quality.jpg"
                  alt="Bonded abrasive wheels and stones manufactured at the Excel Abrasives plant, Faridabad"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
              <figcaption className="mt-3.5 flex flex-wrap items-center justify-between gap-2 text-[12px] text-muted">
                <span>Bonded wheels · made in house</span>
                <span>IMT Faridabad</span>
              </figcaption>
            </figure>

            <div className="lg:col-span-6">
              <h2 className="h2 display max-w-[18ch] text-ink">
                Specification, bond, batch — controlled in one plant.
              </h2>
              <p className="body-copy mt-5 max-w-lg">
                Abrasives are unforgiving of variation. A batch that runs ten percent harder
                will burn the work; one that runs softer will lose its form halfway through a
                shift. Control is what makes a specification repeatable, so it sits inside our
                own walls.
              </p>
              <ul className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2">
                {[
                  {
                    title: "Mix control",
                    body: "Grain, bond and filler weighed and recorded per batch.",
                  },
                  {
                    title: "Traceability",
                    body: "Batch reference against every dispatch, back to the mix.",
                  },
                  {
                    title: "Bond development",
                    body: "In-house formulations including the EXCEL bond range.",
                  },
                  {
                    title: "Safety margins",
                    body: "Wheels tested to operating speeds up to 60 m/s.",
                  },
                ].map((item) => (
                  <li key={item.title} className="border-t border-rule pt-4">
                    <p className="flex items-center gap-2.5 text-[14px] font-semibold text-ink">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-chip bg-signal text-ink">
                        <Check className="h-3 w-3" />
                      </span>
                      {item.title}
                    </p>
                    <p className="mt-2 text-[13.5px] leading-relaxed text-muted">
                      {item.body}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- Proof */}
      <section className="flex min-h-[100svh] items-center border-b border-rule bg-paper">
        <div className="shell w-full py-8 md:py-10">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <h2 className="h2 display max-w-4xl text-ink">
              Judged on the line, not in the brochure.
            </h2>
            <p className="max-w-sm text-[14px] leading-relaxed text-muted">
              Automotive, bearings, defence, appliances, engineering and infrastructure — a
              partner list built over more than two decades of repeat orders.
            </p>
          </div>

          <div className="mt-6 grid gap-5 lg:grid-cols-12">
            <figure className="glass flex flex-col justify-between gap-6 rounded-card p-7 md:p-8 lg:col-span-7">
              <span aria-hidden className="h-1.5 w-10 bg-signal" />
              <blockquote className="text-[clamp(1.2rem,2.2vw,1.75rem)] leading-[1.35] font-bold tracking-[-0.022em] text-ink">
                &ldquo;{testimonials[0].quote}&rdquo;
              </blockquote>
              <figcaption className="flex items-center gap-3.5 border-t border-rule pt-5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-signal text-[13px] font-bold text-ink">
                  {testimonials[0].name.charAt(0)}
                </span>
                <div>
                  <p className="text-[14px] font-semibold text-ink">{testimonials[0].name}</p>
                  <p className="mt-0.5 text-[12px] text-muted">{testimonials[0].context}</p>
                </div>
              </figcaption>
            </figure>

            <div className="grid gap-4 lg:col-span-5">
              {testimonials.slice(1).map((item) => (
                <figure key={item.name} className="glass flex flex-col rounded-card p-5">
                  <blockquote className="text-[14px] leading-relaxed text-ink">
                    &ldquo;{item.quote}&rdquo;
                  </blockquote>
                  <figcaption className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-0.5 border-t border-rule pt-3">
                    <span className="text-[13px] font-semibold text-ink">{item.name}</span>
                    <span className="text-[12px] text-muted">{item.context}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>

          <div className="mt-6 border-t border-rule pt-6">
            <h3 className="h3 max-w-2xl text-ink">
              Specified into the lines of India&rsquo;s manufacturers.
            </h3>
            <div className="mt-5">
              <PartnerStrip />
            </div>
          </div>
        </div>
      </section>

      <CtaBand
        fullHeight
        title="Tell us what you are grinding."
        primary={{ label: "Start an enquiry", href: "/contact" }}
      />

      {/* Keep contact affordances in the document flow for mobile users */}
      {(company?.phone || company?.whatsapp) && (
        <div className="border-t border-rule bg-surface md:hidden">
          <div className="shell grid grid-cols-2 divide-x divide-rule">
            {company?.phone && (
              <a
                href={telHref(company.phone)}
                className="flex min-h-14 items-center justify-center gap-2 text-[12px] font-semibold tracking-[0.06em] text-ink uppercase"
              >
                <Phone className="h-3.5 w-3.5 text-link" />
                Call
              </a>
            )}
            {company?.whatsapp && (
              <a
                href={company.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-14 items-center justify-center gap-2 text-[12px] font-semibold tracking-[0.06em] text-ink uppercase"
              >
                <WhatsApp className="h-3.5 w-3.5 text-link" />
                WhatsApp
              </a>
            )}
          </div>
        </div>
      )}
    </>
  );
}
