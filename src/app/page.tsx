import {
  ArrowRightIcon,
  BarChart3Icon,
  FileTextIcon,
  GlobeIcon,
  MessageSquareWarningIcon,
  MicIcon,
  MousePointerClickIcon,
  ReceiptIcon,
  ShoppingCartIcon,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DEMOS } from "@/lib/catalog";
import { DOCS_URL, SHOWBUG_URL, config } from "@/lib/config";

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  northwind: ReceiptIcon,
  brightcart: ShoppingCartIcon,
  pulse: BarChart3Icon,
};

const STEPS = [
  {
    icon: MousePointerClickIcon,
    title: "Break something",
    text: "Open a sample app and click around. Each one has a few bugs planted in it.",
  },
  {
    icon: MicIcon,
    title: "Report it out loud",
    text: "Click Report a problem and say what went wrong. A voice assistant asks a few questions.",
  },
  {
    icon: FileTextIcon,
    title: "Read the report",
    text: "See the summary, steps, console errors and failed requests Showbug wrote, and the issue it filed.",
  },
];

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-6xl space-y-14 px-5 py-10 md:px-8 md:py-14">
      <section className="max-w-3xl space-y-5">
        <Badge variant="secondary">Live demo · no signup</Badge>
        <h1 className="text-4xl font-semibold tracking-tight text-balance md:text-5xl">
          Report a bug out loud, and see the ticket Showbug writes.
        </h1>
        <p className="text-lg text-muted-foreground text-pretty">
          Showbug is a widget for your app: your users say what went wrong, and
          your team gets a bug report with the steps, console errors and failed
          requests already attached. Try it on one of the sample apps below.
        </p>
        <div className="flex flex-wrap gap-3">
          <a href="#demos" className={buttonVariants({ size: "lg" })}>
            Pick a demo
            <ArrowRightIcon data-icon="inline-end" aria-hidden />
          </a>
          <a
            href={SHOWBUG_URL}
            className={buttonVariants({ size: "lg", variant: "outline" })}
          >
            <GlobeIcon data-icon="inline-start" aria-hidden />
            About Showbug
          </a>
        </div>
      </section>

      <Alert>
        <MessageSquareWarningIcon />
        <AlertTitle>Reports here are public.</AlertTitle>
        <AlertDescription>
          <p>
            Each report&apos;s summary and the transcript of what you say become
            a public GitHub issue in this site&apos;s repository. The screen
            recording is never published and is deleted within a day. Please
            don&apos;t say anything personal.{" "}
            <a
              href={config.issuesUrl}
              className="font-medium text-foreground underline underline-offset-4"
            >
              See what others reported
            </a>
            .
          </p>
        </AlertDescription>
      </Alert>

      <section aria-labelledby="how" className="space-y-5">
        <h2 id="how" className="text-2xl font-semibold tracking-tight">
          How the demo works
        </h2>
        <ol className="grid gap-4 md:grid-cols-3">
          {STEPS.map((step, i) => (
            <li
              key={step.title}
              className="rounded-xl border border-border p-5"
            >
              <div className="flex items-center gap-3">
                <span className="grid size-8 place-items-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                  {i + 1}
                </span>
                <step.icon
                  className="size-4 text-muted-foreground"
                  aria-hidden
                />
              </div>
              <h3 className="mt-3 font-semibold">{step.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>
        <p className="text-sm text-muted-foreground">
          Recording needs desktop Chrome (it shares one tab and your
          microphone). On other browsers you can still look around.
        </p>
      </section>

      <section
        id="demos"
        aria-labelledby="demos-title"
        className="scroll-mt-20 space-y-5"
      >
        <h2 id="demos-title" className="text-2xl font-semibold tracking-tight">
          Sample apps
        </h2>
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {DEMOS.map((demo) => {
            const Icon = ICONS[demo.slug] ?? FileTextIcon;
            return (
              <li key={demo.slug} className="flex">
                <Card className="relative w-full transition-shadow hover:shadow-md">
                  <CardHeader>
                    <div className="mb-2 flex items-center justify-between">
                      <span className="grid size-9 place-items-center rounded-lg bg-muted">
                        <Icon className="size-4" />
                      </span>
                      <Badge variant="outline">{demo.kind}</Badge>
                    </div>
                    <CardTitle className="text-lg">
                      <h3>
                        {/* The whole card is the link (the ::after covers it). */}
                        <a
                          href={`/${demo.slug}`}
                          className="after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:ring-3 focus-visible:after:ring-ring/50"
                        >
                          {demo.name}
                        </a>
                      </h3>
                    </CardTitle>
                    <CardDescription>{demo.tagline}</CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      {demo.bugs.length} planted bugs
                    </p>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                      {demo.bugs.map((bug) => (
                        <li key={bug}>{bug}</li>
                      ))}
                    </ul>
                  </CardContent>
                  <CardFooter className="border-t text-sm font-medium">
                    Open {demo.name}
                    <ArrowRightIcon className="ml-1 size-4" aria-hidden />
                  </CardFooter>
                </Card>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="flex flex-col gap-4 rounded-xl border border-border p-6 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-lg font-semibold">Add Showbug to your own app</h2>
          <p className="text-sm text-muted-foreground">
            One script tag. Your users report, your team gets the evidence.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a href={DOCS_URL} className={buttonVariants({ variant: "outline" })}>
            Read the docs
          </a>
          <a href={SHOWBUG_URL} className={buttonVariants()}>
            Get started
          </a>
        </div>
      </section>
    </main>
  );
}
