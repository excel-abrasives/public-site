import type { Metadata } from "next";
import { Suspense } from "react";

import { ApiErrorState, ApiLoading } from "@/components/api-error";
import { EnquiryForm } from "@/components/enquiry-form";
import { ArrowUpRight, Clock, Mail, MapPin, Phone, WhatsApp } from "@/components/icons";
import { PageHero } from "@/components/page-hero";
import { ScribbleMark } from "@/components/scribble-mark";
import type { ProductCard, SiteCompany } from "@/lib/api";
import { getAllProducts, getSite } from "@/lib/api";
import { address, mailtoHref, shortName, telHref } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  const company = site.ok ? site.data.company : null;
  const description = company
    ? `Contact ${company.name} in Faridabad: ${company.email}, ${company.phone}. Send a drawing, sample or specification for a product enquiry and trial plan.`
    : "Contact Excel Abrasives in Faridabad. Send a drawing, sample or specification for a product enquiry and trial plan.";

  return {
    title: "Contact",
    description,
    alternates: { canonical: "/contact" },
  };
}

const faqs = [
  {
    question: "Do you supply trial quantities?",
    answer:
      "Yes. For a new application we would rather prove the specification than argue about it. Trial tools are quoted separately and credited against the first production order.",
  },
  {
    question: "Can you match a specification we already use?",
    answer:
      "Send the marking on the current wheel, or the drawing if it is a custom tool. We will identify the grain, grit, grade and bond, and quote a direct equivalent — or a better one if the application warrants it.",
  },
  {
    question: "What is a typical lead time?",
    answer:
      "Standard stocked items dispatch from Faridabad within days. Made-to-drawing mandrels, wheels and segments are usually quoted at two to four weeks depending on tooling and quantity.",
  },
  {
    question: "Do you work outside India?",
    answer:
      "Yes, we supply export customers through our sales desk. Freight, documentation and packaging are quoted with the order.",
  },
];

async function EnquiryPanel({
  searchParams,
  products,
  company,
}: {
  searchParams: PageProps<"/contact">["searchParams"];
  products: ProductCard[];
  company: SiteCompany | null;
}) {
  const params = await searchParams;
  const slug = typeof params.product === "string" ? params.product.trim() : "";
  const matched = slug ? products.find((product) => product.slug === slug) : undefined;
  const options = products.map(({ id, slug: productSlug, name }) => ({
    id,
    slug: productSlug,
    name,
  }));

  return (
    <EnquiryForm
      products={options}
      initialProductId={matched?.id ?? ""}
      sourcePage={matched ? `/products/${matched.slug}` : "/contact"}
      company={company}
    />
  );
}

