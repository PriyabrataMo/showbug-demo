import { expect, test } from "@playwright/test";
import { consoleOf } from "./fixtures";

test("Northwind: Pay invoice fails with a 500, Download PDF throws, the total is wrong", async ({
  page,
}) => {
  const logged = consoleOf(page);
  await page.goto("/northwind");
  const pay = page.waitForResponse("**/northwind/api/pay");
  await page.getByRole("button", { name: "Pay invoice" }).click();
  expect((await pay).status()).toBe(500);
  await expect(
    page.getByText("Something went wrong. Please try again."),
  ).toBeVisible();
  await page.getByRole("button", { name: "Download PDF" }).click();
  await expect
    .poll(() => logged.join("\n"))
    .toContain("Payment failed for INV-1042: HTTP 500 from /northwind/api/pay");
  await expect
    .poll(() => logged.join("\n"))
    .toMatch(/Invoice export failed: TypeError/);
  await expect(page.getByText("$185.00").last()).toBeVisible(); // the lines add up to $195.00
});

test("Brightcart: the advertised coupon is refused with a 422, removing an item leaves the count", async ({
  page,
}) => {
  const logged = consoleOf(page);
  await page.goto("/brightcart");
  await page.getByLabel("Coupon code").fill("WELCOME10");
  const coupon = page.waitForResponse("**/brightcart/api/coupon");
  await page.getByRole("button", { name: "Apply" }).click();
  expect((await coupon).status()).toBe(422);
  await expect(page.getByText("This coupon isn't valid.")).toBeVisible();
  await expect
    .poll(() => logged.join("\n"))
    .toContain("Coupon WELCOME10 rejected: HTTP 422");

  await expect(page.getByTestId("cart-count")).toHaveText("3");
  await page.getByRole("button", { name: "Remove Monstera" }).click();
  await expect(page.getByRole("button", { name: /^Remove / })).toHaveCount(2);
  await expect(page.getByTestId("cart-count")).toHaveText("3");
  await expect
    .poll(() => logged.join("\n"))
    .toContain("[cart] badge not updated");
});

test("Pulse: the chart's request fails with a 503 and the date filter asks for the day before", async ({
  page,
}) => {
  const logged = consoleOf(page);
  const first = page.waitForResponse("**/pulse/api/signups/**");
  await page.goto("/pulse");
  const res = await first;
  expect(res.status()).toBe(503);
  expect(res.url()).toContain("/pulse/api/signups/2026-10-31/2026-11-06");
  await expect(page.getByText("Couldn't load the chart.")).toBeVisible();
  await expect(page.getByTestId("range-label")).toHaveText(
    "Showing Oct 31 – Nov 6",
  );

  await page.getByLabel("From", { exact: true }).fill("2026-11-10");
  await page.getByLabel("To", { exact: true }).fill("2026-11-12");
  const next = page.waitForResponse("**/pulse/api/signups/**");
  await page.getByRole("button", { name: "Apply" }).click();
  expect((await next).url()).toContain(
    "/pulse/api/signups/2026-11-09/2026-11-11",
  );
  await expect(page.getByTestId("range-label")).toHaveText(
    "Showing Nov 9 – Nov 11",
  );
  await expect
    .poll(() => logged.join("\n"))
    .toContain(
      "Signups chart failed to load: HTTP 503 from /pulse/api/signups/2026-11-09/2026-11-11",
    );
});
