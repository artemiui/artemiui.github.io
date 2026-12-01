"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Github, Linkedin, Instagram, Mail } from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import { decodeContact } from "@/lib/contact";

const ASCII_NAME = [
  "           __            _    ",
  " ___ _____/ /____ __ _  (_)__ ",
  "/ _ `/ __/ __/ -_)  ' \\/ / _ \\",
  "\\_,_/_/  \\__/\\__/_/_/_/_/\\___/",
].join("\n");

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

      <div>
        <h1 className="text-black dark:text-white">
          <span className="sr-only">artemio</span>
          <pre
            aria-hidden="true"
            className="font-mono text-[10px] sm:text-xs leading-[1.15] whitespace-pre overflow-x-auto"
          >
            {ASCII_NAME}
          </pre>
        </h1>
        <div className="flex items-center gap-1 mt-1 -ml-1">
          <a
            href="https://github.com/artemiui"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center p-1 rounded-md text-zinc-500 hover:text-foreground dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400"
            title="GitHub"
            aria-label="GitHub Profile"
          >
            <Github className="w-5 h-5" />
          </a>
          <a
            href="https://linkedin.com/in/artemioarcega"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center p-1 rounded-md text-zinc-500 hover:text-foreground dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400"
            title="LinkedIn"
            aria-label="LinkedIn Profile"
          >
            <Linkedin className="w-5 h-5" />
          </a>
          <a
            href="https://instagram.com/virtualsarili"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center p-1 rounded-md text-zinc-500 hover:text-foreground dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400"
            title="Instagram"
            aria-label="Instagram Profile"
          >
            <Instagram className="w-5 h-5" />
          </a>
          <button
            type="button"
            onClick={() => {
              window.location.href = "mailto:" + decodeContact();
            }}
            className="inline-flex items-center justify-center p-1 rounded-md text-zinc-500 hover:text-foreground dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400 cursor-pointer"
            title="Email"
            aria-label="Send an email"
          >
            <Mail className="w-5 h-5" />
          </button>
        </div>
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
