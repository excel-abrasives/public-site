<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

---

## Excel Abrasives — public site rules (project)

Read the root [`../AGENTS.md`](../AGENTS.md), then [`../docs/apps/public-site.md`](../docs/apps/public-site.md), [`../docs/api-contract.md`](../docs/api-contract.md) and [`../docs/design-system.md`](../docs/design-system.md). The Next.js blocks above are generated — keep them; this section is ours.

- **You own**: the public website — pages, SEO, enquiry form, the API data layer (`lib/api.ts` server fetchers), and the `app/api/enquiry` route handler. Do not edit `../backend/`, `../web-portal/`, `../android-app/`, or `../docs/` (report doc changes needed).
- **No database access, no Prisma, no MySQL.** All content comes from the backend public API (`/api/v1/public/*`) via `lib/api.ts` using Cache Components (`"use cache"` + `cacheLife`/`cacheTag`, 5-minute revalidate; tags `site`, `catalogue`, `products`, `product:<slug>`, `industries`, `pages`). `lib/products.ts` is gone (the seed snapshot now lives in `backend/prisma/seed-data/`); `lib/site.ts` holds UI-only constants (nav, editorial copy, API-down address fallbacks), not catalogue data.
- **Only `on_site = true` products are public.** Hidden products are absent from listing, filters, detail (404), related, search and sitemap. Redirects: `proxy.ts` checks `/public/redirects?path=` for `/products/*` and `/pages/*` and returns a real **301**; pages also check redirects before `notFound()`.
- **Enquiry form**: real submission via `POST /api/enquiry` (Next route handler, strict validation, `quantity` folded into `message`) → backend `POST /api/v1/public/enquiries`; hidden honeypot `website` field; honest idle/submitting/success/error states; no fake submit, no silent mailto fallback as the primary path. Turnstile: the widget uses `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and sends `turnstileToken`; the **backend** verifies it with `TURNSTILE_SECRET_KEY` — this app never holds that secret.
- **Design**: follow the daylight-factory public-site world (`../docs/design-system.md` §1) — light paper ground (`#f6f7f4`) with white surfaces, deep steel-navy ink (`#12232e`), safety-yellow signal (`#ffe100`) as structural fill/CTA colour, steel-blue link accent (`#1c5d8c`). Archivo carries all UI/display (expanded display weight 700–800, `font-stretch: 115–125%`; 11–12px semibold uppercase labels/buttons/nav); JetBrains Mono only for real data/dimensions. Corners 3–4px, subtle offset shadows on hover only. White/light surfaces are the default; dark steel-navy bands are used only for rhythm (process, close note, footer). No eyebrows/kickers, no hero stat cards, no icon-card page scaffolds, no nested cards, no glow/blur/glass/gradient text, no emoji icons. Use existing `public/images/**` only via `next/image` with meaningful alt text. Keep AA contrast, visible `:focus-visible` rings, min 11px UI text, mobile-first with no overflow at 360px. All company/contact/social/analytics content comes from `/api/v1/public/site` — no hardcoded company data in components (`lib/site.ts` address constants are API-down fallbacks only).
- **SEO**: server-rendered HTML, per-page metadata/canonical, JSON-LD (`Organization`/`LocalBusiness`, `Product`, `BreadcrumbList`), sitemap from the API, robots disallow `/api`, OG/Twitter, `next/image` with alt text.
- **Next 16**: read `node_modules/next/dist/docs/` before writing Next code; `cacheComponents` + `partialPrefetching` are on — await `params`/`searchParams` inside a `<Suspense>` child (never at the page top), wrap `SiteHeader` (usePathname) in Suspense, and check the dev/build log for errors, not just HTTP 200. With `ensureStatic = "navigation"` (product and page routes), correct HTTP 404s appear in production (`next build` + `next start`); `next dev` may stream a 200 with the 404 UI for dynamic routes — verify status codes against the production build.
- **Ponytail**: smallest complete change; reuse existing components; no new UI libraries; no speculative abstraction.

### Verify before reporting

```bash
npm ci --include=dev
npx tsc --noEmit && npm run lint && npm run build
# npm run dev on :3000 with the backend on :4000 (API_URL)
```

Check rendered HTML (metadata, JSON-LD, canonical), hidden-product 404 + absence from listing/sitemap, redirect 301, real enquiry submission stored in the backend, and the API-down state. Report files changed, commands + results, what you exercised, doc changes needed, risks.
