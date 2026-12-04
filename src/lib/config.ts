/**
 * Public settings, from NEXT_PUBLIC_* env vars (inlined at build time, so each name is read literally).
 * Without NEXT_PUBLIC_SHOWBUG_KEY the site still renders, and every demo says it is offline.
 */
const opt = (value: string | undefined) => value?.trim() || undefined;

export const SITE_URL = "https://demo.showbugai.com";
export const SHOWBUG_URL = "https://showbugai.com";
export const DOCS_URL = "https://showbugai.com/docs";
export const REPO_URL = "https://github.com/PriyabrataMo/showbug-demo";

export type DemoConfig = {
  /** The demo project's public key; undefined: the demo is offline. */
  publicKey?: string;
  apiUrl: string;
  loaderUrl: string;
  /** Cloudflare Turnstile's site key: the check runs only when it is set. */
  turnstileSiteKey?: string;
  /** The short video shown when the demo is busy or offline. */
  videoUrl?: string;
  /** Where the reports land: this repository's GitHub Issues. */
  issuesUrl: string;
};

export const config: DemoConfig = {
  publicKey: opt(process.env.NEXT_PUBLIC_SHOWBUG_KEY),
  apiUrl: (
    opt(process.env.NEXT_PUBLIC_SHOWBUG_API) ?? "https://api.showbugai.com"
  ).replace(/\/$/, ""),
  loaderUrl:
    opt(process.env.NEXT_PUBLIC_SHOWBUG_LOADER) ??
    "https://app.showbugai.com/sdk/loader.js",
  turnstileSiteKey: opt(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY),
  videoUrl: opt(process.env.NEXT_PUBLIC_DEMO_VIDEO_URL),
  issuesUrl: opt(process.env.NEXT_PUBLIC_ISSUES_URL) ?? `${REPO_URL}/issues`,
};
