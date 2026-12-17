import type { Metadata, Viewport } from "next";
import { Archivo, JetBrains_Mono } from "next/font/google";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { company } from "@/lib/site";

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

export const metadata: Metadata = {
  metadataBase: new URL(company.url),
  title: {
    default: `${company.name} — Precision Abrasives Since 1997`,
    template: `%s — ${company.shortName}`,
  },
  description: company.description,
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
  authors: [{ name: company.name }],
  creator: company.name,
  publisher: company.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: company.name,
    title: `${company.name} — Precision Abrasives Since 1997`,
    description: company.description,
    url: company.url,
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
    title: `${company.name} — Precision Abrasives Since 1997`,
    description: company.description,
    images: ["/images/sections/all-products.jpg"],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0e0f13",
  colorScheme: "dark light",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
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
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
