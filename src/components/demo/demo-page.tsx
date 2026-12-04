import { ArrowLeftIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { DemoFlow } from "./demo-flow";
import type { Demo } from "@/lib/catalog";

/** A demo page: what it is, the guide and consent gate (or the report), then the sample app itself. */
export function DemoPage({
  demo,
  children,
}: {
  demo: Demo;
  children: React.ReactNode;
}) {
  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-5 py-8 md:px-8">
      <a
        href="/"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeftIcon className="size-3.5" aria-hidden />
        All demos
      </a>
      <div className="grid gap-6 lg:grid-cols-[1fr_minmax(0,26rem)] lg:items-start">
        <div className="space-y-3">
          <Badge variant="secondary">{demo.kind}</Badge>
          <h1 className="text-3xl font-semibold tracking-tight">{demo.name}</h1>
          <p className="max-w-xl text-muted-foreground">
            {demo.tagline} It stands in for your product, with Showbug&apos;s
            widget embedded the way a customer would add it. A few things in it
            are broken on purpose.
          </p>
          <details className="max-w-xl text-sm">
            <summary className="cursor-pointer font-medium">
              What&apos;s broken (spoilers)
            </summary>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
              {demo.bugs.map((bug) => (
                <li key={bug}>{bug}</li>
              ))}
            </ul>
          </details>
        </div>
        <DemoFlow tryFirst={demo.tryFirst} />
      </div>
      {children}
    </main>
  );
}
