import Link from "next/link";

import type { ProductCard, SiteCompany } from "@/lib/api";
import { address, mailtoHref, nav, telHref } from "@/lib/site";

import { ArrowUpRight, Mail, MapPin, Phone, WhatsApp } from "./icons";
import { Logo } from "./logo";

type Props = {
  company: SiteCompany | null;
  products: ProductCard[];
  socials?: Record<string, unknown> | null;
};

const socialNetworks = [
  { key: "linkedin", label: "LinkedIn" },
  { key: "instagram", label: "Instagram" },
  { key: "youtube", label: "YouTube" },
  { key: "facebook", label: "Facebook" },
] as const;

export function SiteFooter({ company, products, socials }: Props) {
  const half = Math.ceil(products.length / 2);
  const productColumns = [products.slice(0, half), products.slice(half)];
  const socialLinks = socialNetworks.flatMap(({ key, label }) => {
    const raw = socials?.[key];
    if (typeof raw !== "string") return [];
    const url = raw.trim();
    if (!/^https?:\/\//i.test(url)) return [];
    return [{ key, label, url }];
  });

  return (
    <footer className="on-dark site-footer relative overflow-hidden bg-ink-2 text-chalk">
      <div className="shell relative pt-14 pb-10 md:pt-20">
        <div className="grid gap-10 sm:grid-cols-2 xl:grid-cols-12 xl:gap-12">
          <div className="sm:col-span-2 xl:col-span-3">
            <Logo size="lg" tone="dark" />
            <p className="mt-6 max-w-xs text-[14px] leading-relaxed text-chalk/80">
              {company?.tagline ??
                "Precision abrasives engineered to the application. Honing, grinding, cutting and finishing tools."}{" "}
              Manufactured in Faridabad since 1997.
            </p>

            <ul className="mt-5 space-y-0">
              {company?.phone && (
                <li>
                  <a
                    href={telHref(company.phone)}
                    className="flex min-h-10 items-center gap-3 py-2 text-[14px] text-chalk transition-colors hover:text-signal"
                  >
                    <Phone className="h-4 w-4 shrink-0 text-signal" />
                    <span className="tabular">{company.phone}</span>
                  </a>
                </li>
              )}
              {company?.email && (
                <li>
                  <a
                    href={mailtoHref(company.email)}
                    className="flex min-h-10 items-center gap-3 py-2 text-[14px] text-chalk transition-colors hover:text-signal"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-signal" />
                    <span className="break-all">{company.email}</span>
                  </a>
                </li>
              )}
              <li className="flex items-start gap-3 py-2 text-[14px] leading-relaxed text-chalk/80">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-signal" />
                <span>{company?.address ?? address.full}</span>
              </li>
              {company?.whatsapp && (
                <li>
                  <a
                    href={company.whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-10 items-center gap-3 py-2 text-[14px] text-chalk transition-colors hover:text-signal"
                  >
                    <WhatsApp className="h-4 w-4 shrink-0 text-signal" />
                    WhatsApp us
                  </a>
                </li>
              )}
            </ul>

            {socialLinks.length > 0 && (
              <ul
                aria-label="Social media"
                className="mt-4 flex flex-wrap gap-x-5 gap-y-1 border-t border-chalk/15 pt-3"
              >
                {socialLinks.map((link) => (
                  <li key={link.key}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-8 items-center text-[12px] font-semibold tracking-[0.06em] text-chalk/75 uppercase transition-colors hover:text-signal"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="xl:col-span-4 xl:pl-6">
            <p className="label border-b border-chalk/15 pb-2.5 text-chalk/70">
              Product families
            </p>
            {products.length === 0 ? (
              <p className="mt-3 max-w-xs text-[13.5px] leading-relaxed text-chalk/75">
                The product catalogue is temporarily unavailable.{" "}
                <Link
                  href="/products"
                  className="text-signal underline underline-offset-4 hover:text-chalk"
                >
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
            <p className="label border-b border-chalk/15 pb-2.5 text-chalk/70">Company</p>
            <ul className="mt-3 grid grid-cols-2 gap-x-6 xl:block xl:space-y-0.5">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-block min-h-9 py-1.5 text-[13.5px] leading-5 text-chalk/80 transition-colors hover:text-signal"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/contact"
                  className="inline-block min-h-9 py-1.5 text-[13.5px] leading-5 text-chalk/80 transition-colors hover:text-signal"
                >
                  Request a quote
                </Link>
              </li>
            </ul>
          </div>

          <div className="sm:col-span-2 xl:col-span-3">
            <p className="label border-b border-chalk/15 pb-2.5 text-chalk/70">Enquiries</p>
            <p className="mt-3 max-w-md text-[13.5px] leading-relaxed text-chalk/80">
              Send a drawing, a sample or a specification. Our engineers reply within one
              working day.
            </p>
            <Link
              href="/contact"
              className="mt-3 inline-flex min-h-9 items-center gap-2 py-1 text-[12px] font-semibold tracking-[0.06em] text-signal uppercase underline decoration-transparent underline-offset-4 transition-colors hover:text-chalk hover:decoration-current"
            >
              Start an enquiry
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            {company?.hours && (
              <p className="mt-3 max-w-xs text-[12px] leading-relaxed text-chalk/70">
                {company.hours}
              </p>
            )}
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-chalk/15 pt-6 text-[12px] text-chalk/70 md:flex-row md:items-center md:justify-between">
          <p>© 2026 {company?.legalName ?? "Excel Abrasives"} · All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {company?.gstin && (
              <span>
                GSTIN <span className="font-mono tracking-[0.04em]">{company.gstin}</span>
              </span>
            )}
            <span>Made for production</span>
          </div>
        </div>
      </div>

      {/* Giant wordmark — last element, flush with the footer bottom edge */}
      <div
        className="footer-wordmark-wrap relative w-full overflow-hidden select-none"
        aria-hidden="true"
      >
        <p className="footer-wordmark">EXCEL ABRASIVES</p>
      </div>
    </footer>
  );
}
