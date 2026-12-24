import type { Metadata, Viewport } from "next";
import { Archivo, Instrument_Serif, JetBrains_Mono } from "next/font/google";
import Script from "next/script";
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

const instrumentSerif = Instrument_Serif({
  variable: "--font-display-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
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
  themeColor: "#f6f7f4",
  colorScheme: "light",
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
  const socials = site.ok ? site.data.socials : {};
  const rawGa4 = site.ok && typeof site.data.analytics.ga4Id === "string"
    ? site.data.analytics.ga4Id.trim()
    : "";
  const ga4Id = /^G-[A-Z0-9]+$/i.test(rawGa4) ? rawGa4 : "";
  const categoryList = categories.ok ? categories.data : [];
  const productList = products.ok ? products.data : [];
  const base = siteBaseUrl(company?.url);

  // Structured address parts come from the portal's contact settings; fall back
  // to the single address string when an older API response omits them.
  const streetAddress = company
    ? [company.addressLine1, company.addressLine2]
        .map((line) => line?.trim())
        .filter(Boolean)
        .join(", ") || company.address
    : "";
  const addressText = company ? `${streetAddress} ${company.address}` : "";
  const postalSource = company
    ? `${company.addressLine2 ?? ""} ${company.address}`
    : "";
  const postalCode = postalSource.match(/\b\d{6}\b/)?.[0];
  const regionName = company?.region?.split(",")[0]?.trim();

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
          streetAddress,
          ...(/Faridabad/i.test(addressText) ? { addressLocality: "Faridabad" } : {}),
          ...(regionName
            ? { addressRegion: regionName }
            : /Haryana/i.test(company.address)
              ? { addressRegion: "Haryana" }
              : {}),
          ...(postalCode ? { postalCode } : {}),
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
      data-scroll-behavior="smooth"
      className={`${archivo.variable} ${jetbrains.variable} ${instrumentSerif.variable} h-full`}
    >
      <body className="flex min-h-full flex-col bg-paper text-ink antialiased">
        <a
          href="#main"
          className="fixed top-4 left-4 z-[100] -translate-y-24 rounded-chip bg-signal px-4 py-2.5 text-[12px] font-semibold tracking-[0.06em] text-ink uppercase [--focus-ring:var(--color-signal)] focus:translate-y-0"
        >
          Skip to content
        </a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <Suspense
          fallback={
            <div className="sticky top-0 z-50 border-b border-rule bg-surface">
              <div className="shell flex h-[72px] items-center md:h-[76px]">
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
        <SiteFooter company={company} products={productList} socials={socials} />
        <RefreshOnFocus />
        {ga4Id && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${ga4Id}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || [];function gtag(){dataLayer.push(arguments);}gtag('js', new Date());gtag('config', '${ga4Id}');`}
            </Script>
          </>
        )}
      </body>
    </html>
  );
}
