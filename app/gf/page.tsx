"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Music,
} from "lucide-react";
import NebulaSky from "./NebulaSky";

const SONG_ID = "W3JJxS0gNkE"; // The 1975 - fallingforyou, from the band's channel

const asciiFlowers = `                    _
                  :=+++++=-
                -**+--::-=**+++=:
              -#*-:        :---@*
             =@=             :=%=
            =@-            :**=:
           :@=            :%+:
           +#:            =@:
          :%+             :#*::
           %+              :=***+++=--::
           +%             ::   ::--==++*+=-:
           -@=           :+**=:        :-=+**=:
            =%=    -:      :-*%-    :      :-*#-
             *@*-: =#-        =%+-            -@=
            =@--+*+=+#*-       :=*+=-::--::    =@-
         -=*#-:-=*%*=:-**=-:     :-+@+ =++++:  :%=
         =##++++=-:     :=+**+++*++++=----=@=  -@-
           :::              :::::=#%*======-  :#*:
                                 -==+*=::--+- -@-
                                     -=++#@*: =@:
                                         *#  -@=
                                         -@++%=
                                         :*+=:`;

// Minimalist Gen 1 Pokemon-style Dialogue Box
function PokemonDialogue({ onUnlocked }: { onUnlocked: () => void }) {
  const [turn, setTurn] = useState(0);
  const [selectedOption, setSelectedOption] = useState("HI");
  const [displayedText, setDisplayedText] = useState("");

  const dialogueScript = [
    {
      text: "hello, my love.",
      options: ["HI", "NO"],
    },
    {
      text: "pls say hi back",
      options: ["HI", "NO"],
    },
    {
      text: "bruhnion",
      options: ["HI", "NO"],
    },
    {
      text: "cmon let me get you in on a lil secret",
      options: ["HI", "YES!"],
    },
  ];

  const currentDialogue = dialogueScript[Math.min(turn, dialogueScript.length - 1)];

  // Typewriter effect for dialogue
  useEffect(() => {
    let i = 0;
    setDisplayedText("");
    const target = currentDialogue.text;
    const interval = setInterval(() => {
      i++;
      setDisplayedText(target.slice(0, i));
      if (i >= target.length) clearInterval(interval);
    }, 28);
    return () => clearInterval(interval);
  }, [turn, currentDialogue.text]);

  const handleSelect = (choice: string) => {
    if (choice === "HI" || choice === "YES" || choice === "YES!") {
      onUnlocked();
    } else {
      setTurn((prev) => Math.min(prev + 1, dialogueScript.length - 1));
      setSelectedOption("HI");
    }
  };

  return (
    <div className="w-full flex items-center justify-center p-2 sm:p-4">
      <div className="w-full max-w-lg font-mono select-none">
        <div className="p-4 sm:p-6 text-foreground">
          {/* Text Message with blinking cursor */}
          <div className="min-h-[75px] text-sm sm:text-base leading-relaxed tracking-wide font-medium">
            <span>{displayedText}</span>
            <span className="inline-block w-2 h-4 ml-1 bg-current animate-pulse align-middle" />
          </div>

          {/* Choice Box */}
          <div className="mt-6 flex justify-end">
            <div className="inline-flex flex-col min-w-[120px] space-y-2">
              {currentDialogue.options.map((opt) => {
                const isCurrent = selectedOption === opt;
                return (
                  <button
                    key={opt}
                    onClick={() => handleSelect(opt)}
                    onMouseEnter={() => setSelectedOption(opt)}
                    onFocus={() => setSelectedOption(opt)}
                    className="flex items-center min-h-11 focus-visible:outline focus-visible:outline-offset-4 active:scale-[0.97] text-left text-xs sm:text-sm font-semibold tracking-wider hover:opacity-100 transition-opacity text-zinc-600 dark:text-zinc-400 hover:text-foreground"
                  >
                    <span className="w-4 text-xs font-bold text-foreground">
                      {isCurrent ? "▶" : " "}
                    </span>
                    <span className={`ml-1 uppercase ${isCurrent ? "text-foreground font-bold" : ""}`}>
                      {opt}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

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

/** Eased scroll through the whole transition. Any touch, wheel or key takes control back. */
function glideTo(target: number, ms: number) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    window.scrollTo(0, target);
    return;
  }
  const from = window.scrollY;
  const start = performance.now();
  let raf = 0;
  const events = ["wheel", "touchstart", "keydown", "mousedown"] as const;
  const stop = () => {
    cancelAnimationFrame(raf);
    events.forEach((e) => window.removeEventListener(e, stop));
  };
  const step = (now: number) => {
    const t = Math.min(1, (now - start) / ms);
    window.scrollTo(0, from + (target - from) * (0.5 - Math.cos(Math.PI * t) / 2));
    if (t < 1 && location.pathname === "/gf") raf = requestAnimationFrame(step);
    else stop();
  };
  events.forEach((e) => window.addEventListener(e, stop, { passive: true }));
  raf = requestAnimationFrame(step);
}

export default function ForYouPage() {
  const [wish, setWish] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const heroRef = useRef<HTMLElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const arrivalRef = useRef<HTMLParagraphElement>(null);
  useNightMode();

  const handleUnlock = () => {
    window.scrollTo(0, 0);
    setIsUnlocked(true);
  };

  // Captions follow the sky frame by frame, without re-rendering the page.
  const handleProgress = useCallback((p: number, away: number) => {
    const intro = introRef.current;
    if (intro) {
      const o = Math.max(0, 1 - p * 7);
      intro.style.opacity = String(o);
      intro.style.visibility = o > 0 ? "visible" : "hidden";
    }
    if (arrivalRef.current) {
      const o = Math.min(1, Math.max(0, (p - 0.86) / 0.1)) * Math.max(0, 1 - away * 3);
      arrivalRef.current.style.opacity = String(o);
      arrivalRef.current.style.transform = `translateY(${(1 - o) * 12}px)`;
    }
  }, []);

  const crossOver = () => {
    const hero = heroRef.current;
    if (!hero) return;
    const top = hero.getBoundingClientRect().top + window.scrollY;
    glideTo(top + hero.offsetHeight - window.innerHeight, 7000);
  };

  return (
    <>
      <NebulaSky heroRef={heroRef} unlocked={isUnlocked} onProgress={handleProgress} />

      {!isUnlocked ? (
        /* Dialogue Gatekeeper: blocks only from the tabs down, fully covering the section */
        <div className="w-full min-h-[520px] flex items-center justify-center py-10 [text-shadow:0_1px_12px_rgb(0_0_0/0.9)]">
          <PokemonDialogue onUnlocked={handleUnlock} />
        </div>
      ) : (
        /* Main Page Content: only rendered and visible once unlocked */
        <div className="space-y-16 pb-72 [text-shadow:0_1px_12px_rgb(0_0_0/0.85)] motion-reduce:[&_*]:!animate-none motion-reduce:[&_*]:!transition-none">
{/* Scroll room for the nebula → her transition; the picture itself is the sky behind */}
<section ref={heroRef} className="relative h-[320svh]">
  <h2 className="sr-only">From the Heart Nebula to Sophia</h2>
  <p className="sr-only">As you scroll, the Heart Nebula breaks into square pixels that rearrange into a photo of Sophia smiling at a bar, holding a bottle under colourful lights.</p>
  <div ref={introRef} className="fixed inset-x-0 bottom-60 sm:bottom-10 z-20 flex flex-col items-center gap-3 px-6 text-center text-zinc-100">
    <p className="font-mono text-sm leading-relaxed [text-shadow:0_0_6px_#000,0_1px_16px_#000]">
      You are the moonlight of my eyes;<br />
      the heart nebula, the object of my desire.
    </p>
    <button onClick={crossOver} className="min-h-11 px-5 rounded-lg border border-white/30 bg-black/60 text-sm transition-colors hover:bg-black/80 focus-visible:outline focus-visible:outline-offset-4 active:scale-[0.97]">
      take me to her
    </button>
    <p className="text-xs text-zinc-300">or scroll</p>
  </div>
  <p ref={arrivalRef} className="fixed inset-x-0 top-[7svh] z-20 px-6 text-center font-mono text-sm sm:text-lg leading-relaxed text-white opacity-0 pointer-events-none [text-shadow:0_0_6px_#000,0_1px_18px_#000]">
    No matter how you fail to realize,<br />
    you are the most beautiful to ever graze my eyes.
  </p>
</section>
<header className="flex flex-col items-center gap-6 pt-16 text-center">
  <h1 className="font-mono text-5xl sm:text-6xl font-normal tabular-nums">11:11</h1>
  <button aria-pressed={wish} onClick={() => setWish(true)} className="min-h-11 px-5 rounded-lg border border-white/30 bg-black/60 text-sm transition-colors hover:bg-black/80 focus-visible:outline focus-visible:outline-offset-4 active:scale-[0.97]">
    <span aria-live="polite">{wish ? "wish made" : "make a wish"}</span>
  </button>
</header>

        <img
          src="/gf-nov11.png"
          alt="Artem kissing Sophia in a mirror surrounded by plants and colorful lights"
          className="mx-auto aspect-[3/4] w-full max-w-[360px] sm:max-w-[420px] rounded-2xl border border-white/10 object-cover"
        />

        <p className="text-center font-mono text-base sm:text-lg">happy 7 months, sophia:3</p>

        <div className="flex justify-center border-t border-white/10 pt-16">
          <pre className="max-w-full overflow-x-auto py-2 font-mono text-[7px] min-[400px]:text-[9px] sm:text-xs text-zinc-300 leading-none select-none">
            {asciiFlowers}
          </pre>
        </div>
        <p className="text-center text-xs text-zinc-400">
          Heart Nebula (IC 1805) photograph by{" "}
          <a className="underline underline-offset-2" href="https://commons.wikimedia.org/wiki/File:IC1805_12Ha_88OIII_PSP.jpg" target="_blank" rel="noopener noreferrer">Patricebaumelle</a>, CC0, rotated
        </p>

        
        {/* Floating Overlay Player */}
        <aside
          aria-label="Audio overlay player"
          className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-40 w-60 sm:w-80 bg-zinc-900 border border-white/10 rounded-2xl p-3"
        >
          {/* Overlay Player Header */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Music className="h-4 w-4 flex-shrink-0 text-zinc-400" strokeWidth={1.5} aria-hidden="true" />

              <div className="min-w-0">
                <p className="text-xs font-mono font-medium text-foreground truncate leading-tight">
                  fallingforyou
                </p>
                <p className="text-xs font-sans text-zinc-500 dark:text-zinc-400 truncate leading-tight">
                  the 1975 · for sophia
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 flex-shrink-0">
              <a
                href={`https://www.youtube.com/watch?v=${SONG_ID}`}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1 rounded-md text-zinc-500 hover:text-foreground dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                title="Open in YouTube"
                aria-label="Open in YouTube"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </a>

              <button
                onClick={() => setIsMinimized(!isMinimized)}
                aria-expanded={!isMinimized}
                aria-controls="music-player"
                className="p-1 rounded-md text-zinc-500 hover:text-foreground dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                title={isMinimized ? "Expand player" : "Minimize player"}
                aria-label={isMinimized ? "Expand player" : "Minimize player"}
              >
                {isMinimized ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>

          {/* Video Frame: stays mounted so audio persists even when minimized */}
          <div
            id="music-player" inert={isMinimized}
            className={`overflow-hidden ${
              isMinimized ? "max-h-0 opacity-0 mt-0" : "max-h-56 opacity-100 mt-2.5"
            }`}
          >
            <div className="relative aspect-video w-full rounded-lg overflow-hidden bg-black border border-zinc-200/60 dark:border-zinc-800/60 shadow-inner">
              <iframe
                src={`https://www.youtube.com/embed/${SONG_ID}?autoplay=1&playsinline=1&loop=1&playlist=${SONG_ID}`}
                title="The 1975 - fallingforyou"
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
          </div>
        </aside>
      </div>
      )}
    </>
  );
}
