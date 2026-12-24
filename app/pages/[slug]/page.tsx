import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { ApiErrorState, ApiLoading } from "@/components/api-error";
import { CtaBand } from "@/components/cta-band";
import { ArrowUpRight } from "@/components/icons";
import { PageHero } from "@/components/page-hero";
import { getPage, getRedirect } from "@/lib/api";
import { safeRedirectTarget } from "@/lib/redirect";
import { shortName } from "@/lib/site";

export const ensureStatic = "navigation";

export async function generateStaticParams() {
  return [{ slug: "__placeholder__" }];
}

export async function generateMetadata(
  props: PageProps<"/pages/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const result = await getPage(slug);
  if (!result.ok) {
    return {
      title: result.kind === "not-found" ? "Page not found" : "Page unavailable",
      robots: { index: false, follow: false },
    };
  }

  const page = result.data;
  const firstParagraph = page.body
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .find(Boolean);
  const description =
    page.seoDescription || (firstParagraph ? firstParagraph.slice(0, 160) : page.title);

  return {
    title: page.seoTitle ? { absolute: page.seoTitle } : page.title,
    description,
    alternates: { canonical: `/pages/${page.slug}` },
    openGraph: {
      type: "article",
      title: `${page.title} — ${shortName}`,
      description,
      url: `/pages/${page.slug}`,
    },
    twitter: {
      card: "summary",
      title: `${page.title} — ${shortName}`,
      description,
    },
  };
}

async function PageContent({ params }: Pick<PageProps<"/pages/[slug]">, "params">) {
  const { slug } = await params;
  const result = await getPage(slug);

  if (!result.ok) {
    if (result.kind === "not-found") {
      const redirectResult = await getRedirect(`/pages/${slug}`);
      const target = redirectResult.ok
        ? safeRedirectTarget(redirectResult.data.toPath, "http://localhost")
        : null;
      if (target) redirect(`${target.pathname}${target.search}${target.hash}`);
      notFound();
    }

    return (
      <section className="on-dark relative -mt-[72px] flex min-h-[100svh] flex-col bg-black text-chalk md:-mt-[76px]">
        <div className="shell flex flex-1 flex-col justify-center pt-[72px] pb-14 md:pt-[76px]">
          <ApiErrorState tone="dark" title="This page is unavailable." message={result.message} />
          <div className="mt-8 text-center">
            <Link href="/" className="btn btn--outline">
              Back to home
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const page = result.data;
  const paragraphs = page.body
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return (
    <>
      <PageHero
        title={page.title}
        image="/images/sections/grinding-sparks.jpg"
        imageAlt="A grinding wheel throwing sparks across a dark workshop floor"
        breadcrumb={[
          { label: "Home", href: "/" },
          { label: page.title, href: `/pages/${page.slug}` },
        ]}
      />

      <section className="border-b border-rule bg-paper">
        <div className="shell py-14 md:py-20">
          <div className="max-w-[62ch]">
            {paragraphs.length > 0 ? (
              <div className="prose-copy space-y-5 text-[16px] leading-[1.75] text-ink">
                {paragraphs.map((paragraph, index) => (
                  <p key={`${index}-${paragraph.slice(0, 24)}`} className="whitespace-pre-line">
                    {paragraph}
                  </p>
                ))}
              </div>
            ) : (
              <p className="text-[16px] leading-relaxed text-muted">
                This page has no content yet.
              </p>
            )}

            <div className="mt-10 flex flex-wrap gap-3">
              <Link href="/products" className="btn btn--outline">
                Browse the range
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link href="/contact" className="btn btn--outline">
                Contact the sales desk
              </Link>
            </div>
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

export default function ContentPage(props: PageProps<"/pages/[slug]">) {
  return (
    <Suspense
      fallback={
        <section className="on-dark relative -mt-[72px] flex min-h-[100svh] flex-col bg-black text-chalk md:-mt-[76px]">
          <div className="shell flex flex-1 flex-col justify-center pt-[72px] pb-14 md:pt-[76px]">
            <ApiLoading tone="dark" label="Loading page…" />
          </div>
        </section>
      }
    >
      <PageContent params={props.params} />
    </Suspense>
  );
}
