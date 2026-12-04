import type { Metadata } from "next";
import type { Demo } from "./catalog";

/** A demo page's title, description and canonical URL. */
export function demoMetadata(demo: Demo): Metadata {
  const description = `${demo.tagline} Break something in ${demo.name}, a sample ${demo.kind.toLowerCase()} with planted bugs, report it out loud, and see the bug report Showbug writes.`;
  return {
    title: `${demo.name} (${demo.kind.toLowerCase()})`,
    description,
    alternates: { canonical: `/${demo.slug}` },
    openGraph: {
      url: `/${demo.slug}`,
      title: `Try Showbug on ${demo.name}`,
      description,
      // A page's openGraph replaces the layout's, file-based image included: name it again.
      images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
    },
  };
}
