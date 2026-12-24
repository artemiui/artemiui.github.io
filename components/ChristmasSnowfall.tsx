"use client";

import { useEffect, useState } from "react";

interface Flake {
  id: number;
  char: string;
  left: number;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
}

const CHARS = ["·", ".", "*", "+", "·", "."];

function createFlakes(count: number): Flake[] {
  return Array.from({ length: count }, (_, id) => ({
    id,
    char: CHARS[id % CHARS.length],
    left: (id * 37.3 + (id % 5) * 7.1) % 100,
    size: 10 + (id % 4) * 2,
    duration: 14 + (id % 7) * 3.5,
    delay: -((id * 2.7) % 24),
    opacity: 0.14 + (id % 5) * 0.06,
  }));
}

const FLAKES = createFlakes(28);

function isChristmasDay(date: Date): boolean {
  const day = date.getDate();
  return date.getMonth() === 11 && (day === 24 || day === 25);
}

export default function ChristmasSnowfall() {
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (isChristmasDay(new Date())) {
      setActive(true);
    }
  }, []);

  if (!active) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none font-mono"
    >
      <style>{`
        @keyframes christmas-ascii-fall {
          0% {
            transform: translate3d(0, -10vh, 0);
          }
          50% {
            transform: translate3d(12px, 50vh, 0);
          }
          100% {
            transform: translate3d(-8px, 110vh, 0);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .christmas-flake {
            animation: none !important;
            transform: none !important;
          }
        }
      `}</style>
      {FLAKES.map((flake) => (
        <span
          key={flake.id}
          className="christmas-flake absolute top-0 text-zinc-400 dark:text-zinc-300"
          style={{
            left: `${flake.left}%`,
            fontSize: `${flake.size}px`,
            opacity: flake.opacity,
            animation: `christmas-ascii-fall ${flake.duration}s linear ${flake.delay}s infinite`,
          }}
        >
          {flake.char}
        </span>
      ))}
    </div>
  );
}
