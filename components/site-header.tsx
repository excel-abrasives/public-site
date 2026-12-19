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
  const [scrolled, setScrolled] = useState(false);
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

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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

  const solid = scrolled || mega;

  return (
    <>
      <header ref={header} className="fixed inset-x-0 top-0 z-50">
        <div
          className={`relative transition-colors duration-500 ${
            solid
              ? "border-b border-line bg-ink/92 backdrop-blur-xl"
              : "border-b border-transparent bg-gradient-to-b from-ink/90 via-ink/40 to-transparent"
          }`}
        >
          <div className="shell flex h-[72px] items-center justify-between gap-6 md:h-[84px]">
            <Logo priority />

            <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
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
                  className={`flex h-10 items-center gap-2 px-4 font-mono text-[11px] tracking-[0.16em] uppercase transition-colors ${
                    mega || pathname.startsWith("/products")
                      ? "text-signal"
                      : "text-chalk/85 hover:text-chalk"
                  }`}
                >
                  Products
                  <Plus
                    className={`h-3 w-3 transition-transform duration-300 ${
                      mega ? "rotate-45" : ""
                    }`}
                  />
                </button>
              </div>

              {nav.slice(1).map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={pathname === item.href ? "page" : undefined}
                  className={`flex h-10 items-center px-4 font-mono text-[11px] tracking-[0.16em] uppercase transition-colors ${
                    pathname === item.href
                      ? "text-signal"
                      : "text-chalk/85 hover:text-chalk"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="flex items-center gap-3">
              {company?.phone && (
                <>
                  <a
                    href={telHref(company.phone)}
                    className="hidden items-center gap-2 font-mono text-[11px] tracking-[0.08em] text-mute transition-colors hover:text-chalk xl:flex"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    {company.phone}
                  </a>
                  <span className="hidden h-5 w-px bg-line xl:block" />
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
                className="flex h-11 w-11 items-center justify-center border border-line text-chalk transition-colors hover:border-signal hover:text-signal lg:hidden"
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
            className={`absolute inset-x-0 top-full hidden max-h-[calc(100dvh-84px)] overflow-y-auto overscroll-contain border-b border-line bg-ink shadow-[0_30px_60px_-20px_rgba(0,0,0,0.95)] transition-[opacity,transform] duration-300 lg:block ${
              mega
                ? "pointer-events-auto translate-y-0 opacity-100"
                : "pointer-events-none -translate-y-2 opacity-0"
            }`}
          >
            {categories.length === 0 || products.length === 0 ? (
              <div className="shell py-10">
                <p className="font-mono text-[10px] tracking-[0.18em] text-mute-2 uppercase">
                  The product catalogue is temporarily unavailable.{" "}
                  <Link href="/products" className="text-signal underline underline-offset-4">
                    Open products
                  </Link>
                </p>
              </div>
            ) : (
              <>
                <div className="shell grid grid-cols-12 gap-10 py-10">
                  <div className="col-span-8 grid grid-cols-3 gap-8">
                    {categories.map((category) => (
                      <div key={category.id}>
                        <p className="eyebrow border-b border-line pb-3">
                          {String(category.sortIndex + 1).padStart(2, "0")} — {category.name}
                        </p>
                        <ul className="mt-4 space-y-0.5">
                          {products
                            .filter((product) => product.category.slug === category.slug)
                            .map((product) => (
                              <li key={product.slug}>
                                <Link
                                  href={`/products/${product.slug}`}
                                  onMouseEnter={() => setPreview(product)}
                                  onFocus={() => setPreview(product)}
                                  className="group flex items-center justify-between gap-3 py-2 text-[14.5px] text-chalk/80 transition-colors hover:text-chalk"
                                >
                                  <span className="flex items-baseline gap-2.5">
                                    <span className="font-mono text-[10px] text-mute-2">
                                      {String(product.sortIndex).padStart(2, "0")}
                                    </span>
                                    {product.name}
                                  </span>
                                  <ArrowUpRight className="h-3.5 w-3.5 -translate-x-1 text-signal opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
                                </Link>
                              </li>
                            ))}
                        </ul>
                      </div>
                    ))}
                  </div>

                  <div className="col-span-4 border-l border-line pl-8">
                    {preview && (
                      <Link href={`/products/${preview.slug}`} className="group block">
                        <div
                          className={`plate plate-ticks aspect-[16/11] w-full ${
                            preview.imageTone === "dark" ? "plate--dark" : ""
                          }`}
                        >
                          <Image
                            src={preview.image}
                            alt={preview.name}
                            fill
                            sizes="320px"
                            className="object-contain p-5 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
                          />
                        </div>
                        <p className="mt-4 font-mono text-[10px] tracking-[0.18em] text-signal uppercase">
                          {String(preview.sortIndex).padStart(2, "0")} / {preview.name}
                        </p>
                        <p className="mt-2 text-[13.5px] leading-relaxed text-mute">
                          {preview.tagline}
                        </p>
                      </Link>
                    )}
                  </div>
                </div>

                <div className="shell flex items-center justify-between border-t border-line py-4">
                  <Link
                    href="/products"
                    className="link-swipe font-mono text-[10.5px] tracking-[0.18em] text-chalk uppercase"
                  >
                    All {products.length} product families
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                  <p className="font-mono text-[10.5px] tracking-[0.18em] text-mute-2 uppercase">
                    Custom formulations available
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
        className={`fixed inset-0 z-[80] flex flex-col bg-ink transition-opacity duration-300 lg:hidden ${
          mobile ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
        aria-hidden={!mobile}
        inert={!mobile}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
      >
        <div className="shell flex h-[72px] shrink-0 items-center justify-between border-b border-line">
          <Logo />
          <button
            ref={menuClose}
            type="button"
            onClick={() => setMobile(false)}
            aria-label="Close menu"
            className="flex h-11 w-11 items-center justify-center border border-line text-chalk"
          >
            <Close className="h-5 w-5" />
          </button>
        </div>

        <div className="shell flex-1 overflow-y-auto py-6">
          <nav aria-label="Mobile">
            <details className="group border-b border-line">
              <summary className="flex cursor-pointer list-none items-center justify-between py-5 [&::-webkit-details-marker]:hidden">
                <span className="font-mono text-[12px] tracking-[0.18em] text-chalk uppercase">
                  Products
                </span>
                <Plus className="h-4 w-4 text-mute transition-transform duration-300 group-open:rotate-45" />
              </summary>
              <ul className="pb-4">
                {products.length === 0 ? (
                  <li className="py-2.5 text-[13px] text-mute">
                    The product catalogue is temporarily unavailable.
                  </li>
                ) : (
                  products.map((product) => (
                    <li key={product.slug}>
                      <Link
                        href={`/products/${product.slug}`}
                        className="flex items-baseline gap-3 py-2.5 text-[15px] text-chalk/80"
                      >
                        <span className="font-mono text-[10px] text-mute-2">
                          {String(product.sortIndex).padStart(2, "0")}
                        </span>
                        {product.name}
                      </Link>
                    </li>
                  ))
                )}
              </ul>
            </details>

            {nav.slice(1).map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center justify-between border-b border-line py-5 font-mono text-[12px] tracking-[0.18em] text-chalk uppercase"
              >
                {item.label}
                <ArrowUpRight className="h-4 w-4 text-mute" />
              </Link>
            ))}
          </nav>

          <div className="mt-8 space-y-4">
            <Link href="/contact" className="btn btn--signal w-full">
              Get a quote
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            {company?.phone || company?.whatsapp ? (
              <div className="grid grid-cols-2 gap-3">
                {company?.phone && (
                  <a href={telHref(company.phone)} className="btn btn--ghost h-12 px-4">
                    Call us
                  </a>
                )}
                {company?.whatsapp && (
                  <a
                    href={company.whatsapp}
                    className="btn btn--ghost h-12 px-4"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    WhatsApp
                  </a>
                )}
              </div>
            ) : null}
          </div>

          <div className="mt-10 border-t border-line pt-6">
            <p className="eyebrow">{shortName}</p>
            <p className="mt-3 text-[13px] leading-relaxed text-mute">
              {company?.address ?? address.full}
            </p>
            {company?.email && (
              <a
                href={mailtoHref(company.email)}
                className="mt-3 inline-block text-[13px] text-chalk underline decoration-line underline-offset-4"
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
