"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import type { Category, ProductCard, SiteCompany } from "@/lib/api";
import { address, mailtoHref, nav, shortName, telHref } from "@/lib/site";

import { CtaButton } from "./cta-button";
import { ArrowUpRight, Close, Mail, Menu, Phone, Plus, WhatsApp } from "./icons";
import { Logo } from "./logo";

type Props = {
  company: SiteCompany | null;
  categories: Category[];
  products: ProductCard[];
};

type Rgba = [number, number, number, number];

const imageAverageCache = new Map<string, Rgba | null>();

function channelLinear(value: number): number {
  const c = value / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function colorToRgba(ctx: CanvasRenderingContext2D, color: string): Rgba {
  ctx.clearRect(0, 0, 1, 1);
  ctx.fillStyle = "#000";
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 1, 1);
  const data = ctx.getImageData(0, 0, 1, 1).data;
  return [data[0], data[1], data[2], data[3] / 255];
}

function imageAverage(img: HTMLImageElement): Rgba | null {
  const key = img.currentSrc || img.src;
  if (!key) return null;
  if (imageAverageCache.has(key)) return imageAverageCache.get(key) ?? null;
  if (!img.complete || img.naturalWidth === 0) return null;
  try {
    const size = 24;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0, size, size);
    const data = ctx.getImageData(0, 0, size, size).data;
    let sr = 0;
    let sg = 0;
    let sb = 0;
    let sa = 0;
    for (let i = 0; i < data.length; i += 4) {
      const alpha = data[i + 3] / 255;
      sr += data[i] * alpha;
      sg += data[i + 1] * alpha;
      sb += data[i + 2] * alpha;
      sa += alpha;
    }
    const result: Rgba | null =
      sa === 0 ? null : [sr / sa, sg / sa, sb / sa, sa / (size * size)];
    imageAverageCache.set(key, result);
    return result;
  } catch {
    imageAverageCache.set(key, null);
    return null;
  }
}

// Estimates the rendered brightness behind the bar centre by compositing the
// elements at points under the bar (and its blur halo): background colours +
// sampled <img> pixels, averaged in sRGB to model the blurred backdrop.
function backdropLuminance(headerEl: HTMLElement, barEl: HTMLElement): number | null {
  const rect = barEl.getBoundingClientRect();
  const x = Math.min(window.innerWidth - 1, Math.max(0, rect.left + rect.width / 2));
  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;

  const samplePoint = (y: number): [number, number, number] | null => {
    const stack = document
      .elementsFromPoint(x, y)
      .filter((el) => !headerEl.contains(el));
    if (stack.length === 0) return null;
    let current: [number, number, number] = [246, 247, 244];
    let found = false;
    // elementsFromPoint is topmost-first; paint bottom-to-top.
    for (const el of stack.slice().reverse()) {
      if (el instanceof HTMLImageElement) {
        const avg = imageAverage(el);
        if (avg) {
          const [r, g, b, a] = avg;
          current = [
            r * a + current[0] * (1 - a),
            g * a + current[1] * (1 - a),
            b * a + current[2] * (1 - a),
          ];
          found = true;
        }
        continue;
      }
      const rgba = colorToRgba(ctx, getComputedStyle(el).backgroundColor);
      if (rgba[3] > 0.02) {
        const [r, g, b, a] = rgba;
        current =
          a >= 0.99
            ? [r, g, b]
            : [
                r * a + current[0] * (1 - a),
                g * a + current[1] * (1 - a),
                b * a + current[2] * (1 - a),
              ];
        found = true;
      }
    }
    return found ? current : null;
  };

  // Sample down the bar plus a 16px halo for the backdrop blur, then average
  // the sRGB samples (matches how blur mixes dark/light boundaries).
  const yStart = Math.max(0, rect.top - 16);
  const yEnd = Math.min(window.innerHeight - 1, rect.bottom + 16);
  const samples = 7;
  const sum: [number, number, number] = [0, 0, 0];
  let count = 0;
  for (let i = 0; i < samples; i += 1) {
    const y = yStart + ((yEnd - yStart) * i) / (samples - 1);
    const color = samplePoint(y);
    if (!color) continue;
    sum[0] += color[0];
    sum[1] += color[1];
    sum[2] += color[2];
    count += 1;
  }
  if (count === 0) return null;
  return (
    0.2126 * channelLinear(sum[0] / count) +
    0.7152 * channelLinear(sum[1] / count) +
    0.0722 * channelLinear(sum[2] / count)
  );
}

