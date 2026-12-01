"use client";

import { useEffect, useRef, useState } from "react";
import AsciiFire from "@/components/AsciiFire";

/*
 * After 5 minutes with no input, an ASCII campfire covers the page until the
 * visitor moves, taps or presses a key. It never starts while the tab is in the
 * background or while media is in use: focus inside an embed (YouTube, the
 * interactive articles), anything fullscreen, or a video playing with sound.
 */

const IDLE_MS = 5 * 60 * 1000;
const FADE_MS = 500;
const ACTIVITY_EVENTS = ["pointermove", "pointerdown", "keydown", "wheel", "scroll", "touchstart"];

function mediaInUse() {
  if (document.fullscreenElement) return true;
  // Clicks inside an iframe never reach this page, so focus there means someone is using it
  if (document.activeElement?.tagName === "IFRAME") return true;
  return Array.from(document.querySelectorAll("video")).some((v) => !v.paused && !v.ended && !v.muted);
}

export default function IdleScreensaver() {
  const [mounted, setMounted] = useState(false);
  const [shown, setShown] = useState(false);
  const shownRef = useRef(false);

  useEffect(() => {
    let idleTimer: ReturnType<typeof setTimeout> | undefined;
    let fadeTimer: ReturnType<typeof setTimeout> | undefined;
    let raf = 0;

    const arm = () => {
      clearTimeout(idleTimer);
      idleTimer = setTimeout(sleep, IDLE_MS);
    };
    const sleep = () => {
      if (document.hidden || mediaInUse()) {
        arm();
        return;
      }
      shownRef.current = true;
      clearTimeout(fadeTimer);
      setMounted(true);
      // Two frames so the overlay is in the DOM at opacity 0 before it fades in
      raf = requestAnimationFrame(() => {
        raf = requestAnimationFrame(() => setShown(true));
      });
    };
    const wake = () => {
      shownRef.current = false;
      cancelAnimationFrame(raf);
      setShown(false);
      fadeTimer = setTimeout(() => setMounted(false), FADE_MS);
    };
    const onActivity = () => {
      if (shownRef.current) wake();
      arm();
    };
    const onVisibility = () => {
      if (!document.hidden) onActivity();
    };

    ACTIVITY_EVENTS.forEach((type) => document.addEventListener(type, onActivity, { capture: true, passive: true }));
    document.addEventListener("visibilitychange", onVisibility);
    arm();

    return () => {
      ACTIVITY_EVENTS.forEach((type) => document.removeEventListener(type, onActivity, { capture: true }));
      document.removeEventListener("visibilitychange", onVisibility);
      clearTimeout(idleTimer);
      clearTimeout(fadeTimer);
      cancelAnimationFrame(raf);
    };
  }, []);

  if (!mounted) return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-zinc-950 transition-opacity duration-500 ease-out ${
        shown ? "opacity-100" : "opacity-0"
      }`}
    >
      <AsciiFire />
      <p className="mt-10 font-mono text-sm text-zinc-300">the fire fades</p>
      <p className="mt-2 font-mono text-xs text-zinc-500">move, tap or press a key to return</p>
    </div>
  );
}
