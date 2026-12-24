"use client";

import { useState, useEffect, useCallback, useMemo } from "react";

/** The sky is always night, so the site chrome on this page is too. Leaves the saved theme alone. */
function useNightMode() {
  useEffect(() => {
    const root = document.documentElement;
    const darken = () => {
      if (!root.classList.contains("dark")) root.classList.add("dark");
    };
    darken();
    const observer = new MutationObserver(darken);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => {
      observer.disconnect();
      const saved = localStorage.getItem("theme");
      const dark = saved ? saved === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
      root.classList.toggle("dark", dark);
    };
  }, []);
}

const TREE_LINES = [
  "         ★         ",
  "        /|\\        ",
  "       / o \\       ",
  "      /  *  \\      ",
  "     / o   @ \\     ",
  "    /____+____\\    ",
  "     / @   o \\     ",
  "    /  *   *  \\    ",
  "   / +   @   o \\   ",
  "  / o  *   +  @ \\  ",
  " /_______*_______\\ ",
  "    /  @   o  \\    ",
  "   / +   *   + \\   ",
  "  / o   @   *   \\  ",
  " /  *   +   o  @ \\ ",
  "/____o_______@____\\",
  "        |||        ",
  "        |||        ",
  "      [_____]      ",
];

type PaletteName = "classic" | "warm" | "frost";

const PALETTES: Record<PaletteName, { label: string; colors: string[]; star: string }> = {
  classic: {
    label: "classic",
    colors: ["text-red-400", "text-amber-300", "text-emerald-300", "text-sky-300"],
    star: "text-amber-200",
  },
  warm: {
    label: "warm",
    colors: ["text-amber-200", "text-orange-300", "text-rose-300", "text-yellow-100"],
    star: "text-yellow-100",
  },
  frost: {
    label: "frost",
    colors: ["text-sky-200", "text-cyan-300", "text-indigo-300", "text-white"],
    star: "text-cyan-100",
  },
};

const PALETTE_ORDER: PaletteName[] = ["classic", "warm", "frost"];
const ORNAMENT_CHARS = new Set(["o", "@", "+", "*"]);

const SNOW_FLAKES = [
  { col: 2, row: 1, char: "·", phase: 0 },
  { col: 16, row: 2, char: ".", phase: 2 },
  { col: 0, row: 4, char: "*", phase: 1 },
  { col: 18, row: 5, char: "·", phase: 3 },
  { col: 1, row: 7, char: ".", phase: 0 },
  { col: 17, row: 9, char: "*", phase: 2 },
  { col: 0, row: 12, char: "·", phase: 1 },
  { col: 18, row: 13, char: ".", phase: 3 },
  { col: 2, row: 16, char: "*", phase: 2 },
  { col: 16, row: 17, char: "·", phase: 0 },
];

export default function ForYouPage() {
  useNightMode();

  const [paletteIndex, setPaletteIndex] = useState(0);
  const [twinkling, setTwinkling] = useState(true);
  const [tick, setTick] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (!twinkling || reducedMotion) return;
    const id = window.setInterval(() => {
      setTick((t) => (t + 1) % 12);
    }, 650);
    return () => window.clearInterval(id);
  }, [twinkling, reducedMotion]);

  const cyclePalette = useCallback(() => {
    setPaletteIndex((i) => (i + 1) % PALETTE_ORDER.length);
  }, []);

  const toggleTwinkle = useCallback(() => {
    setTwinkling((prev) => !prev);
  }, []);

  const palette = PALETTES[PALETTE_ORDER[paletteIndex]];

  const snowMap = useMemo(() => {
    const map = new Map<string, { char: string; bright: boolean }>();
    for (const flake of SNOW_FLAKES) {
      const bright = !twinkling || reducedMotion ? true : (tick + flake.phase) % 4 < 2;
      map.set(`${flake.row}:${flake.col}`, { char: flake.char, bright });
    }
    return map;
  }, [tick, twinkling, reducedMotion]);

  const starBright = !twinkling || reducedMotion || tick % 2 === 0;

  return (
    <div className="w-full min-h-[calc(100svh-14rem)] flex flex-col items-center justify-center px-4 py-6 select-none overflow-hidden">
      <div className="flex flex-col items-center gap-5">
        <div
          role="button"
          tabIndex={0}
          onClick={cyclePalette}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              cyclePalette();
            }
          }}
          aria-label={`Interactive ASCII Christmas tree (${palette.label} lights). Click to change light colors.`}
          className="cursor-pointer rounded-xl px-4 py-3 focus-visible:outline focus-visible:outline-1 focus-visible:outline-white/40 focus-visible:outline-offset-4 transition-colors"
        >
          <pre className="font-mono text-[13px] sm:text-[15px] leading-[1.35] tracking-[0.06em] whitespace-pre text-center">
            {TREE_LINES.map((line, row) => (
              <div key={row}>
                {line.split("").map((ch, col) => {
                  const snow = snowMap.get(`${row}:${col}`);
                  if (ch === " " && snow) {
                    return (
                      <span
                        key={col}
                        className={`transition-opacity duration-500 text-zinc-400 ${
                          snow.bright ? "opacity-75" : "opacity-20"
                        }`}
                      >
                        {snow.char}
                      </span>
                    );
                  }

                  if (ch === "★") {
                    return (
                      <span
                        key={col}
                        className={`transition-opacity duration-500 ${palette.star} ${
                          starBright ? "opacity-100" : "opacity-45"
                        }`}
                      >
                        {ch}
                      </span>
                    );
                  }

                  if (ORNAMENT_CHARS.has(ch)) {
                    const colorIdx = (row * 3 + col * 5) % palette.colors.length;
                    const isLit =
                      !twinkling ||
                      reducedMotion ||
                      (row + col + tick) % 3 !== 0;
                    return (
                      <span
                        key={col}
                        className={`transition-opacity duration-500 ${palette.colors[colorIdx]} ${
                          isLit ? "opacity-100" : "opacity-30"
                        }`}
                      >
                        {ch}
                      </span>
                    );
                  }

                  if (ch === "|" || ch === "[" || ch === "]") {
                    return (
                      <span key={col} className="text-amber-800/90 dark:text-amber-700/80">
                        {ch}
                      </span>
                    );
                  }

                  if (ch === "/" || ch === "\\" || ch === "_") {
                    return (
                      <span key={col} className="text-emerald-700 dark:text-emerald-600/85">
                        {ch}
                      </span>
                    );
                  }

                  return <span key={col}>{ch}</span>;
                })}
              </div>
            ))}
          </pre>
        </div>

        <div className="flex items-center gap-3 text-[11px] font-mono text-zinc-500">
          <button
            type="button"
            onClick={cyclePalette}
            className="hover:text-zinc-200 transition-colors cursor-pointer"
          >
            lights: {palette.label}
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={toggleTwinkle}
            aria-pressed={twinkling}
            className="hover:text-zinc-200 transition-colors cursor-pointer"
          >
            {twinkling ? "twinkle: on" : "twinkle: off"}
          </button>
        </div>

        <p className="text-center font-mono text-xs sm:text-sm text-zinc-300 tracking-wide">
          a first with my love, pia. merry christmas, honey. -a
        </p>
      </div>
    </div>
  );
}
