"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";

type Status = "idle" | "copied" | "failed";

function legacyCopy(text: string) {
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  const ok = document.execCommand("copy");
  area.remove();
  return ok;
}

export default function CopyButton({ text, label }: { text: string; label: string }) {
  const [status, setStatus] = useState<Status>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  async function copy() {
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      try {
        ok = legacyCopy(text);
      } catch {
        ok = false;
      }
    }
    setStatus(ok ? "copied" : "failed");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus("idle"), 1600);
  }

  const word = status === "copied" ? "Copied" : status === "failed" ? "Failed" : "Copy";

  return (
    <>
      {/* Fixed width so the label change never reflows the command beside it; icon only on phones. */}
      <button
        type="button"
        onClick={copy}
        aria-label={`Copy ${label}`}
        className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg text-xs font-medium text-zinc-400 transition-colors duration-150 hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 active:bg-white/15 sm:w-[5.5rem] sm:justify-start sm:px-2.5"
      >
        {status === "copied" ? (
          <Check className="size-4 shrink-0" strokeWidth={1.5} aria-hidden />
        ) : (
          <Copy className="size-4 shrink-0" strokeWidth={1.5} aria-hidden />
        )}
        <span className="hidden sm:inline">{word}</span>
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {status === "copied" ? `${label} copied` : status === "failed" ? "Copy failed. Select the command to copy it." : ""}
      </span>
    </>
  );
}
