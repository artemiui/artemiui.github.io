"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeToggle from "./ThemeToggle";
import { ASCII_NAME } from "@/lib/asciiName";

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

      <h1 className="text-black dark:text-white">
        <span className="sr-only">artemio</span>
        <pre
          aria-hidden="true"
          data-ascii-name
          className="m-0 w-max max-w-full overflow-visible font-mono text-[10px] min-[400px]:text-[11px] sm:text-[13px] leading-[1.2] whitespace-pre select-none"
        >
          {ASCII_NAME}
        </pre>
      </h1>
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