export default async function ContactPage(props: PageProps<"/contact">) {
  const [site, productsResult] = await Promise.all([getSite(), getAllProducts()]);
  const company = site.ok ? site.data.company : null;
  const products = productsResult.ok ? productsResult.data : [];
  const enquiryAvailable = site.ok && productsResult.ok;
  // The map follows the portal's map query first, then the configured address;
  // the static mapQuery is only a fallback for when the public API is down.
  const mapQuery =
    company?.mapQuery?.trim() || company?.address?.trim() || address.mapQuery;

  return (
    <>
      <PageHero
        title={
          <>
            Send the drawing. We will send a{" "}
            <ScribbleMark>specification</ScribbleMark>.
          </>
        }
        body="Material, machine, stock allowance, finish target — the more of that you can share, the sharper the recommendation. Drawings, photographs and samples all help."
        image="/images/sections/diamond-tooling.jpg"
        imageAlt="Diamond and CBN tooling — cup wheels, profile wheels, cutters and core drills on a dark surface"
        aside={
          company?.phone || company?.email ? (
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {company?.phone && (
                <a
                  href={telHref(company.phone)}
                  className="group flex items-center gap-3 rounded-card border border-rule bg-surface px-4 py-3.5 transition-colors hover:border-link"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-signal text-ink">
                    <Phone className="h-4 w-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="label block text-muted-2">Call</span>
                    <span className="mt-0.5 block text-[14px] leading-snug font-semibold break-words text-ink tabular group-hover:text-link">
                      {company.phone}
                    </span>
                  </span>
                </a>
              )}
              {company?.email && (
                <a
                  href={mailtoHref(company.email)}
                  className="group flex items-center gap-3 rounded-card border border-rule bg-surface px-4 py-3.5 transition-colors hover:border-link"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-signal text-ink">
                    <Mail className="h-4 w-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="label block text-muted-2">Email</span>
                    <span className="mt-0.5 block text-[14px] leading-snug font-semibold break-words text-ink group-hover:text-link">
                      {company.email}
                    </span>
                  </span>
                </a>
              )}
            </div>
          ) : null
        }
      />

      {/* -------------------------------------------------------- Form + info */}
      <section id="enquiry" className="scroll-mt-24 border-b border-rule bg-paper">
        <div className="shell py-14 md:py-20">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-7">
              <div className="flex items-end justify-between gap-6 border-b border-rule pb-5">
                <h2 className="h2 display max-w-[16ch] text-ink">
                  Tell us about the application.
                </h2>
                <span className="hidden shrink-0 text-[12px] text-muted sm:block">
                  Replies within 1 working day
                </span>
              </div>

              <div className="mt-6">
                {enquiryAvailable ? (
                  <Suspense
                    fallback={
                      <div className="rounded-card border border-rule bg-surface p-6 md:p-8">
                        <ApiLoading label="Loading enquiry form…" />
                      </div>
                    }
                  >
                    <EnquiryPanel
                      searchParams={props.searchParams}
                      products={products}
                      company={company}
                    />
                  </Suspense>
                ) : (
                  <ApiErrorState
                    title="The enquiry service is taking a moment."
                    message={
                      !site.ok
                        ? site.message
                        : productsResult.ok
                          ? undefined
                          : productsResult.message
                    }
                  />
                )}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-card border border-rule bg-surface">
                <div className="border-b border-rule px-6 py-5">
                  <h3 className="text-[18px] leading-snug font-bold tracking-[-0.012em] text-ink [font-stretch:106%]">
                    {company?.legalName ?? shortName}
                  </h3>
                  <p className="mt-1 text-[12px] text-muted">Sales desk</p>
                </div>

                <ul className="divide-y divide-rule">
                  <li className="flex gap-4 px-6 py-5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-link" />
                    <div>
                      <p className="label text-muted-2">Plant &amp; office</p>
                      <p className="mt-1.5 text-[14px] leading-relaxed text-ink">
                        {company?.address ?? address.full}
                      </p>
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                          mapQuery,
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1.5 inline-flex min-h-8 items-center gap-1.5 text-[12px] font-semibold tracking-[0.06em] text-link uppercase underline underline-offset-4 transition-colors hover:text-link-deep"
                      >
                        Open in maps
                        <ArrowUpRight className="h-3 w-3" />
                      </a>
                    </div>
                  </li>
                  {company?.hours && (
                    <li className="flex gap-4 px-6 py-5">
                      <Clock className="mt-0.5 h-4 w-4 shrink-0 text-link" />
                      <div>
                        <p className="label text-muted-2">Working hours</p>
                        <p className="mt-1.5 text-[14px] leading-relaxed text-ink">
                          {company.hours}
                        </p>
                      </div>
                    </li>
                  )}
                  {company?.whatsapp && (
                    <li className="flex gap-4 px-6 py-5">
                      <WhatsApp className="mt-0.5 h-4 w-4 shrink-0 text-link" />
                      <div>
                        <p className="label text-muted-2">WhatsApp</p>
                        <p className="mt-1.5 text-[14px] leading-relaxed text-ink">
                          Send a photo of the part or the current wheel marking — fastest way
                          to start.
                        </p>
                        <a
                          href={company.whatsapp}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1.5 inline-flex min-h-8 items-center gap-1.5 text-[12px] font-semibold tracking-[0.06em] text-link uppercase underline underline-offset-4 transition-colors hover:text-link-deep"
                        >
                          Message us
                          <ArrowUpRight className="h-3 w-3" />
                        </a>
                      </div>
                    </li>
                  )}
                </ul>
              </div>

              <div className="mt-5 overflow-hidden rounded-card border border-rule bg-surface">
                <div className="relative h-[240px] w-full bg-surface-2">
                  <iframe
                    title={`${company?.legalName ?? shortName} location — ${mapQuery}`}
                    src={`https://maps.google.com/maps?q=${encodeURIComponent(
                      mapQuery,
                    )}&z=14&output=embed`}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="absolute inset-0 h-full w-full border-0"
                  />
                  <span className="pointer-events-none absolute top-3 left-3 rounded-full border border-rule bg-surface px-3 py-1.5 text-[11px] font-semibold tracking-[0.06em] text-ink uppercase">
                    Find the plant
                  </span>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      mapQuery,
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute right-3 bottom-3 inline-flex min-h-9 items-center gap-2 rounded-full bg-ink px-3.5 py-2 text-[11px] font-semibold tracking-[0.06em] text-chalk uppercase transition-colors hover:bg-ink-2 hover:text-signal"
                  >
                    Open in Maps
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                </div>
                <div className="flex items-start justify-between gap-4 border-t border-rule px-4 py-3">
                  <p className="text-[13px] leading-snug text-ink">
                    {company?.address ?? address.full}
                  </p>
                  {company?.region && (
                    <p className="label shrink-0 text-muted-2">{company.region}</p>
                  )}
                </div>
              </div>

              <p className="mt-4 text-[13px] leading-relaxed text-muted">
                Visiting? Call ahead so an application engineer can be on the floor with you.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- FAQ */}
      <section className="border-b border-rule bg-surface">
        <div className="shell py-14 md:py-20">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <h2 className="h2 display max-w-[16ch] text-ink">
                Questions we answer most.
              </h2>
              <p className="body-copy mt-5 max-w-sm">
                If yours is not here, ask it directly — an engineer reads the enquiry, not a
                mailbox filter.
              </p>
            </div>

            <div className="lg:col-span-8">
              <div className="border-t border-rule">
                {faqs.map((faq) => (
                  <details key={faq.question} className="group border-b border-rule">
                    <summary className="flex list-none items-start gap-4 py-5 [&::-webkit-details-marker]:hidden">
                      <span className="flex-1 text-[16px] leading-snug font-semibold text-ink transition-colors group-open:text-link-deep">
                        {faq.question}
                      </span>
                      <span
                        className="relative mt-1.5 h-3.5 w-3.5 shrink-0 text-muted transition-transform duration-200 group-open:rotate-45 group-open:text-ink"
                        aria-hidden
                      >
                        <span className="absolute top-1/2 left-0 h-px w-3.5 -translate-y-1/2 bg-current" />
                        <span className="absolute top-0 left-1/2 h-3.5 w-px -translate-x-1/2 bg-current" />
                      </span>
                    </summary>
                    <p className="max-w-[60ch] pb-6 text-[15px] leading-relaxed text-muted">
                      {faq.answer}
                    </p>
                  </details>
                ))}
              </div>

              {(company?.email || company?.phone) && (
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  {company?.email && (
                    <a href={mailtoHref(company.email)} className="btn btn--signal">
                      Email the sales desk
                      <Mail className="h-4 w-4" />
                    </a>
                  )}
                  {company?.phone && (
                    <a href={telHref(company.phone)} className="btn btn--outline">
                      <Phone className="h-4 w-4" />
                      {company.phone}
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
