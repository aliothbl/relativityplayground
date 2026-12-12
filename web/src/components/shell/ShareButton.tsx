import { useRef, useState } from "react";

/**
 * Shares the current URL, which always carries the scenario state (P-4). The Web Share sheet where
 * the browser has one (phones), else a copy to the clipboard with a spoken confirmation.
 */
export default function ShareButton({
  label,
  copied,
  failed,
  title,
  text,
}: {
  label: string;
  copied: string;
  failed: string;
  title: string;
  text: string;
}) {
  const [status, setStatus] = useState("");
  const timer = useRef(0);

  const say = (message: string) => {
    window.clearTimeout(timer.current);
    setStatus(message);
    timer.current = window.setTimeout(() => setStatus(""), 4000);
  };

  async function share() {
    const url = window.location.href;
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch (e) {
        if (e instanceof DOMException && e.name === "AbortError") return; // the user closed the sheet
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      say(copied);
    } catch {
      say(failed);
    }
  }

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => void share()}
        className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium"
        data-testid="share"
      >
        {label}
      </button>
      <span role="status" aria-live="polite" className="text-sm" data-testid="share-status">
        {status}
      </span>
    </div>
  );
}
