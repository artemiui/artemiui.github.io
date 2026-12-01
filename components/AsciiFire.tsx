"use client";

import { useEffect, useRef } from "react";

/*
 * A campfire drawn in characters. Heat rises from a source row under the
 * flames, cooling as it climbs and faster toward the edges, so the fire tapers.
 * Each cell's heat picks both its character (light to dense) and its color
 * (deep red tips to pale yellow base). Embers drift up as amber dots.
 */

const W = 41; // columns
const H = 20; // flame and ember rows; the logs sit underneath
const MAX_HEAT = 24;
const STEP_MS = 160; // about 6 simulation steps a second: a slow, calm burn
const CX = (W - 1) / 2;

const RAMP = " .:-=+*#%@";
// One color per ramp level: tips are deep red, the hottest core is pale yellow
const HEAT_COLOR = ["", "#991b1b", "#b91c1c", "#c2410c", "#ea580c", "#f97316", "#f59e0b", "#fbbf24", "#fcd34d", "#fef3c7"];
const EMBER_COLOR = ["#c2410c", "#f59e0b"];
const LOG_COLOR = "#71717a";
const LOGS = ["\\__/\\__/\\__/", "/_/ \\__/ \\_\\"];

type Ember = { x: number; y: number; vx: number; vy: number };

const col = (x: number) => Math.min(W - 1, Math.max(0, x));

function step(heat: Float32Array, embers: Ember[]) {
  // Source row under the logs: hottest in the middle, flickering. It runs hotter
  // than MAX_HEAT so the base saturates to the densest characters.
  for (let x = 0; x < W; x++) {
    const d = (x - CX) / (W * 0.17);
    heat[H * W + x] = MAX_HEAT * 1.35 * Math.exp(-d * d) * (0.75 + Math.random() * 0.25);
  }
  // Each cell averages the cells below it, around a randomly shifted column so
  // the flames form tongues, then cools; cells further from the middle cool faster.
  for (let y = 0; y < H; y++) {
    const below = (y + 1) * W;
    const twoBelow = Math.min(H, y + 2) * W;
    for (let x = 0; x < W; x++) {
      const s = x + Math.round(Math.random() * 2 - 1);
      const avg = (heat[below + col(s - 1)] + heat[below + col(s)] + heat[below + col(s + 1)] + heat[twoBelow + col(s)]) / 4;
      const edge = Math.abs(x - CX) / CX;
      heat[y * W + x] = Math.max(0, avg - (Math.random() * 2.6 + edge * 3.2));
    }
  }
  // Embers leave the flame tips and drift up
  if (Math.random() < 0.18) {
    embers.push({
      x: CX + (Math.random() - 0.5) * 8,
      y: H * 0.35,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -(0.35 + Math.random() * 0.35),
    });
  }
  for (let i = embers.length - 1; i >= 0; i--) {
    const e = embers[i];
    e.x += e.vx + (Math.random() - 0.5) * 0.2;
    e.y += e.vy;
    if (e.y < 0 || e.x < 0 || e.x > W - 1) embers.splice(i, 1);
  }
}

function render(pre: HTMLPreElement, heat: Float32Array, embers: Ember[]) {
  const chars: string[][] = [];
  const colors: string[][] = [];
  for (let y = 0; y < H; y++) {
    chars.push([]);
    colors.push([]);
    for (let x = 0; x < W; x++) {
      const level = Math.min(RAMP.length - 1, Math.round((heat[y * W + x] / MAX_HEAT) * (RAMP.length - 1)));
      chars[y].push(RAMP[level]);
      colors[y].push(HEAT_COLOR[level]);
    }
  }
  for (const e of embers) {
    const x = Math.round(e.x);
    const y = Math.round(e.y);
    if (chars[y]?.[x] === " ") {
      chars[y][x] = y > H * 0.2 ? "'" : ".";
      colors[y][x] = EMBER_COLOR[y > H * 0.15 ? 1 : 0];
    }
  }
  for (const log of LOGS) {
    const pad = Math.floor((W - log.length) / 2);
    chars.push(Array.from(log.padStart(pad + log.length).padEnd(W)));
    colors.push(Array(W).fill(LOG_COLOR));
  }

  // One span per run of the same color keeps the markup small
  let html = "";
  chars.forEach((row, y) => {
    let run = "";
    let runColor = colors[y][0];
    const flush = () => {
      if (run) html += runColor && run.trim() ? `<span style="color:${runColor}">${run}</span>` : run;
    };
    row.forEach((ch, x) => {
      const color = ch === " " ? runColor : colors[y][x];
      if (color !== runColor) {
        flush();
        run = "";
        runColor = color;
      }
      run += ch;
    });
    flush();
    if (y < chars.length - 1) html += "\n";
  });
  pre.innerHTML = html;
}

export default function AsciiFire({ className = "" }: { className?: string }) {
  const preRef = useRef<HTMLPreElement>(null);

  useEffect(() => {
    const pre = preRef.current;
    if (!pre) return;
    const heat = new Float32Array((H + 1) * W);
    const embers: Ember[] = [];

    // Reduced motion: one still frame of a fire that's already burning
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      for (let i = 0; i < 40; i++) step(heat, embers);
      render(pre, heat, embers);
      return;
    }

    let raf = 0;
    let last = 0;
    const frame = (now: number) => {
      if (now - last >= STEP_MS) {
        last = now;
        step(heat, embers);
        render(pre, heat, embers);
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <pre
      ref={preRef}
      aria-hidden="true"
      className={`m-0 font-mono leading-[1.1] whitespace-pre select-none ${className}`}
      style={{ fontSize: "clamp(9px, 3.1vw, 16px)" }}
    />
  );
}
