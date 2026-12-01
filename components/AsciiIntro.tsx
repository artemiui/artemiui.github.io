"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { ASCII_NAME_ROWS } from "@/lib/asciiName";
import { INTEREST_WORDS } from "@/lib/interests";

/*
 * A ~2s intro made only of characters. The name's silhouette fills with the
 * interest words scrolling past, decodes left to right into the real ASCII art,
 * then glides onto the header's copy of it while the page fades in underneath.
 *
 * Plays once per tab session. The inline script in app/layout.tsx sets
 * html[data-intro="skip"] before first paint for repeat visits and reduced
 * motion, and CSS in globals.css hides this overlay in that case.
 */

const SEEN_KEY = "artemio-intro-seen";

// Timeline, in ms from the first animation frame
const NOISE_END = 300; // words only
const DECODE_END = 1100; // last column settled
const HOLD_END = 1350; // finished name held, then the glide starts
const GLIDE_MS = 600;
const SKIP_GLIDE_MS = 400;
const GLITCH_MS = 90; // random symbols just before a cell settles
const JITTER_MS = 120;
const STREAM_STEP_MS = 70; // how fast the words scroll
const EASE = "cubic-bezier(0.65, 0, 0.35, 1)";

const STREAM = INTEREST_WORDS.join(".") + ".";
const GLITCH = "#%&*+=?";
const ROW_OFFSET = 29; // each row starts at a different point in the stream
const WIDTH = Math.max(...ASCII_NAME_ROWS.map((row) => row.length));

// Noise is muted, glitch a step brighter, settled characters take the header's ink
const CELL_CLASS = ["text-zinc-400 dark:text-zinc-600", "text-zinc-500", ""];

type Cell = { char: string; row: number; col: number; k: number };

// Every non-space character of the art, with its index along its row's silhouette
const CELLS: Cell[] = ASCII_NAME_ROWS.flatMap((row, r) => {
  let k = 0;
  return Array.from(row).flatMap((char, c) =>
    char === " " ? [] : [{ char, row: r, col: c, k: k++ }]
  );
});

// Each row as a list of cell indexes, with null where the art has a space
const ROW_CELLS = ASCII_NAME_ROWS.map((row, r) =>
  Array.from(row).map((_, c) => {
    const i = CELLS.findIndex((cell) => cell.row === r && cell.col === c);
    return i === -1 ? null : i;
  })
);

const noiseChar = (cell: Cell, step: number) =>
  STREAM[(step + cell.row * ROW_OFFSET + cell.k) % STREAM.length];

export default function AsciiIntro() {
  const overlayRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const artRef = useRef<HTMLPreElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    const overlay = overlayRef.current;
    const backdrop = backdropRef.current;
    const art = artRef.current;
    if (!overlay || !backdrop || !art) return;
    if (html.dataset.intro === "skip") {
      // CSS hides it before first paint; this covers a stylesheet that hasn't loaded the rule
      overlay.style.display = "none";
      return;
    }

    // The header's own copy of the art stays hidden until the intro's copy lands on it
    const target = document.querySelector<HTMLElement>("[data-ascii-name]");
    if (target) target.style.visibility = "hidden";
    html.dataset.intro = "playing";
    const spans = Array.from(art.querySelectorAll<HTMLSpanElement>("[data-cell]"));
    const span = (WIDTH - 1) || 1;
    const revealAt = CELLS.map(
      (cell) => NOISE_END + (cell.col / span) * (DECODE_END - NOISE_END - JITTER_MS) + Math.random() * JITTER_MS
    );
    const shownChar: string[] = [];
    const shownState: number[] = [];

    let start: number | null = null;
    let glideStart: number | null = null;
    let glideMs = GLIDE_MS;
    let skipped = false;
    let raf = 0;

    const startGlide = (now: number, ms: number) => {
      glideStart = now;
      glideMs = ms;
      try {
        sessionStorage.setItem(SEEN_KEY, "1");
      } catch {}
      overlay.style.pointerEvents = "none";
      // The page fades in over the glide's last 60%, so the name travels over a clean background
      backdrop.style.transition = `opacity ${ms * 0.6}ms ${EASE} ${ms * 0.4}ms`;
      backdrop.style.opacity = "0";
      if (target) {
        const from = art.getBoundingClientRect();
        const to = target.getBoundingClientRect();
        art.style.transition = `transform ${ms}ms ${EASE}`;
        art.style.transform = `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${to.width / from.width})`;
      } else {
        art.style.transition = `opacity ${ms}ms ${EASE}`;
        art.style.opacity = "0";
      }
    };

    const finish = () => {
      removeListeners();
      if (target) target.style.visibility = "";
      html.dataset.intro = "done";
      setDone(true);
    };

    const frame = (now: number) => {
      if (start === null) start = now;
      const t = now - start;
      const step = Math.floor(t / STREAM_STEP_MS);

      CELLS.forEach((cell, i) => {
        let state: number;
        let char: string;
        if (skipped || t >= revealAt[i]) {
          state = 2;
          char = cell.char;
        } else if (t >= revealAt[i] - GLITCH_MS) {
          state = 1;
          char = GLITCH[Math.floor(Math.random() * GLITCH.length)];
        } else {
          state = 0;
          char = noiseChar(cell, step);
        }
        if (shownChar[i] !== char) spans[i].textContent = shownChar[i] = char;
        if (shownState[i] !== state) spans[i].className = CELL_CLASS[(shownState[i] = state)];
      });

      if (glideStart === null && (skipped || t >= HOLD_END)) {
        startGlide(now, skipped ? SKIP_GLIDE_MS : GLIDE_MS);
      }
      if (glideStart !== null && now - glideStart >= glideMs) {
        finish();
        return;
      }
      raf = requestAnimationFrame(frame);
    };

    // Any input skips ahead. Until the glide starts, scrolling is held so the header stays put.
    const skip = () => {
      if (glideStart === null) skipped = true;
    };
    const holdScroll = (e: Event) => {
      skip();
      if (glideStart === null && e.cancelable) e.preventDefault();
    };
    const removeListeners = () => {
      window.removeEventListener("pointerdown", skip);
      window.removeEventListener("keydown", skip);
      window.removeEventListener("wheel", holdScroll);
      window.removeEventListener("touchmove", holdScroll);
    };
    window.addEventListener("pointerdown", skip);
    window.addEventListener("keydown", skip);
    window.addEventListener("wheel", holdScroll, { passive: false });
    window.addEventListener("touchmove", holdScroll, { passive: false });

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      removeListeners();
      if (target) target.style.visibility = "";
    };
  }, []);

  if (done) return null;

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      className="ascii-intro fixed inset-0 z-50 flex items-center justify-center"
    >
      <div ref={backdropRef} className="absolute inset-0 bg-background" />
      <pre
        ref={artRef}
        className="relative m-0 font-mono leading-[1.2] whitespace-pre select-none text-black dark:text-white"
        style={{ fontSize: "clamp(12px, calc(88vw / 18.5), 28px)", transformOrigin: "0 0" }}
      >
        {ROW_CELLS.map((cells, r) => (
          <Fragment key={r}>
            {cells.map((i, c) =>
              i === null ? (
                " "
              ) : (
                <span key={c} data-cell className={CELL_CLASS[0]}>
                  {noiseChar(CELLS[i], 0)}
                </span>
              )
            )}
            {r < ROW_CELLS.length - 1 && "\n"}
          </Fragment>
        ))}
      </pre>
    </div>
  );
}
