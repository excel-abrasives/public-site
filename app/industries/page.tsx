import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { ApiErrorState } from "@/components/api-error";
import { CtaBand } from "@/components/cta-band";
import { ArrowUpRight } from "@/components/icons";
import { PageHero } from "@/components/page-hero";
import { ScribbleMark } from "@/components/scribble-mark";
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
        title={
          <>
            Where the tolerance is <ScribbleMark>decided</ScribbleMark>.
          </>
        }
        body="The same abrasive behaves differently in a cylinder bore, a bearing race and a granite slab. These are the industries we have specified for, most of them for decades."
        image="/images/sections/grinding-sparks.jpg"
        imageAlt="A grinding wheel throwing sparks across a dark workshop floor"
        meta={[
          {
            label: "Industries",
            value: industriesResult.ok ? String(industries.length) : "—",
          },
          { label: "Product families", value: productsResult.ok ? String(products.length) : "—" },
          { label: "Custom builds", value: "To drawing" },
        ]}
      />

      <section className="border-b border-rule bg-paper">
        <div className="shell py-12 md:py-16">
          {!industriesResult.ok ? (
            <ApiErrorState message={industriesResult.message} />
          ) : (
            <ul className="grid gap-5">
              {industries.map((industry) => (
                <li
                  key={industry.slug}
                  id={industry.slug}
                  className="scroll-mt-24 glass rounded-[24px] p-2"
                >
                  <div className="grid items-start gap-5 md:grid-cols-12 md:gap-8">
                    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[16px] border border-rule/70 bg-surface-2 md:col-span-4 md:aspect-[4/3]">
                      <Image
                        src={industry.image}
                        alt={industry.name}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover"
                      />
                    </div>
                    <div className="px-3 pb-4 pt-1 md:col-span-8 md:px-4 md:py-5">
                      <h2 className="text-[clamp(1.3rem,2vw,1.75rem)] leading-tight font-bold tracking-[-0.015em] text-ink [font-stretch:108%]">
                        {industry.name}
                      </h2>
                      <p className="mt-2.5 max-w-2xl text-[15px] leading-relaxed text-muted">
                        {industry.description}
                      </p>
                      {industry.productSlugs.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-2">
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
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-8">
            <Link href="/contact" className="link-action">
              Your industry not listed? Talk to an engineer
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      <CtaBand
        title="Tell us what you are grinding."
        primary={{ label: "Start an enquiry", href: "/contact" }}
      />
    </>
  );
}
