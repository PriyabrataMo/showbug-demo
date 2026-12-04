/**
 * The sample apps on the home page. Each one is a route of the same name (src/app/<slug>/) with planted bugs
 * that leave real evidence (a console error or a failed request) in the report. README: "Add a demo".
 */
export type Demo = {
  slug: string;
  name: string;
  kind: string;
  tagline: string;
  /** What is broken, said plainly, for the card and the page's guide. */
  bugs: string[];
  /** The first thing to try, shown as step 1 on the demo page. */
  tryFirst: string;
};

export const DEMOS: Demo[] = [
  {
    slug: "northwind",
    name: "Northwind Billing",
    kind: "Billing app",
    tagline: "Invoices, payments and a PDF export for a small SaaS.",
    bugs: [
      "Pay invoice fails with a server error",
      "Download PDF throws in the console",
      "The invoice total doesn't add up",
    ],
    tryFirst: "Click Pay invoice in the app below.",
  },
  {
    slug: "brightcart",
    name: "Brightcart",
    kind: "Shop checkout",
    tagline: "A cart and checkout for an online plant shop.",
    bugs: [
      "A valid coupon is rejected",
      "The cart count is wrong after removing an item",
    ],
    tryFirst: "Apply the coupon WELCOME10, or remove an item from the cart.",
  },
  {
    slug: "pulse",
    name: "Pulse",
    kind: "Analytics dashboard",
    tagline: "Traffic and signups for a product team.",
    bugs: [
      "The signups chart doesn't load",
      "The date filter is off by one day",
    ],
    tryFirst: "Pick a date range and press Apply.",
  },
];

export function demoBySlug(slug: string): Demo {
  const demo = DEMOS.find((d) => d.slug === slug);
  if (!demo) throw new Error(`no demo ${slug}`);
  return demo;
}
