"use client";

import { ExternalLinkIcon, LoaderCircleIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { DemoConfig } from "@/lib/config";
import {
  type DemoReport,
  type PollOutcome,
  issueMessage,
  pollReport,
  reportFetcher,
} from "@/lib/demo";

export type Started = { sessionId: string; viewToken: string };

/** The visitor's report, as the API shows it to them, filled in as it is written and filed. */
export function ReportView({
  config,
  publicKey,
  started,
  onAgain,
}: {
  config: DemoConfig;
  publicKey: string;
  started: Started;
  onAgain: () => void;
}) {
  const [report, setReport] = useState<DemoReport | null>(null);
  const [outcome, setOutcome] = useState<PollOutcome | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    heading.current?.focus();
    const stop = new AbortController();
    void pollReport(
      reportFetcher({ apiUrl: config.apiUrl, publicKey, ...started }),
      setReport,
      { signal: stop.signal },
    ).then((o) => !stop.signal.aborted && setOutcome(o));
    return () => stop.abort();
  }, [config.apiUrl, publicKey, started]);

  const issue = report?.issue;
  return (
    <Card aria-labelledby="demo-report">
      <CardHeader>
        <CardTitle>
          <h2
            id="demo-report"
            ref={heading}
            tabIndex={-1}
            className="text-lg font-semibold outline-none"
          >
            Your report
          </h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 text-sm">
        {outcome === "gone" ? (
          <p>
            This report is no longer available. Demo reports are deleted within
            a day.
          </p>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-3">
              <p role="status">{issueMessage(report, outcome === "slow")}</p>
              {issue?.status === "created" && issue.url && (
                <a href={issue.url} className={buttonVariants({ size: "sm" })}>
                  Open the issue on GitHub
                  <ExternalLinkIcon data-icon="inline-end" aria-hidden />
                </a>
              )}
              {outcome === "slow" && (
                <a
                  href={config.issuesUrl}
                  className={buttonVariants({ size: "sm", variant: "outline" })}
                >
                  See all reports
                </a>
              )}
            </div>
            {!report?.summary && outcome === null && (
              <p className="flex items-center gap-2 text-muted-foreground">
                <LoaderCircleIcon
                  className="size-4 animate-spin motion-reduce:animate-none"
                  aria-hidden
                />
                Writing the summary…
              </p>
            )}
            {report?.summary && (
              <>
                {report.title && (
                  <p className="text-base font-semibold">{report.title}</p>
                )}
                <Part title="Summary">
                  <p>{report.summary}</p>
                </Part>
                {(report.expected || report.actual) && (
                  <Part title="Expected vs actual">
                    <dl className="grid gap-1 sm:grid-cols-[auto_1fr] sm:gap-x-3">
                      <dt className="text-muted-foreground">Expected</dt>
                      <dd>{report.expected || "Not stated"}</dd>
                      <dt className="text-muted-foreground">Actual</dt>
                      <dd>{report.actual || "Not stated"}</dd>
                    </dl>
                  </Part>
                )}
                {report.reproSteps.length > 0 && (
                  <Part title="Steps to reproduce">
                    <ol className="list-decimal space-y-1 pl-5">
                      {report.reproSteps.map((step, i) => (
                        <li key={i}>{step}</li>
                      ))}
                    </ol>
                  </Part>
                )}
              </>
            )}
            {report && (
              <>
                {report.consoleErrors.length > 0 && (
                  <Part
                    title="Console errors"
                    count={report.consoleErrors.length}
                  >
                    <Pre>
                      {report.consoleErrors
                        .map((e) => `[${e.level}] ${e.message}`)
                        .join("\n")}
                    </Pre>
                  </Part>
                )}
                {report.failedRequests.length > 0 && (
                  <Part
                    title="Failed requests"
                    count={report.failedRequests.length}
                  >
                    <Pre>
                      {report.failedRequests
                        .map(
                          (r) =>
                            `${r.method} ${r.url} -> ${r.status || "network error"}`,
                        )
                        .join("\n")}
                    </Pre>
                  </Part>
                )}
                {report.transcript.length > 0 && (
                  <Part title="Transcript">
                    <ul aria-label="Transcript" className="space-y-1">
                      {report.transcript.map((t, i) => (
                        <li key={i}>
                          <span className="font-medium">
                            {t.role === "agent" ? "Assistant" : "You"}:
                          </span>{" "}
                          {t.text}
                        </li>
                      ))}
                    </ul>
                  </Part>
                )}
                <p className="text-xs text-muted-foreground">
                  Your team would also get the screen recording and a replay of
                  the page. They aren&apos;t shown here or published.
                </p>
              </>
            )}
          </>
        )}
        <button
          type="button"
          onClick={onAgain}
          className="text-sm font-medium underline underline-offset-4"
        >
          Report another bug
        </button>
      </CardContent>
    </Card>
  );
}

function Part({
  title,
  count,
  children,
}: {
  title: string;
  count?: number;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h3 className="mb-1.5 flex items-center gap-2 font-semibold">
        {title}
        {count !== undefined && <Badge variant="secondary">{count}</Badge>}
      </h3>
      {children}
    </section>
  );
}

function Pre({ children }: { children: string }) {
  return (
    <pre className="overflow-x-auto rounded-md bg-muted p-3 font-mono text-xs">
      {children}
    </pre>
  );
}
