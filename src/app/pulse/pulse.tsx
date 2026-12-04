"use client";

import { ActivityIcon, RefreshCwIcon, TriangleAlertIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

/**
 * "Pulse", a sample analytics dashboard. Planted bugs, each with evidence in the report: the signups chart's
 * request fails (a 503 and a console error), and the date filter shows and asks for the range a day early (the
 * failed request's path carries the wrong dates).
 */

const DAY = 86_400_000;
const parse = (iso: string) => Date.parse(`${iso}T00:00:00Z`);
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const label = (ms: number) =>
  new Date(ms).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });

/** Made-up but stable numbers for any day. */
function metrics(ms: number) {
  const n = Math.round(ms / DAY);
  const visitors = 1200 + ((n * 37) % 400);
  const signups = 40 + ((n * 13) % 25);
  return { visitors, signups };
}

/** Planted: "convert to the warehouse's day boundary" shifts both ends back one day. */
function range(from: string, to: string) {
  return { start: parse(from) - DAY, end: parse(to) - DAY };
}

export function Pulse() {
  const [from, setFrom] = useState("2026-11-01");
  const [to, setTo] = useState("2026-11-07");
  const [applied, setApplied] = useState(() =>
    range("2026-11-01", "2026-11-07"),
  );
  const [chart, setChart] = useState<"loading" | "failed">("loading");

  // Bumped by Retry: the chart asks again for the same range.
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let gone = false;
    const path = `/pulse/api/signups/${iso(applied.start)}/${iso(applied.end)}`;
    void fetch(path)
      .catch(() => null)
      .then((res) => {
        if (gone || res?.ok) return;
        console.error(
          `Signups chart failed to load: HTTP ${res?.status ?? "network error"} from ${path}`,
        );
        setChart("failed");
      });
    return () => {
      gone = true;
    };
  }, [applied, attempt]);

  const days: number[] = [];
  for (let d = applied.start; d <= applied.end && days.length < 62; d += DAY)
    days.push(d);
  const rows = days.map((d) => ({ day: d, ...metrics(d) }));
  const visitors = rows.reduce((s, r) => s + r.visitors, 0);
  const signups = rows.reduce((s, r) => s + r.signups, 0);

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-sm">
      <div className="flex items-center justify-between border-b border-border px-5 py-3">
        <p className="flex items-center gap-2 font-semibold">
          <ActivityIcon className="size-4 text-violet-600" aria-hidden />
          Pulse
        </p>
        <nav
          aria-label="Pulse"
          className="flex gap-4 text-sm text-muted-foreground"
        >
          <span className="font-medium text-foreground">Overview</span>
          <span>Funnels</span>
          <span className="hidden sm:inline">Retention</span>
        </nav>
      </div>

      <div className="space-y-5 p-5">
        <form
          className="flex flex-wrap items-end gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!from || !to || from > to) return;
            setChart("loading");
            setApplied(range(from, to));
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="pulse-from">From</Label>
            <Input
              id="pulse-from"
              type="date"
              value={from}
              min="2026-10-01"
              max="2026-12-04"
              onChange={(e) => setFrom(e.target.value)}
              data-showbug-unmask
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="pulse-to">To</Label>
            <Input
              id="pulse-to"
              type="date"
              value={to}
              min="2026-10-01"
              max="2026-12-04"
              onChange={(e) => setTo(e.target.value)}
              data-showbug-unmask
            />
          </div>
          <Button type="submit">Apply</Button>
          <p
            className="text-sm text-muted-foreground"
            data-testid="range-label"
          >
            Showing {label(applied.start)} – {label(applied.end)}
          </p>
        </form>

        <div className="grid gap-3 sm:grid-cols-3">
          <Tile name="Visitors" value={visitors.toLocaleString("en-US")} />
          <Tile name="Signups" value={signups.toLocaleString("en-US")} />
          <Tile
            name="Conversion"
            value={`${visitors ? ((signups / visitors) * 100).toFixed(1) : "0.0"}%`}
          />
        </div>

        <section
          aria-labelledby="pulse-chart"
          className="rounded-lg border border-border p-4"
        >
          <h2 id="pulse-chart" className="font-medium">
            Signups per day
          </h2>
          <div className="mt-3 grid h-44 place-items-center rounded-md bg-muted/50">
            {chart === "loading" ? (
              <p className="text-sm text-muted-foreground">Loading chart…</p>
            ) : (
              <div role="alert" className="space-y-2 text-center text-sm">
                <p className="flex items-center justify-center gap-2 font-medium">
                  <TriangleAlertIcon
                    className="size-4 text-amber-600"
                    aria-hidden
                  />
                  Couldn&apos;t load the chart.
                </p>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setChart("loading");
                    setAttempt((n) => n + 1);
                  }}
                >
                  <RefreshCwIcon data-icon="inline-start" aria-hidden />
                  Retry
                </Button>
              </div>
            )}
          </div>
        </section>

        <section aria-labelledby="pulse-daily">
          <h2 id="pulse-daily" className="mb-2 font-medium">
            Daily breakdown
          </h2>
          <div className="rounded-lg border border-border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Day</TableHead>
                  <TableHead className="text-right">Visitors</TableHead>
                  <TableHead className="text-right">Signups</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((r) => (
                  <TableRow key={r.day}>
                    <TableCell>{label(r.day)}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {r.visitors.toLocaleString("en-US")}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {r.signups}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </section>
      </div>
    </div>
  );
}

function Tile({ name, value }: { name: string; value: string }) {
  return (
    <div className="rounded-lg border border-border p-4">
      <p className="text-sm text-muted-foreground">{name}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p>
    </div>
  );
}
