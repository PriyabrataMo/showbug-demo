import { BugIcon } from "lucide-react";
import { ThemeToggle } from "@/components/theme";
import { DOCS_URL, REPO_URL, SHOWBUG_URL, config } from "@/lib/config";

/*
 * Links between the catalog and the demos are plain <a>, not next/link: the widget's loader stays on a page for its
 * life, so each demo gets a fresh page load and leaving a demo leaves its widget behind.
 */

export function SiteHeader() {
  return (
    <header className="border-b border-border/60 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-5 md:px-8">
        <a href="/" className="flex items-center gap-2 font-semibold">
          <span className="grid size-7 place-items-center rounded-md bg-primary text-primary-foreground">
            <BugIcon className="size-4" aria-hidden />
          </span>
          Showbug{" "}
          <span className="font-normal text-muted-foreground">demos</span>
        </a>
        <nav
          aria-label="Site"
          className="flex items-center gap-1 text-sm text-muted-foreground sm:gap-3"
        >
          <a
            href={config.issuesUrl}
            className="hidden rounded-md px-2 py-1 hover:text-foreground sm:inline"
          >
            Reports
          </a>
          <a
            href={DOCS_URL}
            className="hidden rounded-md px-2 py-1 hover:text-foreground sm:inline"
          >
            Docs
          </a>
          <a
            href={SHOWBUG_URL}
            className="rounded-md px-2 py-1 font-medium text-foreground hover:underline underline-offset-4"
          >
            showbugai.com
          </a>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border/60">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-8 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between md:px-8">
        <p>
          Sample apps for trying{" "}
          <a href={SHOWBUG_URL} className="underline underline-offset-4">
            Showbug
          </a>
          . The companies and data in them are made up.
        </p>
        <nav aria-label="Footer" className="flex flex-wrap gap-4">
          <a href={DOCS_URL} className="hover:text-foreground">
            Docs
          </a>
          <a href={config.issuesUrl} className="hover:text-foreground">
            Public reports
          </a>
          <a href={REPO_URL} className="hover:text-foreground">
            Source
          </a>
        </nav>
      </div>
    </footer>
  );
}
