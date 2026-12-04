import { CircleAlertIcon, PlayCircleIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

/** The demo has reached today's cap: offer the video instead. */
export function DemoBusy({ videoUrl }: { videoUrl?: string }) {
  return (
    <Alert role="status">
      <CircleAlertIcon />
      <AlertTitle>The demo is busy right now.</AlertTitle>
      <AlertDescription>
        {videoUrl ? (
          <p>
            Here&apos;s a <VideoLink href={videoUrl} /> instead. Try the live
            demo again tomorrow.
          </p>
        ) : (
          <p>Please try again tomorrow.</p>
        )}
      </AlertDescription>
    </Alert>
  );
}

/** No key in this build (a preview deploy, or the demo was switched off): look around, nothing records. */
export function DemoOffline({ videoUrl }: { videoUrl?: string }) {
  return (
    <Alert role="status">
      <CircleAlertIcon />
      <AlertTitle>The live demo is offline right now.</AlertTitle>
      <AlertDescription>
        <p>
          You can still click around the sample app and find the bugs, but
          reporting is switched off.
          {videoUrl && (
            <>
              {" "}
              Watch a <VideoLink href={videoUrl} /> to see what a report looks
              like.
            </>
          )}
        </p>
      </AlertDescription>
    </Alert>
  );
}

/** Not desktop Chrome: the widget needs tab capture. */
export function NeedsChrome() {
  return (
    <Alert role="status">
      <CircleAlertIcon />
      <AlertTitle>This demo needs desktop Chrome.</AlertTitle>
      <AlertDescription>
        <p>
          It records a browser tab and your microphone, which other browsers
          don&apos;t support well enough yet. You can still look around the
          sample app.
        </p>
      </AlertDescription>
    </Alert>
  );
}

function VideoLink({ href }: { href: string }) {
  return (
    <a
      href={href}
      className="inline-flex items-center gap-1 font-medium text-foreground underline underline-offset-4"
    >
      <PlayCircleIcon className="size-3.5" aria-hidden />
      short video of a report
    </a>
  );
}
