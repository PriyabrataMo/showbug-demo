import { expect, test } from "@playwright/test";
import { API, LOADER, REPORT, fakeShowbug } from "./fixtures";

test("the widget's loader is not added until the visitor accepts", async ({
  page,
}) => {
  const loads = await fakeShowbug(page);
  await page.goto("/northwind");
  const consent = page.getByRole("checkbox", {
    name: /I understand. Show me the Report a problem button./,
  });
  await expect(consent).toBeVisible();
  await page.waitForTimeout(500);
  await expect(page.locator("#showbug-loader")).toHaveCount(0);
  expect(loads).toHaveLength(0);

  await consent.click();
  const script = page.locator("#showbug-loader");
  await expect(script).toHaveAttribute("src", LOADER);
  await expect(script).toHaveAttribute("data-key", "pk_e2e_demo");
  await expect(script).toHaveAttribute("data-api", API);
  await expect(script).toHaveAttribute("data-demo", "");
  await expect(page.locator("html")).toHaveAttribute(
    "data-showbug-loaded",
    "1",
  );
  expect(loads).toHaveLength(1);
  await expect(
    page.getByText("The Report a problem button is ready, bottom right."),
  ).toBeVisible();
});

test("after a report the page shows it, with its evidence and the public issue", async ({
  page,
}) => {
  await fakeShowbug(page, { report: REPORT });
  await page.goto("/northwind");
  await page.getByRole("checkbox").click();
  await expect(
    page.getByRole("heading", { name: "Your report" }),
  ).toBeVisible();
  await expect(page.getByText(REPORT.summary)).toBeVisible();
  await expect(
    page.getByText("Your report is now a public GitHub issue."),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Open the issue on GitHub" }),
  ).toHaveAttribute("href", REPORT.issue.url);
  await expect(page.getByText("POST /northwind/api/pay -> 500")).toBeVisible();
});

test("a busy demo offers the video and never shows the consent box", async ({
  page,
}) => {
  await fakeShowbug(page, { busy: true });
  await page.goto("/pulse");
  await expect(page.getByText("The demo is busy right now.")).toBeVisible();
  await expect(page.getByRole("checkbox")).toHaveCount(0);
  await expect(page.locator("#showbug-loader")).toHaveCount(0);
});

test.describe("on a browser that can't record", () => {
  test.use({
    userAgent:
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 14.5; rv:131.0) Gecko/20100101 Firefox/131.0",
  });
  test("it says so and offers no consent box", async ({ page }) => {
    await fakeShowbug(page);
    await page.goto("/brightcart");
    await expect(
      page.getByText("This demo needs desktop Chrome."),
    ).toBeVisible();
    await expect(page.getByRole("checkbox")).toHaveCount(0);
  });
});
