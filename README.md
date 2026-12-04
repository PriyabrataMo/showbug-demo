# Showbug demos

**[demo.showbugai.com](https://demo.showbugai.com)**: sample apps with bugs planted in them, for trying
[Showbug](https://showbugai.com). Break something, click **Report a problem**, say what went wrong, and read the bug
report Showbug writes, with the steps, console errors and failed requests attached.

| Demo                                                      | What it is          | Planted bugs                                                                                           |
| --------------------------------------------------------- | ------------------- | ------------------------------------------------------------------------------------------------------ |
| [Northwind Billing](https://demo.showbugai.com/northwind) | Billing app         | Pay invoice → 500; Download PDF → TypeError in the console; the total doesn't add up                   |
| [Brightcart](https://demo.showbugai.com/brightcart)       | Shop checkout       | The advertised coupon → 422; the cart count stays the same after removing an item (console warning)    |
| [Pulse](https://demo.showbugai.com/pulse)                 | Analytics dashboard | The signups chart's request → 503; the date filter is a day early (the failed request's path shows it) |

All companies and data are made up.

## Reports are public

Each demo embeds the real Showbug widget, behind a consent box. A report's summary, steps, console errors, failed
requests and transcript become a **public issue in this repository** ([Issues](https://github.com/PriyabrataMo/showbug-demo/issues)).
The screen recording is never published and is deleted within a day. Reports go through a moderation check before
they are filed. Issues arrive through Showbug's API, not the issue form, which only points people to the demo.

## Run it locally

Needs [Bun](https://bun.sh) 1.3+.

```sh
bun install
cp .env.example .env.local   # optional: without a key the demos say "offline"
bun run dev                  # http://localhost:3000
```

The planted bugs work without a key; only reporting needs one. To report from localhost, the demo project must
allow `http://localhost:3000` as an origin, and recording needs desktop Chrome.

| Command                | What it does                                                                                                      |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `bun run lint`         | ESLint                                                                                                            |
| `bun run format:check` | Prettier                                                                                                          |
| `bun run typecheck`    | `next typegen` and `tsc --noEmit`                                                                                 |
| `bun run build`        | Production build                                                                                                  |
| `bun run test:e2e`     | Playwright smoke tests (builds with stand-in settings, port 3417; first time: `bunx playwright install chromium`) |

CI (`.github/workflows/ci.yml`) runs all of them on pull requests and on `main`.

## Settings

Public values only (they are inlined into the page at build time). Set them in Vercel for Production; a change needs
a redeploy.

| Name                             | Required      | What it is                                                                                                           |
| -------------------------------- | ------------- | -------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SHOWBUG_KEY`        | for reporting | The demo project's public key (`pk_...`). Unset: every demo shows "offline".                                         |
| `NEXT_PUBLIC_SHOWBUG_API`        | no            | Showbug's API. Default `https://api.showbugai.com`.                                                                  |
| `NEXT_PUBLIC_SHOWBUG_LOADER`     | no            | The widget's loader. Default `https://app.showbugai.com/sdk/loader.js`.                                              |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | no            | Cloudflare Turnstile site key. When set, visitors pass a check before recording (the API needs the matching secret). |
| `NEXT_PUBLIC_DEMO_VIDEO_URL`     | no            | A short video of a report, linked when the demo is busy or offline.                                                  |
| `NEXT_PUBLIC_ISSUES_URL`         | no            | Where reports land. Default this repository's Issues.                                                                |

## How a demo page works

1. `src/components/demo/demo-flow.tsx` asks the API whether the demo has room today (`POST /api/v1/demo/status`).
   When it's full, the page offers the video instead.
2. The visitor ticks the consent box. Only then is the loader script added, with `data-key`, `data-api` and
   `data-demo`. Other browsers than desktop Chrome get a note instead.
3. With `data-demo` the loader tells the page about the report (`showbug:demo` window events): the session id and
   a view token when it starts, then its end.
4. The page then polls `POST /api/v1/demo/sessions/{id}` with that token and shows the report, and the link to its
   GitHub issue once it's filed (`src/components/demo/report-view.tsx`).

Links between demos are plain `<a>` (full page loads): the loader stays for the life of a page.

## Add a demo

1. Add an entry to `src/lib/catalog.ts` (slug, name, kind, tagline, bugs, the first thing to try).
2. Make `src/app/<slug>/page.tsx` like the others: `demoMetadata(demo)` and `<DemoPage demo={demo}>` around your app.
3. Write the app as a client component in `src/app/<slug>/`. Plant 2–3 bugs that leave real evidence the widget
   captures: a failing request to a route of your own under `src/app/<slug>/api/` (the URL path is captured, the
   query string is not), or a `console.error` / `console.warn`. Keep names and data obviously fictional.
4. Add an icon for it in `src/app/page.tsx` (`ICONS`).
5. Add a test to `e2e/planted-bugs.spec.ts` that each bug fires its request or console message.
6. `bun run lint && bun run typecheck && bun run test:e2e`. The sitemap picks the page up from the catalog.

No API change is needed: every demo shares one demo project, and the issue's "Page" line tells them apart.

## License

[MIT](LICENSE)
