import type { Page } from "@playwright/test";

export const API = "https://api.e2e.test";
export const LOADER = "https://app.e2e.test/sdk/loader.js";

/** Console messages of the given types, as they arrive. */
export function consoleOf(page: Page, types = ["error", "warning"]) {
  const seen: string[] = [];
  page.on("console", (m) => {
    if (types.includes(m.type())) seen.push(m.text());
  });
  return seen;
}

/**
 * Stands in for the Showbug API and loader. The loader stub marks the page, and with `report` it plays a whole
 * report: it announces a started session, then its end, as the real loader does with data-demo.
 */
export async function fakeShowbug(
  page: Page,
  opts: { busy?: boolean; report?: object } = {},
) {
  const loads: string[] = [];
  await page.route(`${API}/api/v1/demo/status`, (route) =>
    route.fulfill({
      json: { busy: !!opts.busy, maxSessionSeconds: 90 },
      headers: { "Access-Control-Allow-Origin": "*" },
    }),
  );
  await page.route(`${API}/api/v1/demo/sessions/*`, (route) =>
    route.fulfill({
      json: opts.report ?? {},
      headers: { "Access-Control-Allow-Origin": "*" },
    }),
  );
  await page.route(LOADER, (route) => {
    loads.push(route.request().url());
    const play = opts.report
      ? `const tell = (d) => window.dispatchEvent(new CustomEvent("showbug:demo", { detail: d }));
         tell({ type: "started", sessionId: "ses_e2e", viewToken: "tok_e2e" });
         setTimeout(() => tell({ type: "done" }), 50);`
      : "";
    return route.fulfill({
      contentType: "text/javascript",
      body: `document.documentElement.dataset.showbugLoaded = "1"; ${play}`,
    });
  });
  return loads;
}

export const REPORT = {
  status: "ended",
  title: "Pay invoice fails with a server error",
  summary: "Paying INV-1042 shows 'Something went wrong' and nothing is paid.",
  expected: "The invoice is paid.",
  actual: "An error message, and the invoice stays open.",
  reproSteps: ["Open INV-1042", "Click Pay invoice"],
  transcript: [
    { role: "user", text: "I clicked pay and it just failed." },
    { role: "agent", text: "Thanks, what did you expect to happen?" },
  ],
  consoleErrors: [
    {
      level: "error",
      message: "Payment failed for INV-1042: HTTP 500 from /northwind/api/pay",
    },
  ],
  failedRequests: [{ method: "POST", url: "/northwind/api/pay", status: 500 }],
  browser: "Chrome",
  issue: {
    status: "created",
    url: "https://github.com/PriyabrataMo/showbug-demo/issues/1",
    reason: null,
  },
};
