# Product

<!-- impeccable:product-schema 1 -->

Scope: the Narra product and its landing page at `/narra`. The rest of this site (the blog) is a separate product and is not described here.

## Platform

web

## Users

Primary: students and people who jot things down all day (lecture notes, to-dos, reading notes, passing ideas) on Windows or Linux. Their job is getting a thought down before it is gone, then finding it again. Developers and terminal users are a secondary audience, not the lead.

## Product Purpose

Narra is a small, quiet notes app for Windows and Linux. Success for the landing page: a visitor believes Narra is the fastest way to write a note down, and downloads it.

## Positioning

Fast note-taking is the lead belief: open it, press Ctrl+N, type. Notes are short and bite-sized. The app is light enough to leave open all day. Search speed is one supporting point, not the headline.

Numbers the page may use, each with its source in the page's Sources list:

- About 5 MB of memory for Narra's own process at idle: private working set, as its title-bar monitor and Task Manager report it, measured on Narra 0.2.1 (Windows 11, 10 s after opening a 9-note workspace). The WebView2 renderer is separate and must not be folded into this figure.
- 5.7 MB Windows installer (`Narra_0.2.1_x64-setup.exe`, 5,712,456 bytes); Linux .deb 9.1 MB. Update these with each release (`gh release view <tag> --repo artemiui/narra --json assets`).
- About 2 ms to find a note by name among 5,000, under 20 ms to search every note (`bench_large_workspace`, release build).

No launch-time figure exists yet. Do not claim one until it is measured with a stated method.

## Direction (0.3)

Narra is moving to a chat-like format: each file is a channel of short, dated cells, folders are categories, a composer sits at the bottom, and cells reorder by drag. Until 0.3 ships, the page labels this "Coming in 0.3" and shows it only as a captioned design preview.

## Operating Context

Desktop app (Tauri v2: Rust backend, CodeMirror editor, WebView2 on Windows). Workspaces are folders, with a switcher in the sidebar; Ctrl+O finder, `[[wiki links]]` with backlinks, Ctrl+Shift+F full-text search, live KaTeX math, Later boards for reels, videos, articles and images, a dark theme, and in-app updates. Windows and Linux only.

## Capabilities and Constraints

- Downloads: https://github.com/artemiui/narra/releases/latest. Install from source stays as the secondary path.
- No macOS build. No account, sync service or pricing exists; never imply them.
- The page is hosted on the owner's blog (Next.js, `/narra`) but need not match the blog's look.

## Brand Commitments

- Name: Narra, set in the page's sans-serif.
- Logo: the seedling mark from `brand/` in the Narra repository, copied to `public/narra/`: `narra-animated.svg` (animated, on a dark tile; the hero mark), `narra-icon.svg` (app icon, favicon), `narra-mark.svg` (tile-less, `currentColor`). Take updates from the Narra repository rather than editing the copies.

## Evidence on Hand

- The figures above and their sources.
- Open-source repository: https://github.com/artemiui/narra (MIT).
- Screens: `public/narra/shots/hero.webp` and `later.webp`, captured from Narra 0.2.1 in its dark theme on a sample workspace. The owner will replace them with 0.3 captures under the same names (2560 × 1600, 16:10, WebP).
- No testimonials, user counts, press, or star counts exist; do not invent them.

## Product Principles

1. Writing comes first: nothing stands between opening Narra and typing.
2. Every number on the page has a source.
3. The user's notes are plain files they own.
4. Quiet: dark, calm, nothing demands attention.
