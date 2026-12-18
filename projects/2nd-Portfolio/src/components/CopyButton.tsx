/*
  What this file does:
  A button that copies a text (your phone number or your address) to the clipboard.
  After the click the button says "Copied" for two seconds, then goes back to its normal label.
  Screen readers also hear "copied to the clipboard" (the small hidden status text).
  If copying fails, the button says "Copy failed" (copyText.ts never crashes the page).
*/

import { useEffect, useState } from "react";
import { CheckIcon, CopyIcon } from "./icons";
import { outlineButton } from "./buttonClasses";
import { copyText } from "../lib/copyText";

interface CopyButtonProps {
  text: string; // the text to copy
  label: string; // the button label, for example "Copy number"
  disabled?: boolean; // true = the button cannot be used (for example while the text is a placeholder)
}

export default function CopyButton({ text, label, disabled = false }: CopyButtonProps) {
  // The button is in one of three states.
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

  // After "copied" or "failed", wait two seconds and go back to "idle".
  useEffect(() => {
    if (status === "idle") return;

    const timer = window.setTimeout(() => setStatus("idle"), 2000);

    // Cleanup: cancel the timer if the button goes away or the status changes again.
    return () => window.clearTimeout(timer);
  }, [status]);

  // "async" + "await": we wait for the copy to finish, then we show the result.
  const handleClick = async () => {
    const worked = await copyText(text);
    setStatus(worked ? "copied" : "failed");
  };

  return (
    <>
      <button type="button" onClick={handleClick} disabled={disabled} className={outlineButton}>
        {status === "copied" ? <CheckIcon className="size-5" /> : <CopyIcon className="size-5" />}
        {status === "copied" ? "Copied" : status === "failed" ? "Copy failed" : label}
      </button>
      {/* role="status" makes screen readers say the text when it appears. */}
      <span className="sr-only" role="status">
        {status === "copied" ? `${label}: copied to the clipboard` : ""}
      </span>
    </>
  );
}
