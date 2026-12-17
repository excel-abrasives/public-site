# Public Site — Excel Abrasives

Next.js 16 (App Router, TypeScript, Tailwind 4) marketing + catalogue website: home, products catalogue, product detail with variants + spec tables, about, contact, enquiry form, sitemap/robots/JSON-LD.

**Status:** API-backed — catalogue/content read from the backend public API (`/api/v1/public/*`) via `lib/api.ts` (Cache Components `"use cache"` + 5-minute `cacheLife`/`cacheTag`); enquiry posts through `app/api/enquiry/route.ts`; redirects handled by `proxy.ts` (real 301); `lib/products.ts` removed (seed snapshot vendored in `backend/prisma/seed-data/`). No database access here — only the backend touches MySQL. Deploy target: `www.excelabrasive.com` (Hostinger Node web app, Next standalone).

## Read first

1. [`../AGENTS.md`](../AGENTS.md) — master rules
2. [`../docs/apps/public-site.md`](../docs/apps/public-site.md) — target data layer, pages, SEO plan, acceptance
3. [`../docs/api-contract.md`](../docs/api-contract.md) — public endpoints + exact shapes
4. [`../docs/design-system.md`](../docs/design-system.md) — existing tokens (do not redesign)
5. [`../docs/flows.md`](../docs/flows.md) — enquiry flow, `on_site` visibility

## Run

```bash
npm ci --include=dev          # NODE_ENV=production is exported on this machine
npm run dev                   # http://localhost:3000 (backend must be on :4000)
```

`.env.local` (gitignored; `.env.example` is committed): `API_URL=http://localhost:4000` (server-only), `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (empty locally = widget hidden, backend dev bypass). No Turnstile secret lives here — the backend verifies tokens.

## Notes

- Next.js 16 is newer than most model training data — read `node_modules/next/dist/docs/` before writing Next code. `AGENTS.md` in this folder has the Next-generated rules block; keep it.
- `cacheComponents: true` + `partialPrefetching: true`: await `params`/`searchParams` inside a `<Suspense>` child, never at the page top; put `SiteHeader` (usePathname) in Suspense.
- Routes: `/`, `/products` (URL-driven `?category=&q=`), `/products/[slug]` (`ensureStatic = "navigation"`, Suspense child), `/industries`, `/about`, `/contact` (real enquiry form), `/pages/[slug]` (published pages only; placeholder static param because there is no pages-list endpoint), `/api/enquiry`, `proxy.ts` (301 redirect lookup), `sitemap.ts`/`robots.ts`.
- HTTP 404 status for dynamic routes is only reliable in the production build (`npm run build` + `npm run start`); `next dev` may stream a 200 with the 404 UI. Verify statuses with `curl -sI` against `next start`.
- API-down: every API-driven page renders a designed error state (`components/api-error.tsx`); never falls back to static catalogue data.
