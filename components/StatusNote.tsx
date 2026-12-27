"use client";

import { useEffect, useState } from "react";
import note from "@/content/note.json";

// The last commit that touched the note is when it was posted, so there's no timestamp to type
const COMMITS_URL =
  "https://api.github.com/repos/artemiui/artemiui.github.io/commits?path=content/note.json&per_page=1";

function ago(date: string) {
  const minutes = Math.floor((Date.now() - Date.parse(date)) / 60_000);
  if (minutes < 1) return "now";
  if (minutes < 60) return `${minutes}m`;
  return `${Math.floor(minutes / 60)}h`;
}

const LIFETIME_MS = 24 * 60 * 60 * 1000;

/** The note beside the mascot. Edit content/note.json: empty "text" hides it, and every note
 *  expires 24 hours after the commit that posted it. */
export default function StatusNote() {
  const [age, setAge] = useState("");

  // Checked in the browser because the page is built once and visited later
  useEffect(() => {
    if (!note.text.trim()) return;
    // Without the post date there is no telling whether a note expired, so it stays hidden
    fetch(COMMITS_URL)
      .then((response) => (response.ok ? response.json() : []))
      .then(([latest]) => {
        const posted = latest?.commit.committer.date;
        if (posted && Date.now() - Date.parse(posted) < LIFETIME_MS) setAge(ago(posted));
      })
      .catch(() => {});
  }, []);

  if (!age) return null;

  return (
    <p className="relative mb-6 min-w-0 max-w-64 self-center rounded-2xl bg-foreground px-3.5 py-2 font-mono text-xs leading-relaxed text-background [overflow-wrap:anywhere] sm:text-sm">
      <span className="sr-only">Current note: </span>
      {note.text}
      <span className="ml-2 whitespace-nowrap text-[10px] opacity-70">
        <span className="sr-only">posted </span>
        {age}
        {age !== "now" && <span className="sr-only"> ago</span>}
      </span>
      {/* Two shrinking dots trail back to the mascot, like a thought */}
      <span aria-hidden className="absolute -bottom-1 left-1 size-2.5 rounded-full bg-foreground" />
      <span aria-hidden className="absolute -bottom-3 -left-1 size-1.5 rounded-full bg-foreground" />
    </p>
  );
}
