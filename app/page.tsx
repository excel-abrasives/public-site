import Image from "next/image";
import Link from "next/link";

import { ApiErrorState } from "@/components/api-error";
import { CtaBand } from "@/components/cta-band";
import { ArrowRight, ArrowUpRight, Check, Phone, WhatsApp } from "@/components/icons";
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
      <section className="border-b border-rule bg-paper">
        <div className="shell pt-9 pb-9 md:pt-14 md:pb-12">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
            <div className="lg:col-span-5">
              <h1 className="h1 display enter text-ink">
                Abrasives specified for the work.
              </h1>

              <p className="lede mt-6 max-w-xl text-muted">
                Diamond, CBN, bonded and coated abrasives, specified around your material,
                machine and finish target — then manufactured in one plant, batch after
                batch.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href="/products" className="btn btn--signal">
                  Explore the range
                  <ArrowRight className="btn__arrow h-4 w-4" />
                </Link>
                <Link href="/contact" className="btn btn--outline">
                  Talk to an engineer
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <figure className="enter enter-delay lg:col-span-7">
              <div className="plate relative aspect-[16/10] w-full shadow-[0_24px_48px_-38px_rgba(18,35,46,0.45)]">
                <Image
                  src="/images/sections/all-products.jpg"
                  alt="The Excel Abrasives range: bonded wheels, cut-off discs, diamond blades, honing mandrels and finishing products"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 55vw"
                  className="object-contain p-3 md:p-5"
                />
              </div>
            </figure>
          </div>

          {categories.length > 0 && (
            <div className="mt-9 grid border-t border-rule sm:grid-cols-3">
              {categories.map((category) => {
                const count = products.filter(
                  (product) => product.category.slug === category.slug,
                ).length;
                return (
                  <Link
                    key={category.id}
                    href={`/products?category=${category.slug}`}
                    className="group flex items-center justify-between gap-4 border-b border-rule py-4 last:border-b-0 sm:border-r sm:border-b-0 sm:px-5 sm:py-5 sm:first:pl-0 sm:last:border-r-0 sm:last:pr-0"
                  >
                    <span className="flex flex-col gap-0.5">
                      <span className="text-[15px] font-bold tracking-[-0.01em] text-ink [font-stretch:106%] transition-colors group-hover:text-link-deep">
                        {category.name}
                      </span>
                      {!catalogueError && (
                        <span className="text-[12px] text-muted">
                          <span className="font-mono font-medium tabular">{count}</span>{" "}
                          {count === 1 ? "family" : "families"}
                        </span>
                      )}
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-muted transition-all duration-300 group-hover:translate-x-1 group-hover:text-link" />
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ----------------------------------------------------------- Proof line */}
      <section aria-label="Company at a glance" className="border-b border-rule bg-surface">
        <div className="shell py-4">
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] leading-relaxed text-muted">
            <span>
              <span className="font-semibold text-ink">Founded {founded}</span>
            </span>
            <span aria-hidden className="text-muted-2">
              &middot;
            </span>
            <span>
              <span className="font-semibold text-ink tabular">
                {productsResult.ok ? products.length : "—"}
              </span>{" "}
              product families
            </span>
            <span aria-hidden className="text-muted-2">
              &middot;
            </span>
            <span>
              <span className="font-semibold text-ink tabular">{partnerLogos.length}</span> OEM
              partners
            </span>
            <span aria-hidden className="text-muted-2">
              &middot;
            </span>
            <span>
              <span className="font-semibold text-ink tabular">
                {industriesResult.ok ? industries.length : "—"}
              </span>{" "}
              industries served
            </span>
            <span aria-hidden className="text-muted-2">
              &middot;
            </span>
            <span className="font-semibold text-ink">Faridabad, Haryana</span>
          </p>
        </div>
      </section>

      {/* --------------------------------------------------------------- Range */}
      <section className="border-b border-rule bg-surface">
        <div className="shell py-14 md:py-20">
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
            <div className="mt-10 grid gap-9 lg:grid-cols-3 lg:gap-7">
              {categories.map((category) => {
                const items = products.filter(
                  (product) => product.category.slug === category.slug,
                );
                return (
                  <div key={category.id} className="group flex flex-col">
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

                    <div className="mt-5 flex items-baseline justify-between gap-3">
                      <h3 className="h3 text-ink">{category.name}</h3>
                      <span className="text-[12px] whitespace-nowrap text-muted">
                        <span className="font-mono font-medium tabular">{items.length}</span>{" "}
                        {items.length === 1 ? "family" : "families"}
                      </span>
                    </div>
                    <p className="mt-2.5 text-[14px] leading-relaxed text-muted">
                      {category.blurb}
                    </p>

                    <ul className="mt-4 border-t border-rule">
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
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ------------------------------------------------ How we specify */}
      <section className="on-dark border-b border-ink-2 bg-ink text-chalk">
        <div className="shell py-14 md:py-24">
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
      <section id="industries" className="border-b border-rule bg-paper">
        <div className="shell py-14 md:py-24">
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
            <ul className="mt-10 grid gap-x-8 gap-y-10 md:grid-cols-2">
              {industries.map((industry) => (
                <li key={industry.slug} className="group">
                  <div className="relative aspect-[16/9] w-full overflow-hidden rounded-card border border-rule bg-surface-2">
                    <Image
                      src={industry.image}
                      alt={industry.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                    />
                  </div>
                  <h3 className="mt-4 text-[20px] leading-tight font-bold tracking-[-0.015em] text-ink [font-stretch:108%]">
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
                          className="inline-flex min-h-9 items-center rounded-chip border border-rule bg-surface px-3 text-[11px] font-semibold tracking-[0.05em] text-ink uppercase transition-colors hover:border-link hover:text-link"
                        >
                          {product.name}
                        </Link>
                      );
                    })}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* --------------------------------------------------------- Manufacturing */}
      <section className="border-b border-rule bg-surface">
        <div className="shell py-14 md:py-24">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
            <figure className="lg:col-span-6">
              <div className="plate plate--photo relative aspect-[4/3] w-full">
                <Image
                  src="/images/sections/quality.jpg"
                  alt="Machined tool bodies and honing sleeves produced at the Excel Abrasives plant"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
              <figcaption className="mt-3.5 flex flex-wrap items-center justify-between gap-2 text-[12px] text-muted">
                <span>Tool bodies · machined in house</span>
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

      {/* --------------------------------------------------------- Testimonials */}
      <section className="border-b border-rule bg-paper">
        <div className="shell py-14 md:py-24">
          <SectionHeading title="Judged on the line, not in the brochure." />

          <div className="mt-10 grid gap-5 lg:grid-cols-12">
            <figure className="flex flex-col justify-between gap-8 rounded-card border border-rule bg-surface p-7 md:p-10 lg:col-span-7">
              <span aria-hidden className="h-1.5 w-10 bg-signal" />
              <blockquote className="text-[clamp(1.2rem,2.2vw,1.75rem)] leading-[1.35] font-bold tracking-[-0.022em] text-ink">
                &ldquo;{testimonials[0].quote}&rdquo;
              </blockquote>
              <figcaption className="flex items-center gap-3.5 border-t border-rule pt-5">
                <span className="flex h-9 w-9 items-center justify-center rounded-chip bg-signal text-[13px] font-bold text-ink">
                  {testimonials[0].name.charAt(0)}
                </span>
                <div>
                  <p className="text-[14px] font-semibold text-ink">{testimonials[0].name}</p>
                  <p className="mt-0.5 text-[12px] text-muted">{testimonials[0].context}</p>
                </div>
              </figcaption>
            </figure>

            <div className="grid gap-5 lg:col-span-5">
              {testimonials.slice(1).map((item) => (
                <figure
                  key={item.name}
                  className="flex flex-col rounded-card border border-rule bg-surface p-6"
                >
                  <blockquote className="text-[14px] leading-relaxed text-ink">
                    &ldquo;{item.quote}&rdquo;
                  </blockquote>
                  <figcaption className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-0.5 border-t border-rule pt-4">
                    <span className="text-[13px] font-semibold text-ink">{item.name}</span>
                    <span className="text-[12px] text-muted">{item.context}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------- Partner strip */}
      <section className="border-b border-rule bg-surface-2">
        <div className="shell py-12 md:py-16">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <h2 className="h2 display max-w-[22ch] text-ink">
              Specified into the lines of India&rsquo;s manufacturers.
            </h2>
            <p className="max-w-sm text-[14px] leading-relaxed text-muted">
              Automotive, bearings, defence, appliances, engineering and infrastructure — a
              partner list built over more than two decades of repeat orders.
            </p>
          </div>
          <div className="mt-8">
            <PartnerStrip />
          </div>
        </div>
      </section>

      <CtaBand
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
