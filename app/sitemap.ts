import type { MetadataRoute } from "next";

import { products } from "@/lib/products";
import { company } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: company.url, lastModified: now, changeFrequency: "monthly", priority: 1 },
    {
      url: `${company.url}/products`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    { url: `${company.url}/about`, lastModified: now, changeFrequency: "yearly", priority: 0.6 },
    {
      url: `${company.url}/contact`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.8,
    },
  ];

  const productRoutes: MetadataRoute.Sitemap = products.map((product) => ({
    url: `${company.url}/products/${product.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...productRoutes];
}
