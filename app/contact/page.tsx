import type { Metadata } from "next";
import { Suspense } from "react";

import { ApiErrorState, ApiLoading } from "@/components/api-error";
import { EnquiryForm } from "@/components/enquiry-form";
import { ArrowUpRight, Clock, Mail, MapPin, Phone, WhatsApp } from "@/components/icons";
import { PageHero } from "@/components/page-hero";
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

  return (
    <>
      <PageHero
        eyebrow="Contact — Faridabad, India"
        title={
          <>
            Send the drawing. We will send a{" "}
            <span className="text-signal">specification</span>.
          </>
        }
        body="Material, machine, stock allowance, finish target — the more of that you can share, the sharper the recommendation. Drawings, photographs and samples all help."
        aside={
          (company?.phone || company?.email) ? (
            <div className="mt-8 grid gap-px border border-line bg-line sm:grid-cols-2 lg:mt-0">
              {company?.phone && (
                <a
                  href={telHref(company.phone)}
                  className="group flex items-center gap-3 bg-ink px-5 py-4 transition-colors hover:bg-panel"
                >
                  <Phone className="h-4 w-4 text-signal" />
                  <span>
                    <span className="block font-mono text-[10px] tracking-[0.16em] text-mute-2 uppercase">
                      Call
                    </span>
                    <span className="mt-0.5 block text-[13.5px] text-chalk">
                      {company.phone}
                    </span>
                  </span>
                </a>
              )}
              {company?.email && (
                <a
                  href={mailtoHref(company.email)}
                  className="group flex items-center gap-3 bg-ink px-5 py-4 transition-colors hover:bg-panel"
                >
                  <Mail className="h-4 w-4 text-signal" />
                  <span>
                    <span className="block font-mono text-[10px] tracking-[0.16em] text-mute-2 uppercase">
                      Email
                    </span>
                    <span className="mt-0.5 block text-[13.5px] text-chalk">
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
      <section id="enquiry" className="band-paper relative scroll-mt-24 border-b border-line">
        <div className="shell py-16 md:py-24">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-7">
              <div className="flex items-end justify-between gap-6 border-b border-line pb-5">
                <div>
                  <p className="eyebrow flex items-center gap-3">
                    <span className="text-signal">01</span>
                    <span className="h-px w-8 bg-line" aria-hidden />
                    Product enquiry
                  </p>
                  <h2 className="h3 mt-4 text-chalk">Tell us about the application.</h2>
                </div>
                <span className="hidden font-mono text-[10px] tracking-[0.16em] text-mute-2 uppercase sm:block">
                  Replies within 1 working day
                </span>
              </div>

              <div className="mt-6">
                {enquiryAvailable ? (
                  <Suspense
                    fallback={
                      <div className="border border-line bg-panel p-6 md:p-8">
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
                    tone="paper"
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
              <div className="border border-line bg-panel">
                <div className="border-b border-line px-6 py-5">
                  <p className="font-mono text-[10px] tracking-[0.18em] text-signal uppercase">
                    Sales desk
                  </p>
                  <p className="mt-3 text-[15px] leading-snug text-chalk">
                    {company?.legalName ?? shortName}
                  </p>
                </div>

                <ul className="divide-y divide-line">
                  <li className="flex gap-4 px-6 py-5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-mute-2" />
                    <div>
                      <p className="font-mono text-[10px] tracking-[0.16em] text-mute-2 uppercase">
                        Plant & office
                      </p>
                      <p className="mt-1.5 text-[13.5px] leading-relaxed text-chalk">
                        {company?.address ?? address.full}
                      </p>
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                          address.mapQuery,
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-flex min-h-8 items-center gap-1.5 font-mono text-[10px] tracking-[0.14em] text-signal uppercase"
                      >
                        Open in maps
                        <ArrowUpRight className="h-3 w-3" />
                      </a>
                    </div>
                  </li>
                  {company?.hours && (
                    <li className="flex gap-4 px-6 py-5">
                      <Clock className="mt-0.5 h-4 w-4 shrink-0 text-mute-2" />
                      <div>
                        <p className="font-mono text-[10px] tracking-[0.16em] text-mute-2 uppercase">
                          Working hours
                        </p>
                        <p className="mt-1.5 text-[13.5px] leading-relaxed text-chalk">
                          {company.hours}
                        </p>
                      </div>
                    </li>
                  )}
                  {company?.whatsapp && (
                    <li className="flex gap-4 px-6 py-5">
                      <WhatsApp className="mt-0.5 h-4 w-4 shrink-0 text-mute-2" />
                      <div>
                        <p className="font-mono text-[10px] tracking-[0.16em] text-mute-2 uppercase">
                          WhatsApp
                        </p>
                        <p className="mt-1.5 text-[13.5px] leading-relaxed text-chalk">
                          Send a photo of the part or the current wheel marking — fastest way to
                          start.
                        </p>
                        <a
                          href={company.whatsapp}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1 inline-flex min-h-8 items-center gap-1.5 font-mono text-[10px] tracking-[0.14em] text-signal uppercase"
                        >
                          Message us
                          <ArrowUpRight className="h-3 w-3" />
                        </a>
                      </div>
                    </li>
                  )}
                </ul>
              </div>

              <div className="mt-5 overflow-hidden border border-line bg-panel">
                <div className="relative h-[240px] w-full">
                  <iframe
                    title="Excel Abrasives location — Plot 794, Sector 69, IMT Faridabad"
                    src={`https://maps.google.com/maps?q=${encodeURIComponent(
                      address.mapQuery,
                    )}&z=14&output=embed`}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="absolute inset-0 h-full w-full border-0 grayscale contrast-[1.02]"
                  />
                  <span className="pointer-events-none absolute top-3 left-3 bg-ink/90 px-2.5 py-1.5 font-mono text-[10px] tracking-[0.18em] text-signal-bright uppercase">
                    Find the plant
                  </span>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      address.mapQuery,
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute right-3 bottom-3 inline-flex min-h-9 items-center gap-2 border border-line bg-ink/90 px-3 py-2 font-mono text-[10px] tracking-[0.14em] text-white uppercase transition-colors hover:border-signal-bright hover:text-signal-bright"
                  >
                    Open in Maps
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                </div>
                <div className="flex items-start justify-between gap-4 border-t border-line px-4 py-3">
                  <p className="text-[12.5px] leading-snug text-chalk/85">
                    {company?.address ?? address.full}
                  </p>
                  <p className="shrink-0 font-mono text-[10px] tracking-[0.14em] text-mute-2 uppercase">
                    {address.region}
                  </p>
                </div>
              </div>

              <p className="mt-4 font-mono text-[10px] leading-relaxed tracking-[0.12em] text-mute-2 uppercase">
                Visiting? Call ahead so an application engineer can be on the floor with you.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- FAQ */}
      <section className="band-paper-2 border-b border-line">
        <div className="shell py-16 md:py-24">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <p className="eyebrow flex items-center gap-3">
                <span className="text-signal">02</span>
                <span className="h-px w-8 bg-line" aria-hidden />
                Before you write
              </p>
              <h2 className="h2 display mt-5 max-w-[16ch] text-chalk">
                Questions we answer most.
              </h2>
              <p className="body-copy mt-5 max-w-sm">
                If yours is not here, ask it directly — an engineer reads the enquiry, not a
                mailbox filter.
              </p>
            </div>

            <div className="lg:col-span-8">
              <div className="border-t border-line">
                {faqs.map((faq, index) => (
                  <details key={faq.question} className="group border-b border-line">
                    <summary className="flex cursor-pointer list-none items-start gap-4 py-5 [&::-webkit-details-marker]:hidden">
                      <span className="mt-1 font-mono text-[10px] text-signal">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="flex-1 text-[15px] leading-snug text-chalk">
                        {faq.question}
                      </span>
                      <span
                        className="relative mt-2 h-3 w-3 shrink-0 text-mute-2 transition-transform duration-300 group-open:rotate-45"
                        aria-hidden
                      >
                        <span className="absolute top-1/2 left-0 h-px w-3 -translate-y-1/2 bg-current" />
                        <span className="absolute top-0 left-1/2 h-3 w-px -translate-x-1/2 bg-current" />
                      </span>
                    </summary>
                    <p className="max-w-xl pb-6 pl-8 text-[13.5px] leading-relaxed text-mute">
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
                    <a href={telHref(company.phone)} className="btn btn--ghost">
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
