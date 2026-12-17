import type { MetadataRoute } from "next";
import { cacheLife, cacheTag } from "next/cache";

import { getAllProducts, getCategories, getSite } from "@/lib/api";

function baseUrl(siteUrl?: string): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL ||
    siteUrl ||
    "https://www.excelabrasive.com"
  ).replace(/\/+$/, "");
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 300, expire: 600 });
  cacheTag("site", "catalogue", "products");

  const now = new Date();
  const [site, categoriesResult, productsResult] = await Promise.all([
    getSite(),
    getCategories(),
    getAllProducts(),
  ]);

  const base = baseUrl(site.ok ? site.data.company.url : undefined);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: base, lastModified: now, changeFrequency: "monthly", priority: 1 },
    {
      url: `${base}/products`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${base}/industries`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    { url: `${base}/about`, lastModified: now, changeFrequency: "yearly", priority: 0.6 },
    {
      url: `${base}/contact`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.8,
    },
  ];

  // Public catalogue only: /public/products already excludes on_site=false.
  const productRoutes: MetadataRoute.Sitemap = productsResult.ok
    ? productsResult.data.map((product) => ({
        url: `${base}/products/${product.slug}`,
        lastModified: now,
        changeFrequency: "monthly",
        priority: 0.8,
      }))
    : [];

  const categoryRoutes: MetadataRoute.Sitemap = categoriesResult.ok
    ? categoriesResult.data.map((category) => ({
        url: `${base}/products?category=${category.slug}`,
        lastModified: now,
        changeFrequency: "monthly",
        priority: 0.7,
      }))
    : [];

  return [...staticRoutes, ...productRoutes, ...categoryRoutes];
}
