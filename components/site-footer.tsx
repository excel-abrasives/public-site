import Link from "next/link";

import type { ProductCard, SiteCompany } from "@/lib/api";
import { address, mailtoHref, nav, telHref } from "@/lib/site";

import { ArrowUpRight, Mail, MapPin, Phone, WhatsApp } from "./icons";
import { Logo } from "./logo";

type Props = {
  company: SiteCompany | null;
  products: ProductCard[];
};

export function SiteFooter({ company, products }: Props) {
  const half = Math.ceil(products.length / 2);
  const productColumns = [products.slice(0, half), products.slice(half)];

  return (
    <footer className="site-footer relative overflow-hidden border-t border-line bg-ink">
      <div className="absolute inset-0 grid-bg opacity-40" aria-hidden />

      <div className="shell relative pt-16 pb-10 md:pt-20">
        <div className="grid gap-10 sm:grid-cols-2 xl:grid-cols-12 xl:gap-12">
          <div className="sm:col-span-2 xl:col-span-3">
            <Logo size="lg" />
            <p className="mt-6 max-w-xs text-[14px] leading-relaxed text-chalk/75">
              {company?.tagline ??
                "Precision abrasives engineered to the application. Honing, grinding, cutting and finishing tools."}{" "}
              Manufactured in Faridabad since 1997.
            </p>

            <ul className="mt-5 space-y-0">
              {company?.phone && (
                <li>
                  <a
                    href={telHref(company.phone)}
                    className="flex items-center gap-3 py-2 text-[14px] text-chalk transition-colors hover:text-signal"
                  >
                    <Phone className="h-4 w-4 shrink-0 text-signal" />
                    {company.phone}
                  </a>
                </li>
              )}
              {company?.email && (
                <li>
                  <a
                    href={mailtoHref(company.email)}
                    className="flex items-center gap-3 py-2 text-[14px] text-chalk transition-colors hover:text-signal"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-signal" />
                    {company.email}
                  </a>
                </li>
              )}
              <li className="flex items-start gap-3 py-2 text-[14px] leading-relaxed text-chalk/75">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-signal" />
                <span>{company?.address ?? address.full}</span>
              </li>
              {company?.whatsapp && (
                <li>
                  <a
                    href={company.whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 py-2 text-[14px] text-chalk transition-colors hover:text-signal"
                  >
                    <WhatsApp className="h-4 w-4 shrink-0 text-signal" />
                    WhatsApp us
                  </a>
                </li>
              )}
            </ul>
          </div>

          <div className="xl:col-span-4 xl:pl-6">
            <p className="eyebrow">Product families</p>
            {products.length === 0 ? (
              <p className="mt-3 max-w-xs text-[13px] leading-relaxed text-mute-2">
                The product catalogue is temporarily unavailable.{" "}
                <Link href="/products" className="text-signal underline underline-offset-4">
                  Open products
                </Link>
              </p>
            ) : (
              <div className="mt-3 grid grid-cols-2 gap-x-6">
                {productColumns.map((column, index) => (
                  <ul key={index} className="space-y-0.5">
                    {column.map((product) => (
                      <li key={product.slug}>
                        <Link
                          href={`/products/${product.slug}`}
                          className="inline-block py-1.5 text-[13.5px] leading-5 text-chalk/80 transition-colors hover:text-signal"
                        >
                          {product.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ))}
              </div>
            )}
          </div>

          <div className="xl:col-span-2">
            <p className="eyebrow">Company</p>
            <ul className="mt-3 grid grid-cols-2 gap-x-6 xl:block xl:space-y-0.5">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-block py-1.5 text-[13.5px] leading-5 text-chalk/80 transition-colors hover:text-signal"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/contact"
                  className="inline-block py-1.5 text-[13.5px] leading-5 text-chalk/80 transition-colors hover:text-signal"
                >
                  Request a quote
                </Link>
              </li>
            </ul>
          </div>

          <div className="sm:col-span-2 xl:col-span-3">
            <div className="max-w-md border border-line bg-panel/60 p-5 xl:max-w-none">
              <p className="font-mono text-[10px] tracking-[0.18em] text-signal uppercase">
                Enquiries
              </p>
              <p className="mt-3 text-[13px] leading-relaxed text-chalk/80">
                Send a drawing, a sample or a specification. Our engineers reply within
                one working day.
              </p>
              <Link
                href="/contact"
                className="mt-3 inline-flex items-center gap-2 py-1 font-mono text-[10px] tracking-[0.16em] text-chalk uppercase transition-colors hover:text-signal"
              >
                Start an enquiry
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            {company?.hours && (
              <p className="mt-4 max-w-xs font-mono text-[10px] leading-relaxed tracking-[0.1em] text-chalk/55 uppercase xl:text-balance">
                {company.hours}
              </p>
            )}
          </div>
        </div>

        <div className="footer-wordmark-wrap relative mt-16 select-none overflow-hidden border-t border-line pt-8 pb-2">
          <p aria-hidden className="footer-wordmark display whitespace-nowrap">
            EXCEL ABRASIVES
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-4 border-t border-line pt-6 text-[11px] text-chalk/60 md:flex-row md:items-center md:justify-between">
          <p>© 2026 {company?.legalName ?? "Excel Abrasives"} · All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[10px] tracking-[0.14em] uppercase">
            <span>Faridabad · Haryana · India</span>
            <span className="hidden h-3 w-px bg-line md:block" />
            <span>Made for production</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
