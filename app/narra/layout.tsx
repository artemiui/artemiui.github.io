import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Manrope, Silkscreen } from "next/font/google";
import { siteConfig } from "@/lib/siteConfig";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

// Pixel display lettering, on the same whole-pixel logic as the Seed icon.
const silkscreen = Silkscreen({
  variable: "--font-pixel",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
});

const title = "Narra";
const description =
  "A fast, keyboard-native Markdown and LaTeX notes app for Windows and Linux. Notes are plain .md files in a folder you choose.";
const url = new URL("/narra", siteConfig.url).href;
const images = [
  {
    url: new URL("/share/narra.jpg", siteConfig.url).href,
    width: 1200,
    height: 630,
    alt: "The Narra seedling icon beside the NARRA wordmark",
  },
];

export const metadata: Metadata = {
  title,
  description,
  icons: { icon: "/narra/narra-icon.svg" },
  alternates: { canonical: url },
  openGraph: { type: "website", title, description, siteName: siteConfig.siteName, url, images },
  twitter: { card: "summary_large_image", title, description, images },
};

export default function Layout({ children }: { children: ReactNode }) {
  return <div className={`${manrope.variable} ${silkscreen.variable}`}>{children}</div>;
}
