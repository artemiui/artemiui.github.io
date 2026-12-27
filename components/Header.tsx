"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import ThemeToggle from "./ThemeToggle";
import StatusNote from "./StatusNote";

export default function Header() {
  const pathname = usePathname();

  const isLinkActive = (href: string) => {
    if (href === "/") {
      return pathname === "/" || pathname?.startsWith("/blog");
    }
    return pathname === href || pathname?.startsWith(href + "/");
  };

  const getLinkClass = (href: string, extraClasses: string = "") => {
    const active = isLinkActive(href);
    return `${
      active
        ? "text-foreground font-semibold"
        : "text-zinc-600 dark:text-zinc-400 hover:text-foreground"
    } transition-colors whitespace-nowrap ${extraClasses}`.trim();
  };

  return (
    <header className="flex flex-col gap-4">
      {/* Top bar with Theme Toggle */}
      <div className="flex justify-end items-center">
        <ThemeToggle />
      </div>

      <div className="flex items-start gap-3">
        <h1 data-ascii-name className="w-fit shrink-0">
          <span className="sr-only">artemio</span>
          <picture className="block w-20 sm:w-24 dark:invert">
            <source
              media="(prefers-reduced-motion: reduce)"
              srcSet="/videos/mascot-poster.png"
            />
            <Image
              src="/videos/mascot.webp"
              alt=""
              width={360}
              height={360}
              unoptimized
              loading="eager"
              className="block h-auto w-full"
            />
          </picture>
        </h1>
        <StatusNote />
      </div>
      <nav className="w-full flex flex-wrap items-center justify-start gap-x-3 sm:gap-x-5 gap-y-2 text-xs sm:text-sm font-mono leading-relaxed">
        <Link
          href="/"
          className={getLinkClass("/")}
        >
          blog
        </Link>
        <Link
          href="/about"
          className={getLinkClass("/about")}
        >
          cv
        </Link>
        <Link
          href="/projects"
          className={getLinkClass("/projects")}
        >
          projects
        </Link>
        <Link
          href="/media"
          className={getLinkClass("/media")}
        >
          media
        </Link>
        <Link
          href="/recommendations"
          className={getLinkClass("/recommendations")}
        >
          recommendations
        </Link>
        <Link
          href="/gf"
          className={getLinkClass("/gf", "font-semibold")}
        >
          ♡
        </Link>
      </nav>
    </header>
  );
}
