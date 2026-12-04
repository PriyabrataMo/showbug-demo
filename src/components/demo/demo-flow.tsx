"use client";

import {
  type RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { CheckCircle2Icon, MicIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { DemoBusy, DemoOffline, NeedsChrome } from "./notices";
import { ReportView, type Started } from "./report-view";
import { config } from "@/lib/config";
import { CONSENT_POINTS, canRecord, demoPost, readyToRecord } from "@/lib/demo";

type DemoEvent =
  | ({ type: "started" } & Started)
  | { type: "done" | "error" }
  | { type: "refused"; status?: number; code?: string };

type Turnstile = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  reset: (id: string) => void;
};

export const LOADER_ID = "showbug-loader";
const noop = () => () => {};

/**
 * The guide, the consent gate and the payoff page around a sample app. The widget's script is added only after
 * the visitor agrees, with `data-demo` so the loader tells this page how the report goes (window events).
 */
export function DemoFlow({ tryFirst }: { tryFirst: string }) {
  const publicKey = config.publicKey;
  // The server cannot know the browser: undefined until hydrated.
  const supported = useSyncExternalStore(
    noop,
    () => canRecord(navigator),
    () => undefined,
  );
  const [busy, setBusy] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [challenge, setChallenge] = useState<string | null>(null);
  const [started, setStarted] = useState<Started | null>(null);
  const [ended, setEnded] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const live = !!publicKey && supported === true && !busy;
  const resetChallenge = useTurnstile(
    box,
    live ? config.turnstileSiteKey : undefined,
    setChallenge,
  );
  const ready = readyToRecord({
    accepted,
    challengeRequired: !!config.turnstileSiteKey,
    challengeToken: challenge,
  });

  // Is there room today? A busy demo offers the video before anyone records.
  useEffect(() => {
    if (!publicKey || supported !== true) return;
    void demoPost(config.apiUrl, publicKey, "/api/v1/demo/status", {})
      .then((r) => (r.ok ? r.json() : null))
      .then((s: { busy?: boolean } | null) => s?.busy && setBusy(true))
      .catch(() => {});
  }, [publicKey, supported]);

  // The widget's own events: the session's id and token, its end, a refusal.
  useEffect(() => {
    const listen = (e: Event) => {
      const event = (e as CustomEvent<DemoEvent>).detail;
      if (event.type === "started") {
        setStarted({ sessionId: event.sessionId, viewToken: event.viewToken });
        setEnded(false);
        resetChallenge(); // a token is good once: the next report needs another
      } else if (event.type === "done") setEnded(true);
      else if (event.type === "refused") {
        if (event.code === "demo_busy") setBusy(true);
        resetChallenge();
      }
    };
    window.addEventListener("showbug:demo", listen);
    return () => window.removeEventListener("showbug:demo", listen);
  }, [resetChallenge]);

  // The widget appears only after consent, and once: the loader keeps its button for the life of the page.
  useEffect(() => {
    if (!publicKey || !ready || busy || document.getElementById(LOADER_ID))
      return;
    const script = document.createElement("script");
    script.id = LOADER_ID;
    script.src = config.loaderUrl;
    script.dataset.key = publicKey;
    script.dataset.api = config.apiUrl;
    script.dataset.demo = "";
    script.dataset.label = "Report a problem";
    document.body.append(script);
  }, [publicKey, ready, busy]);
  // The loader reads the Turnstile token as the session starts.
  useEffect(() => {
    const script = document.getElementById(LOADER_ID);
    if (script) script.dataset.challenge = challenge ?? "";
  }, [challenge, ready]);

  if (publicKey && started && ended)
    return (
      <ReportView
        key={started.sessionId}
        config={config}
        publicKey={publicKey}
        started={started}
        onAgain={() => {
          setStarted(null);
          setEnded(false);
        }}
      />
    );

  return (
    <Card aria-labelledby="demo-guide">
      <CardHeader>
        <CardTitle>
          <h2 id="demo-guide" className="flex items-center gap-2 text-lg">
            <MicIcon className="size-4 text-primary" aria-hidden />
            Try it: report a bug out loud
          </h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 text-sm">
        <ol className="list-decimal space-y-1 pl-5">
          <li>{tryFirst}</li>
          <li>
            Click <strong>Report a problem</strong> (bottom right).
          </li>
          <li>Say what went wrong. A voice assistant asks a few questions.</li>
        </ol>
        <p className="text-muted-foreground">
          Reports are at most 90 seconds. When you&apos;re done you&apos;ll see
          the report your team would get.
        </p>

        {!publicKey && <DemoOffline videoUrl={config.videoUrl} />}
        {publicKey && supported === false && <NeedsChrome />}
        {publicKey && supported === true && busy && (
          <DemoBusy videoUrl={config.videoUrl} />
        )}
        {live && (
          <div className="rounded-lg border border-border p-4">
            <h3 className="font-semibold">Before you record</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {CONSENT_POINTS.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <Label className="mt-3 flex items-start gap-2 font-medium">
              <Checkbox
                className="mt-0.5"
                checked={accepted}
                onCheckedChange={(v) => setAccepted(v === true)}
              />
              I understand. Show me the Report a problem button.
            </Label>
            {config.turnstileSiteKey && (
              <div ref={box} className="mt-3 min-h-[65px]" />
            )}
            {ready && (
              <p
                role="status"
                className="mt-3 flex items-center gap-2 text-muted-foreground"
              >
                <CheckCircle2Icon
                  className="size-4 text-emerald-600 dark:text-emerald-400"
                  aria-hidden
                />
                The Report a problem button is ready, bottom right.
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/** Cloudflare Turnstile in `box`, loaded only when a site key is set. Returns a reset that asks for a fresh token. */
function useTurnstile(
  box: RefObject<HTMLDivElement | null>,
  siteKey: string | undefined,
  onToken: (token: string | null) => void,
) {
  const widget = useRef<string | null>(null);
  useEffect(() => {
    const el = box.current;
    if (!siteKey || !el) return;
    const render = () => {
      const ts = (window as { turnstile?: Turnstile }).turnstile;
      if (!ts || widget.current) return;
      widget.current = ts.render(el, {
        sitekey: siteKey,
        callback: (token: string) => onToken(token),
        "expired-callback": () => onToken(null),
        "error-callback": () => onToken(null),
      });
    };
    if ((window as { turnstile?: Turnstile }).turnstile) {
      render();
      return;
    }
    const script = document.createElement("script");
    script.src =
      "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.onload = render;
    document.head.append(script);
  }, [box, siteKey, onToken]);
  return useCallback(() => {
    const ts = (window as { turnstile?: Turnstile }).turnstile;
    if (ts && widget.current) {
      onToken(null);
      ts.reset(widget.current);
    }
  }, [onToken]);
}
