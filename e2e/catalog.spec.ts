import { expect, test } from "@playwright/test";

test("the catalog shows what Showbug is, how the demo works, and a card per sample app", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/Showbug live demos/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Report a bug out loud",
  );
  await expect(page.getByText("Reports here are public.")).toBeVisible();
  await expect(
    page.getByRole("link", { name: "See what others reported" }),
  ).toHaveAttribute(
    "href",
    "https://github.com/PriyabrataMo/showbug-demo/issues",
  );
  await expect(
    page.getByRole("heading", { name: "How the demo works" }),
  ).toBeVisible();
  for (const [name, href] of [
    ["Northwind Billing", "/northwind"],
    ["Brightcart", "/brightcart"],
    ["Pulse", "/pulse"],
  ]) {
    await expect(page.getByRole("link", { name, exact: true })).toHaveAttribute(
      "href",
      href,
    );
  }
  await page.getByRole("link", { name: "Brightcart", exact: true }).click();
  await expect(page).toHaveURL(/\/brightcart$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Brightcart" }),
  ).toBeVisible();
});

test("the site is indexable, with a sitemap of every demo and a canonical URL", async ({
  page,
  request,
}) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Allow: /");
  expect(robots).toContain("Sitemap: https://demo.showbugai.com/sitemap.xml");
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const slug of ["northwind", "brightcart", "pulse"])
    expect(sitemap).toContain(`https://demo.showbugai.com/${slug}`);
  await page.goto("/pulse");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://demo.showbugai.com/pulse",
  );
  await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
  expect((await request.get("/opengraph-image")).status()).toBe(200);
});
