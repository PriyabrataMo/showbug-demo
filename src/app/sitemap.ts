import type { MetadataRoute } from "next";
import { DEMOS } from "@/lib/catalog";
import { SITE_URL } from "@/lib/config";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    ...DEMOS.map((d) => ({
      url: `${SITE_URL}/${d.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
