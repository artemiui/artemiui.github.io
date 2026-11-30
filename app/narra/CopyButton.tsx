"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./narra.module.css";

type Status = "idle" | "copied" | "failed";

export default function CopyButton({ text, label }: { text: string; label: string }) {
  const [status, setStatus] = useState<Status>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  async function copy() {
    let ok = true;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      ok = false;
    }
    setStatus(ok ? "copied" : "failed");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus("idle"), 1600);
  }

  return (
    <>
      <button type="button" className={styles.copy} onClick={copy} aria-label={`Copy ${label}`}>
        {status === "copied" ? "Copied" : status === "failed" ? "Select it" : "Copy"}
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {status === "copied" ? `${label} copied` : status === "failed" ? "Copy failed. Select the command to copy it." : ""}
      </span>
    </>
  );
}
