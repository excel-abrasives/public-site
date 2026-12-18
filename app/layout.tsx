import type { Metadata, Viewport } from "next";
import { Archivo, JetBrains_Mono } from "next/font/google";
import { Suspense } from "react";

import { Logo } from "@/components/logo";
import { RefreshOnFocus } from "@/components/refresh-on-focus";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getCategories, getAllProducts, getSite } from "@/lib/api";
import { address, founded, shortName } from "@/lib/site";

import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  display: "swap",
  axes: ["wdth"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
});

const fallbackDescription =
  "Excel Abrasives manufactures diamond, CBN, bonded and coated abrasives in Faridabad, India. Single pass honing tools, grinding wheels, cutting discs and surface finishing products for manufacturers who work to tight tolerances.";

function siteBaseUrl(siteUrl?: string): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL ||
    siteUrl ||
    "https://www.excelabrasive.com"
  ).replace(/\/+$/, "");
}

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  const company = site.ok ? site.data.company : null;
  const base = siteBaseUrl(company?.url);
  const name = company?.name ?? "Excel Abrasives Pvt. Ltd.";
  const description = company?.description ?? fallbackDescription;
  const title = `${name} — Precision Abrasives Since ${founded}`;

  return {
    metadataBase: new URL(base),
    title: {
      default: title,
      template: `%s — ${shortName}`,
    },
    description,
    keywords: [
      "abrasives manufacturer India",
      "single pass honing tools",
      "CBN diamond wheels",
      "centreless grinding wheels",
      "cut off wheels",
      "flap discs",
      "diamond cutters",
      "Faridabad abrasives",
    ],
    authors: [{ name }],
    creator: name,
    publisher: name,
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      siteName: name,
      title,
      description,
      url: base,
      locale: "en_IN",
      images: [
        {
          url: "/images/sections/all-products.jpg",
          width: 1200,
          height: 800,
          alt: "The Excel Abrasives product range",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/images/sections/all-products.jpg"],
    },
    robots: { index: true, follow: true },
  };
}

export const viewport: Viewport = {
  themeColor: "#0e0f13",
  colorScheme: "dark light",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const [site, categories, products] = await Promise.all([
    getSite(),
    getCategories(),
    getAllProducts(),
  ]);

  const company = site.ok ? site.data.company : null;
  const categoryList = categories.ok ? categories.data : [];
  const productList = products.ok ? products.data : [];
  const base = siteBaseUrl(company?.url);

  const jsonLd = company
    ? {
        "@context": "https://schema.org",
        "@type": ["Organization", "LocalBusiness"],
        name: company.name,
        legalName: company.legalName,
        url: base,
        description: company.description,
        foundingDate: String(founded),
        telephone: company.phone,
        email: company.email,
        address: {
          "@type": "PostalAddress",
          streetAddress: company.address,
          addressLocality: "Faridabad",
          addressRegion: "Haryana",
          postalCode: "121004",
          addressCountry: "IN",
        },
        openingHours: company.hours,
        sameAs: Object.values(site.ok ? site.data.socials : {}).filter(
          (value): value is string => typeof value === "string" && value.length > 0,
        ),
      }
    : {
        "@context": "https://schema.org",
        "@type": "Organization",
        name: shortName,
        url: base,
        address: {
          "@type": "PostalAddress",
          streetAddress: address.line1,
          addressLocality: "Faridabad",
          addressRegion: "Haryana",
          postalCode: "121004",
          addressCountry: "IN",
        },
      };

  return (
    <html
      lang="en-IN"
      className={`${archivo.variable} ${jetbrains.variable} h-full`}
    >
      <body className="flex min-h-full flex-col bg-ink text-chalk antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:bg-signal focus:px-4 focus:py-2 focus:font-mono focus:text-[11px] focus:tracking-[0.16em] focus:text-ink focus:uppercase"
        >
          Skip to content
        </a>
        <div className="scroll-progress" aria-hidden />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <Suspense
          fallback={
            <div className="fixed inset-x-0 top-0 z-50 border-b border-line bg-ink/92">
              <div className="shell flex h-[72px] items-center md:h-[84px]">
                <Logo priority />
              </div>
            </div>
          }
        >
          <SiteHeader
            company={company}
            categories={categoryList}
            products={productList}
          />
        </Suspense>
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter company={company} products={productList} />
        <RefreshOnFocus />
      </body>
    </html>
  );
}
