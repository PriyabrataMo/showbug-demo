import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/config";

/** Unlike the app's in-app /demo, this site is meant to be found. The planted-bug endpoints are not pages. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/*/api/"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
