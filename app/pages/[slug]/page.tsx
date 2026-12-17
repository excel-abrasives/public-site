import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { ApiErrorState, ApiLoading } from "@/components/api-error";
import { CtaBand } from "@/components/cta-band";
import { ArrowUpRight } from "@/components/icons";
import { PageHero } from "@/components/page-hero";
import { getPage, getRedirect } from "@/lib/api";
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
      if (redirectResult.ok) redirect(redirectResult.data.toPath);
      notFound();
    }

    return (
      <section className="relative isolate border-b border-line bg-ink pt-[72px] md:pt-[84px]">
        <div className="shell py-16 md:py-24">
          <ApiErrorState title="This page is unavailable." message={result.message} />
          <div className="mt-8">
            <Link href="/" className="btn btn--ghost">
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
        eyebrow="Information"
        title={page.title}
        breadcrumb={[
          { label: "Home", href: "/" },
          { label: page.title, href: `/pages/${page.slug}` },
        ]}
      />

      <section className="band-paper relative border-b border-line">
        <div className="shell py-16 md:py-24">
          <div className="max-w-2xl">
            {paragraphs.length > 0 ? (
              <div className="prose-copy space-y-5 text-[15px] leading-[1.8] text-chalk/85">
                {paragraphs.map((paragraph, index) => (
                  <p key={`${index}-${paragraph.slice(0, 24)}`} className="whitespace-pre-line">
                    {paragraph}
                  </p>
                ))}
              </div>
            ) : (
              <p className="text-[15px] leading-relaxed text-mute">
                This page has no content yet.
              </p>
            )}

            <div className="mt-10 flex flex-wrap gap-3">
              <Link href="/products" className="btn btn--ghost">
                Browse the range
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link href="/contact" className="btn btn--ghost">
                Contact the sales desk
              </Link>
            </div>
          </div>
        </div>
      </section>

      <CtaBand
        eyebrow="Next step"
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
        <section className="relative isolate border-b border-line bg-ink pt-[72px] md:pt-[84px]">
          <div className="shell py-16 md:py-24">
            <ApiLoading label="Loading page…" />
          </div>
        </section>
      }
    >
      <PageContent params={props.params} />
    </Suspense>
  );
}
