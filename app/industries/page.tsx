import type { Metadata } from "next";
import Link from "next/link";

import { ApiErrorState } from "@/components/api-error";
import { CtaBand } from "@/components/cta-band";
import { ArrowUpRight } from "@/components/icons";
import { IndustryBento } from "@/components/industry-bento";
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
            <IndustryBento
              variant="page"
              items={industries.map((industry) => ({
                slug: industry.slug,
                name: industry.name,
                description: industry.description,
                image: industry.image,
                products: industry.productSlugs.flatMap((slug) => {
                  const product = productBySlug.get(slug);
                  return product ? [{ slug: product.slug, name: product.name }] : [];
                }),
              }))}
            />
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
