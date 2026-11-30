"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** Routes that render as standalone pages, without the blog's header, footer and intro. */
const STANDALONE = ["/narra"];

export default function RouteShell({ site, children }: { site: ReactNode; children: ReactNode }) {
  const path = usePathname() ?? "";
  const standalone = STANDALONE.some((route) => path === route || path.startsWith(route + "/"));
  return <>{standalone ? children : site}</>;
}
