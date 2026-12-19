import type { Metadata } from "next";
import Link from "next/link";

import { ApiErrorState } from "@/components/api-error";
import { CtaBand } from "@/components/cta-band";
import { ArrowUpRight } from "@/components/icons";
import { PageHero } from "@/components/page-hero";
import { getAllProducts, getIndustries } from "@/lib/api";

export const metadata: Metadata = {
  title: "Industries",
  description:
    "Excel Abrasives specifies diamond, CBN, bonded and coated abrasives for automotive, aerospace, bearings, cutting tools, hydraulics, stone, fabrication and finishing applications.",
  alternates: { canonical: "/industries" },
};

export default async function IndustriesPage() {
  const [industriesResult, productsResult] = await Promise.all([
    getIndustries(),
    getAllProducts(),
  ]);
  const industries = industriesResult.ok ? industriesResult.data : [];
  const products = productsResult.ok ? productsResult.data : [];
  const productBySlug = new Map(products.map((product) => [product.slug, product]));

  return (
    <>
      <PageHero
        eyebrow={`Industries — ${industriesResult.ok ? industries.length : "—"} served`}
        title={
          <>
            Where the tolerance is{" "}
            <span className="text-signal">decided</span>.
          </>
        }
        body="The same abrasive behaves differently in a cylinder bore, a bearing race and a granite slab. These are the industries we have specified for, most of them for decades."
        meta={[
          {
            label: "Industries",
            value: industriesResult.ok ? String(industries.length) : "—",
          },
          { label: "Product families", value: productsResult.ok ? String(products.length) : "—" },
          { label: "Manufactured in", value: "Faridabad, India" },
          { label: "Custom builds", value: "To drawing" },
        ]}
      />

      <section className="band-paper relative border-b border-line">
        <div className="shell py-16 md:py-24">
          {!industriesResult.ok ? (
            <ApiErrorState tone="paper" message={industriesResult.message} />
          ) : (
            <ul className="border-t border-line">
              {industries.map((industry) => (
                <li key={industry.slug} id={industry.slug} className="scroll-mt-28 border-b border-line">
                  <div className="group grid gap-2 px-1 py-5 transition-colors duration-300 hover:bg-panel/60 sm:grid-cols-[1fr_1.1fr] sm:items-baseline sm:gap-8 sm:px-3">
                    <h2 className="text-[15px] font-medium text-chalk transition-colors group-hover:text-signal">
                      {industry.name}
                    </h2>
                    <div>
                      <p className="text-[13px] leading-relaxed text-mute">
                        {industry.description}
                      </p>
                      {industry.productSlugs.length > 0 && (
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
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-10">
            <Link
              href="/contact"
              className="inline-flex min-h-8 items-center gap-2 font-mono text-[10.5px] tracking-[0.18em] text-signal uppercase"
            >
              Your industry not listed? Talk to an engineer
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      <CtaBand
        eyebrow="Request a specification"
        title="Tell us what you are grinding."
        primary={{ label: "Start an enquiry", href: "/contact" }}
      />
    </>
  );
}
