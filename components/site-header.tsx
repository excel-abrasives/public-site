"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import type { Category, ProductCard, SiteCompany } from "@/lib/api";
import { address, mailtoHref, nav, shortName, telHref } from "@/lib/site";

import { ArrowUpRight, Close, Menu, Phone, Plus } from "./icons";
import { Logo } from "./logo";

type Props = {
  company: SiteCompany | null;
  categories: Category[];
  products: ProductCard[];
};

export function SiteHeader({ company, categories, products }: Props) {
  const pathname = usePathname();
  const [mega, setMega] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [preview, setPreview] = useState<ProductCard | null>(products[0] ?? null);
  const [lastPath, setLastPath] = useState(pathname);
  const closeTimer = useRef<number | null>(null);
  const header = useRef<HTMLElement>(null);
  const menuTrigger = useRef<HTMLButtonElement>(null);
  const menuClose = useRef<HTMLButtonElement>(null);
  const menuWasOpen = useRef(false);

  // Close any open panel when the route changes (adjust state during render
  // rather than in an effect, which would cause a cascading render).
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMega(false);
    setPinned(false);
    setMobile(false);
  }

  const cancelClose = useCallback(() => {
    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  }, []);

  const openMega = useCallback(() => {
    cancelClose();
    setMega(true);
  }, [cancelClose]);

  // Hovering out waits a beat so the pointer can cross the gap between the
  // trigger and the panel. A pinned (clicked) menu stays open regardless.
  const scheduleClose = useCallback(() => {
    cancelClose();
    if (pinned) return;
    closeTimer.current = window.setTimeout(() => {
      setMega(false);
      closeTimer.current = null;
    }, 260);
  }, [cancelClose, pinned]);

  const closeMega = useCallback(() => {
    cancelClose();
    setPinned(false);
    setMega(false);
  }, [cancelClose]);

  useEffect(() => {
    if (!mega) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeMega();
    };
    const onPointerDown = (event: PointerEvent) => {
      if (header.current && !header.current.contains(event.target as Node)) closeMega();
    };

    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [mega, closeMega]);

  useEffect(() => () => cancelClose(), [cancelClose]);

  useEffect(() => {
    if (!mobile) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    menuClose.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobile(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [mobile]);

  useEffect(() => {
    if (mobile) {
      menuWasOpen.current = true;
      return;
    }
    if (menuWasOpen.current) {
      menuWasOpen.current = false;
      menuTrigger.current?.focus({ preventScroll: true });
    }
  }, [mobile]);

  const productsActive = pathname.startsWith("/products");

  return (
    <>
      <header ref={header} className="sticky top-0 z-50">
        <div
          className={`relative border-b border-rule bg-surface transition-shadow duration-300 ${
            mega ? "shadow-[0_20px_36px_-28px_rgba(18,35,46,0.4)]" : ""
          }`}
        >
          <div className="shell flex h-[72px] items-center justify-between gap-4 md:h-[76px]">
            <Logo priority />

            <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Primary">
              <div className="relative" onMouseEnter={openMega} onMouseLeave={scheduleClose}>
                <button
                  type="button"
                  aria-expanded={mega}
                  aria-haspopup="true"
                  aria-controls="product-mega-menu"
                  onClick={() => {
                    if (mega && pinned) {
                      closeMega();
                      return;
                    }
                    cancelClose();
                    setPinned(true);
                    setMega(true);
                  }}
                  className={`relative flex h-10 items-center gap-1.5 px-3.5 text-[12px] font-semibold tracking-[0.06em] uppercase transition-colors ${
                    mega || productsActive ? "text-ink" : "text-muted hover:text-ink"
                  }`}
                >
                  Products
                  <Plus
                    className={`h-3 w-3 transition-transform duration-300 ${
                      mega ? "rotate-45" : ""
                    }`}
                  />
                  {(mega || productsActive) && (
                    <span
                      className="absolute right-3.5 bottom-0.5 left-3.5 h-[3px] bg-signal"
                      aria-hidden
                    />
                  )}
                </button>
              </div>

              {nav.slice(1).map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`relative flex h-10 items-center px-3.5 text-[12px] font-semibold tracking-[0.06em] uppercase transition-colors ${
                      active ? "text-ink" : "text-muted hover:text-ink"
                    }`}
                  >
                    {item.label}
                    {active && (
                      <span
                        className="absolute right-3.5 bottom-0.5 left-3.5 h-[3px] bg-signal"
                        aria-hidden
                      />
                    )}
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-2.5 sm:gap-3">
              {company?.phone && (
                <>
                  <a
                    href={telHref(company.phone)}
                    className="hidden min-h-10 items-center gap-2 text-[13px] font-semibold text-ink transition-colors hover:text-link xl:flex"
                  >
                    <Phone className="h-3.5 w-3.5 text-link" />
                    <span className="tabular">{company.phone}</span>
                  </a>
                  <span className="hidden h-5 w-px bg-rule xl:block" aria-hidden />
                </>
              )}
              <Link
                href="/contact"
                className="btn btn--signal hidden h-11 px-5 sm:inline-flex"
              >
                Get a quote
                <ArrowUpRight className="btn__arrow h-3.5 w-3.5" />
              </Link>
              <button
                ref={menuTrigger}
                type="button"
                onClick={() => setMobile(true)}
                aria-label="Open menu"
                aria-expanded={mobile}
                aria-controls="mobile-menu"
                className="flex h-11 w-11 items-center justify-center rounded-chip border border-rule bg-surface text-ink transition-colors hover:border-ink hover:bg-paper lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Mega menu */}
          <div
            id="product-mega-menu"
            inert={!mega}
            onMouseEnter={openMega}
            onMouseLeave={scheduleClose}
            className={`absolute inset-x-0 top-full hidden max-h-[calc(100dvh-76px)] overflow-y-auto overscroll-contain border-b border-rule bg-surface shadow-[0_28px_48px_-30px_rgba(18,35,46,0.4)] transition-[opacity,transform] duration-200 lg:block ${
              mega
                ? "pointer-events-auto translate-y-0 opacity-100"
                : "pointer-events-none -translate-y-1 opacity-0"
            }`}
          >
            {categories.length === 0 || products.length === 0 ? (
              <div className="shell py-10">
                <p className="text-[14px] text-muted">
                  The product catalogue is temporarily unavailable.{" "}
                  <Link
                    href="/products"
                    className="text-link underline underline-offset-4 hover:text-link-deep"
                  >
                    Open products
                  </Link>
                </p>
              </div>
            ) : (
              <>
                <div className="shell grid grid-cols-12 gap-10 py-9">
                  <div className="col-span-8 grid grid-cols-3 gap-8">
                    {categories.map((category) => {
                      const items = products.filter(
                        (product) => product.category.slug === category.slug,
                      );
                      return (
                        <div key={category.id}>
                          <Link
                            href={`/products?category=${category.slug}`}
                            className="flex items-baseline justify-between gap-2 border-b border-rule pb-2.5 text-[12px] font-semibold tracking-[0.06em] text-ink uppercase transition-colors hover:text-link"
                          >
                            {category.name}
                            <span className="font-mono text-[11px] font-medium text-muted-2 tabular">
                              {items.length}
                            </span>
                          </Link>
                          <ul className="mt-2.5 space-y-0.5">
                            {items.map((product) => (
                              <li key={product.slug}>
                                <Link
                                  href={`/products/${product.slug}`}
                                  onMouseEnter={() => setPreview(product)}
                                  onFocus={() => setPreview(product)}
                                  className="group flex items-center justify-between gap-3 rounded-chip px-2 py-2 text-[14px] leading-snug font-medium text-muted transition-colors hover:bg-paper hover:text-link-deep"
                                >
                                  {product.name}
                                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-link opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-100" />
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      );
                    })}
                  </div>

                  <div className="col-span-4 border-l border-rule pl-8">
                    {preview && (
                      <Link href={`/products/${preview.slug}`} className="group block">
                        <div
                          className={`plate aspect-[16/11] w-full ${
                            preview.imageTone === "dark" ? "plate--dark" : ""
                          }`}
                        >
                          <Image
                            src={preview.image}
                            alt={preview.name}
                            fill
                            sizes="320px"
                            className="object-contain p-5 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                          />
                        </div>
                        <p className="mt-3.5 text-[15px] font-bold tracking-[-0.01em] text-ink [font-stretch:106%] group-hover:text-link-deep">
                          {preview.name}
                        </p>
                        <p className="mt-1 text-[13px] leading-snug font-semibold text-signal-ink">
                          {preview.tagline}
                        </p>
                        <p className="mt-2 text-[13px] leading-relaxed text-muted">
                          {preview.summary}
                        </p>
                      </Link>
                    )}
                  </div>
                </div>

                <div className="shell flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-rule py-4">
                  <Link href="/products" className="link-action">
                    All {products.length} product families
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                  <p className="text-[13px] text-muted">
                    Custom grain, grit and bond formulations available.
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        className={`fixed inset-0 z-[80] flex flex-col bg-surface transition-opacity duration-200 lg:hidden ${
          mobile ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
        aria-hidden={!mobile}
        inert={!mobile}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
      >
        <div className="shell flex h-[72px] shrink-0 items-center justify-between border-b border-rule">
          <Logo />
          <button
            ref={menuClose}
            type="button"
            onClick={() => setMobile(false)}
            aria-label="Close menu"
            className="flex h-11 w-11 items-center justify-center rounded-chip border border-rule bg-surface text-ink transition-colors hover:border-ink hover:bg-paper"
          >
            <Close className="h-5 w-5" />
          </button>
        </div>

        <div className="shell flex-1 overflow-y-auto py-5">
          <nav aria-label="Mobile">
            <details className="group border-b border-rule">
              <summary className="flex list-none items-center justify-between py-4 [&::-webkit-details-marker]:hidden">
                <span className="text-[15px] font-semibold tracking-[0.06em] text-ink uppercase">
                  Products
                </span>
                <Plus className="h-4 w-4 text-muted transition-transform duration-300 group-open:rotate-45" />
              </summary>
              <div className="pb-4">
                {products.length === 0 ? (
                  <p className="py-2 text-[14px] text-muted">
                    The product catalogue is temporarily unavailable.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {categories.map((category) => {
                      const items = products.filter(
                        (product) => product.category.slug === category.slug,
                      );
                      if (items.length === 0) return null;
                      return (
                        <div key={category.id}>
                          <Link
                            href={`/products?category=${category.slug}`}
                            className="flex items-center justify-between gap-2 py-1.5 text-[11px] font-semibold tracking-[0.06em] text-muted-2 uppercase"
                          >
                            {category.name}
                            <span className="font-mono text-[11px] font-medium tabular">
                              {items.length}
                            </span>
                          </Link>
                          <ul>
                            {items.map((product) => (
                              <li key={product.slug}>
                                <Link
                                  href={`/products/${product.slug}`}
                                  className="block py-2 text-[15px] text-ink"
                                >
                                  {product.name}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      );
                    })}
                    {categories.length === 0 &&
                      products.map((product) => (
                        <Link
                          key={product.slug}
                          href={`/products/${product.slug}`}
                          className="block py-2 text-[15px] text-ink"
                        >
                          {product.name}
                        </Link>
                      ))}
                  </div>
                )}
              </div>
            </details>

            {nav.slice(1).map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center justify-between border-b border-rule py-4 text-[15px] font-semibold tracking-[0.06em] text-ink uppercase"
              >
                {item.label}
                <ArrowUpRight className="h-4 w-4 text-muted-2" />
              </Link>
            ))}
          </nav>

          <div className="mt-7 space-y-3">
            <Link href="/contact" className="btn btn--signal w-full">
              Get a quote
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            {company?.phone || company?.whatsapp ? (
              <div className="grid grid-cols-2 gap-3">
                {company?.phone && (
                  <a href={telHref(company.phone)} className="btn btn--outline h-12 px-4">
                    Call us
                  </a>
                )}
                {company?.whatsapp && (
                  <a
                    href={company.whatsapp}
                    className="btn btn--outline h-12 px-4"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    WhatsApp
                  </a>
                )}
              </div>
            ) : null}
          </div>

          <div className="mt-9 border-t border-rule pt-6">
            <p className="label text-muted-2">{shortName}</p>
            <p className="mt-3 text-[14px] leading-relaxed text-muted">
              {company?.address ?? address.full}
            </p>
            {company?.email && (
              <a
                href={mailtoHref(company.email)}
                className="mt-3 inline-block text-[14px] font-medium text-link underline underline-offset-4 hover:text-link-deep"
              >
                {company.email}
              </a>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
