/*
  What this file does:
  Shows another website INSIDE the window (an iframe). We use it for QUINTET.
  - It has an "Open in new tab" button.
  - Some websites do not allow to be shown inside another page, and an iframe cannot tell us
    when that happens. So if the page has not loaded after 8 seconds, we show a friendly message
    that explains it and points to the "Open in new tab" button.
  - Under the frame there is always a short help line.

  Tailwind classes used here:
    flex h-full min-h-[24rem] flex-col = a box that stacks its children in a column and is at least 24rem tall
    flex-1                              = this child takes all the free height (the frame gets the biggest part)
    shrink-0                            = do not let this box get squeezed
    border-0                            = no border (the default iframe border is removed)
*/

import { useEffect, useState } from "react";
import { ExternalLinkIcon } from "../components/icons";
import { outlineButton } from "../components/buttonClasses";

interface IframeAppProps {
  url: string; // the address of the website to show
  title: string; // a name for the frame (screen readers need it)
}

// "loading" = waiting, "loaded" = the page arrived, "slow" = it takes too long (maybe blocked)
type FrameStatus = "loading" | "loaded" | "slow";

const SLOW_AFTER_MS = 8000;

export default function IframeApp({ url, title }: IframeAppProps) {
  const [status, setStatus] = useState<FrameStatus>("loading");

  // While we are still waiting, start a timer. If the page has not arrived when it ends, we say "slow".
  useEffect(() => {
    if (status !== "loading") return;

    const timer = window.setTimeout(() => {
      setStatus((current) => (current === "loading" ? "slow" : current));
    }, SLOW_AFTER_MS);

    // Cleanup: cancel the timer if the status changes first or the window closes.
    return () => window.clearTimeout(timer);
  }, [status]);

  return (
    <div className="flex h-full min-h-[24rem] flex-col">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-line bg-surface px-4 py-3">
        <p className="min-w-0 truncate text-sm text-muted">{url}</p>
        <a href={url} target="_blank" rel="noopener noreferrer" className={outlineButton}>
          <ExternalLinkIcon className="size-5" />
          Open in new tab
        </a>
      </div>

      {status === "loading" && (
        <p role="status" className="shrink-0 bg-panel px-4 py-2 text-sm text-muted">
          Loading the website...
        </p>
      )}

      {status === "slow" && (
        <p role="alert" className="shrink-0 border-b border-accent bg-panel px-4 py-3 text-sm text-ink">
          This website is taking a long time to show. It may be offline, or it may not allow being shown inside another
          page. You can still use the "Open in new tab" button.
        </p>
      )}

      {/* onLoad runs when the page inside the frame has arrived. */}
      <iframe
        src={url}
        title={title}
        onLoad={() => setStatus("loaded")}
        allowFullScreen
        className="min-h-80 w-full flex-1 border-0 bg-white"
      />

      <p className="shrink-0 bg-panel px-4 py-2 text-xs text-muted">
        If the page does not show here, use the "Open in new tab" button.
      </p>
    </div>
  );
}
