import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import { siteConfig } from "@/lib/siteConfig";

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
});

const title = "Narra";
const description =
  "A small, quiet notes app for Windows and Linux. Press Ctrl+N and type: short notes, kept as plain files you own.";
const url = new URL("/narra", siteConfig.url).href;
const images = [
  {
    url: new URL("/share/narra.jpg", siteConfig.url).href,
    width: 1200,
    height: 630,
    alt: "The Narra seedling icon beside the Narra name",
  },
];

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  icons: { icon: "/narra/narra-icon.svg" },
  alternates: { canonical: url },
  openGraph: { type: "website", title, description, siteName: siteConfig.siteName, url, images },
  twitter: { card: "summary_large_image", title, description, images },
};

export default function Layout({ children }: { children: ReactNode }) {
  return <div className={`${geist.variable} ${geistMono.variable}`}>{children}</div>;
}