export function SiteHeader({ company, categories, products }: Props) {
  const pathname = usePathname();
  const [mega, setMega] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [overDark, setOverDark] = useState(true);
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
    let raf: number | null = null;
    const update = () => {
      raf = null;
      setScrolled(window.scrollY > 24);
      const headerEl = header.current;
      const barEl = headerEl?.querySelector<HTMLElement>("[data-header-bar]");
      const lum = headerEl && barEl ? backdropLuminance(headerEl, barEl) : null;
      if (lum !== null) {
        setOverDark(lum < 0.18);
        return;
      }
      // Fallback when sampling is unavailable: dark (chalk) at the top of dark
      // heroes / dark bands, light (ink) once over paper sections.
      const probeX = window.innerWidth / 2;
      const probeY = 32;
      const onDark =
        window.scrollY < 40 ||
        Array.from(document.querySelectorAll<HTMLElement>(".on-dark")).some((el) => {
          const rect = el.getBoundingClientRect();
          return (
            rect.top <= probeY &&
            rect.bottom >= probeY &&
            rect.left <= probeX &&
            rect.right >= probeX
          );
        });
      setOverDark(onDark);
    };
    const schedule = () => {
      if (raf !== null) return;
      raf = window.requestAnimationFrame(update);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("load", schedule);
    const t1 = window.setTimeout(schedule, 350);
    const t2 = window.setTimeout(schedule, 1200);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("load", schedule);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      if (raf !== null) window.cancelAnimationFrame(raf);
    };
  }, [pathname]);

  useEffect(() => {
    if (!mobile) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    menuClose.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobile(false);
        return;
      }
      if (event.key !== "Tab") return;
      const dialog = document.getElementById("mobile-menu");
      if (!dialog) return;
      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), summary, input, select, textarea, [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => el.offsetParent !== null && !el.hasAttribute("inert"));
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    const onResize = () => {
      if (window.innerWidth >= 1024) setMobile(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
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
  // No fill: blur only. Tone tracks the backdrop (dark hero/band → chalk,
  // light section → ink) so contrast holds at every scroll position.
  const darkTone = overDark;

  // Concentric geometry (see globals.css): controls share height h and the
  // gap g = (H − h) / 2 is the padding on all sides, so each control's pill
  // radius is h / 2. At top the bar is full-width/flush:
  //   mobile H 72, h 48, g 12; md+ H 76, h 48, g 14.
  // Scrolled it condenses to the floating pill:
  //   H 56, h 44, g 6, bar radius 28 = h/2 + g.
  // Nav p-1 (4px): inner item height = h − 8, item radius = navRadius − 4.
  const controlHeight = scrolled ? "h-11" : "h-12";
  const controlBox = scrolled ? "h-11 w-11" : "h-12 w-12";
  const controlRadius = scrolled ? "rounded-[22px]" : "rounded-[24px]";
  const navItemHeight = scrolled ? "h-9" : "h-10";
  const navItemRadius = scrolled ? "rounded-[18px]" : "rounded-[20px]";
  const navRadius = scrolled ? "rounded-[22px]" : "rounded-[24px]";
  const barRadius = scrolled ? "rounded-[28px]" : "rounded-none";

  const itemActive = darkTone
    ? "bg-chalk/20 text-chalk"
    : "bg-ink/10 text-ink";
  const itemIdle = darkTone
    ? "text-chalk/80 hover:bg-chalk/10 hover:text-chalk"
    : "text-ink/75 hover:bg-ink/5 hover:text-ink";

  return (
    <>
      <header ref={header} className="sticky top-0 z-50">
        <div className="relative">
          <div
            className={`flex h-[72px] items-center transition-[padding] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] md:h-[76px] ${
              scrolled ? "px-5 md:px-[34px] xl:px-[52px]" : "px-0"
            }`}
          >
            <div
              data-header-bar
              className={`mx-auto grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 backdrop-blur-[32px] transition-[height,max-width,padding,border-radius,background-color,color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] ${
                darkTone
                  ? "[--focus-ring:var(--color-signal)] text-chalk"
                  : "text-ink"
              } ${
                scrolled
                  ? "h-14 max-w-[1240px] px-1.5"
                  : "h-[72px] max-w-[100vw] px-3 md:h-[76px] md:px-3.5"
              } ${
                scrolled ? (darkTone ? "bg-white/[0.08]" : "bg-white/40") : "bg-transparent"
              } ${barRadius}`}
            >
              <Logo
                priority
                size={scrolled ? "xs" : "lg"}
                tone={darkTone ? "dark" : "light"}
                className={`[&>span>span]:transition-colors [&>span>span]:duration-300 [&>span>span:last-child]:hidden sm:[&>span>span:last-child]:block ${
                  darkTone
                    ? "[&>span>span:last-child]:text-chalk"
                    : "[&>span>span:last-child]:text-ink"
                }`}
              />

              <nav
                className={`hidden items-center gap-0.5 p-1 lg:flex ${controlHeight} ${navRadius}`}
                aria-label="Primary"
              >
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
                    className={`relative flex ${navItemHeight} items-center gap-1.5 ${navItemRadius} px-3.5 text-[12px] font-semibold tracking-[0.06em] uppercase transition-colors ${
                      mega || productsActive ? itemActive : itemIdle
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

                {nav.slice(1).map((item) => {
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`relative flex ${navItemHeight} items-center ${navItemRadius} px-3.5 text-[12px] font-semibold tracking-[0.06em] uppercase transition-colors ${
                        active ? itemActive : itemIdle
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </nav>

              <div className="flex items-center justify-self-end gap-2.5 sm:gap-3">
                {company?.phone && (
                  <>
                    <a
                      href={telHref(company.phone)}
                      className={`hidden min-h-10 items-center gap-2 text-[13px] font-semibold transition-colors xl:flex ${
                        darkTone ? "text-chalk hover:text-signal" : "text-ink hover:text-link"
                      }`}
                    >
                      <Phone
                        className={`h-3.5 w-3.5 transition-colors ${darkTone ? "text-signal" : "text-link"}`}
                      />
                      <span className="tabular">{company.phone}</span>
                    </a>
                  </>
                )}
                <CtaButton
                  href="/contact"
                  size={scrolled ? "sm" : "md"}
                  className="hidden sm:inline-flex"
                >
                  Get a quote
                </CtaButton>
                <button
                  ref={menuTrigger}
                  type="button"
                  onClick={() => setMobile(true)}
                  aria-label="Open menu"
                  aria-expanded={mobile}
                  aria-controls="mobile-menu"
                  className={`flex ${controlBox} items-center justify-center ${controlRadius} transition-colors lg:hidden ${
                    darkTone ? "text-chalk hover:bg-chalk/10" : "text-ink hover:bg-ink/10"
                  }`}
                >
                  <Menu className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Mega menu */}
          <div
            id="product-mega-menu"
            inert={!mega}
            onMouseEnter={openMega}
            onMouseLeave={scheduleClose}
            className={`absolute inset-x-0 top-full hidden transition-[opacity,transform] duration-200 lg:block ${
              mega
                ? "pointer-events-auto translate-y-0 opacity-100"
                : "pointer-events-none -translate-y-1 opacity-0"
            }`}
          >
            <div className="shell">
              <div className="glass glass--strong mx-auto max-h-[calc(100dvh-104px)] max-w-[1240px] overflow-y-auto overscroll-contain rounded-2xl">
                {categories.length === 0 || products.length === 0 ? (
                  <div className="px-6 py-10">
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
                    <div className="grid grid-cols-12 gap-10 px-6 py-7">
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
                                <span className="font-mono text-[11px] font-medium text-muted tabular">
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

                    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-rule px-6 py-4">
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
          </div>
        </div>
      </header>

      {/* Mobile drawer */}
      <div
        className={`fixed inset-0 z-[80] overflow-hidden lg:hidden ${
          mobile ? "pointer-events-auto" : "pointer-events-none"
        }`}
        aria-hidden={!mobile}
        inert={!mobile}
      >
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setMobile(false)}
          className={`absolute inset-0 cursor-pointer border-0 bg-ink/60 transition-opacity duration-300 ${
            mobile ? "opacity-100" : "opacity-0"
          }`}
        />
        <div
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className={`glass glass--strong absolute inset-y-0 right-0 flex w-[min(88vw,380px)] flex-col rounded-l-2xl transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            mobile ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex h-[72px] shrink-0 items-center justify-between border-b border-rule/70 px-5">
            <Logo className="[&>span>span:last-child]:text-ink/80" />
            <button
              ref={menuClose}
              type="button"
              onClick={() => setMobile(false)}
              aria-label="Close menu"
              className="glass glass--strong flex h-11 w-11 items-center justify-center rounded-[22px] text-ink transition-colors hover:border-ink"
            >
              <Close className="h-5 w-5" />
            </button>
          </div>

          <div className="flex flex-1 flex-col overflow-y-auto px-5 py-4">
            <nav aria-label="Mobile" className="flex flex-col">
              <details className="group border-b border-rule/70">
                <summary className="flex list-none items-center justify-between py-4 [&::-webkit-details-marker]:hidden">
                  <span className="flex items-center gap-3 text-[20px] leading-none font-bold tracking-[-0.015em] text-ink [font-stretch:108%]">
                    <span
                      aria-hidden
                      className={`h-0.5 bg-link transition-all duration-300 ${
                        productsActive ? "w-4" : "w-0 group-open:w-4"
                      }`}
                    />
                    Products
                  </span>
                  <Plus className="h-4 w-4 text-muted transition-transform duration-300 group-open:rotate-45" />
                </summary>
                <div className="pb-4 pl-7">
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
                              className="flex items-center justify-between gap-2 py-1.5 text-[11px] font-semibold tracking-[0.06em] text-muted uppercase"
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

              {nav.slice(1).map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className="group flex items-center gap-3 border-b border-rule/70 py-4 text-[20px] leading-none font-bold tracking-[-0.015em] text-ink [font-stretch:108%]"
                  >
                    <span
                      aria-hidden
                      className={`h-0.5 bg-link transition-all duration-300 ${
                        active ? "w-4" : "w-0 group-hover:w-4"
                      }`}
                    />
                    {item.label}
                    <ArrowUpRight
                      className={`ml-auto h-4 w-4 ${
                        active ? "text-link" : "text-muted"
                      }`}
                    />
                  </Link>
                );
              })}
            </nav>

            <div className="mt-auto pt-8">
              <div className="space-y-3">
                <CtaButton
                  href="/contact"
                  size="md"
                  className="w-full justify-between"
                >
                  Get a quote
                </CtaButton>
                {company?.phone || company?.whatsapp ? (
                  <div className="grid grid-cols-2 gap-3">
                    {company?.phone && (
                      <a
                        href={telHref(company.phone)}
                        onClick={() => setMobile(false)}
                        className="btn btn--outline h-12 gap-2 rounded-[24px] px-4"
                      >
                        <Phone className="h-3.5 w-3.5 text-link" />
                        Call us
                      </a>
                    )}
                    {company?.whatsapp && (
                      <a
                        href={company.whatsapp}
                        onClick={() => setMobile(false)}
                        className="btn btn--outline h-12 gap-2 rounded-[24px] px-4"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <WhatsApp className="h-3.5 w-3.5 text-link" />
                        WhatsApp
                      </a>
                    )}
                  </div>
                ) : null}
              </div>

              <div className="mt-7 border-t border-rule/70 pt-5">
                <p className="label text-muted">{shortName}</p>
                <p className="mt-2.5 text-[14px] leading-relaxed text-muted">
                  {company?.address ?? address.full}
                </p>
                {company?.email && (
                  <a
                    href={mailtoHref(company.email)}
                    onClick={() => setMobile(false)}
                    className="mt-2.5 inline-flex min-h-11 items-center gap-2 py-2 text-[14px] font-medium text-link underline underline-offset-4 hover:text-link-deep"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    {company.email}
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
