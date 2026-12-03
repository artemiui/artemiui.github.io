import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { siteConfig } from "@/lib/siteConfig";

/**
 * The bionote that closes every article. Social links live on /about, so the
 * note points there instead of repeating them.
 */
export default function AuthorBio({ className = "" }: { className?: string }) {
  return (
    <aside
      aria-label="About the author"
      className={`pt-8 border-t border-zinc-200 dark:border-zinc-800 flex items-start gap-4 ${className}`}
    >
      <Image
        src={siteConfig.authorImage}
        alt=""
        width={56}
        height={56}
        className="w-14 h-14 rounded-lg object-cover border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-800 flex-shrink-0"
      />
      <div className="min-w-0">
        <p className="text-xs font-mono text-zinc-500 dark:text-zinc-500">Written by</p>
        <p className="font-mono font-medium text-foreground leading-snug">{siteConfig.author}</p>
        <p className="mt-2 text-sm font-sans text-zinc-600 dark:text-zinc-400 leading-relaxed">
          {siteConfig.authorBio}
        </p>
        <Link
          href="/about"
          className="mt-3 inline-flex items-center gap-1.5 text-xs font-mono text-zinc-600 dark:text-zinc-400 hover:text-foreground transition-colors group"
        >
          <span>More about me</span>
          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </aside>
  );
}
