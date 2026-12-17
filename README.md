# Public Site — Excel Abrasives

Next.js 16 (App Router, TypeScript, Tailwind 4) marketing + catalogue website: home, products catalogue, product detail with variants + spec tables, about, contact, enquiry form, sitemap/robots/JSON-LD.

**Status:** existing prototype in this folder, still reading static data (`lib/products.ts`, `lib/site.ts`). Target: read all catalogue content from the backend public API (`/api/v1/public/*`) with ISR; the enquiry form posts through a Next route handler to the backend. The static dataset becomes the backend seed source, then is removed.

## Read first

1. [`../AGENTS.md`](../AGENTS.md) — master rules
2. [`../docs/apps/public-site.md`](../docs/apps/public-site.md) — target data layer, pages, SEO plan, acceptance
3. [`../docs/api-contract.md`](../docs/api-contract.md) — public endpoints + exact shapes
4. [`../docs/design-system.md`](../docs/design-system.md) — existing tokens (do not redesign)
5. [`../docs/flows.md`](../docs/flows.md) — enquiry flow, `on_site` visibility

## Run

```bash
npm ci --include=dev          # NODE_ENV=production is exported on this machine
npm run dev                   # http://localhost:3000
# backend must be running on :4000 (API_URL=http://localhost:4000) once the API layer is wired
```

## Notes

- Next.js 16 is newer than most model training data — read `node_modules/next/dist/docs/` before writing Next code. `AGENTS.md` in this folder has the Next-generated rules block; keep it.
- `cacheComponents: true` is enabled: pages awaiting `searchParams`/`cookies`/fetch at the root need `<Suspense>`.
- No database access here — only the backend touches MySQL. Deploy target: `www.excelabrasive.com` (Hostinger Node web app, Next standalone).
