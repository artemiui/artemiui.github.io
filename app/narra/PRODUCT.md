# Product

<!-- impeccable:product-schema 1 -->

Scope: the Narra product and its landing page at `/narra`. The rest of this site (the blog) is a separate product and is not described here.

## Platform

web

## Users

Primary: students and researchers who take lecture, reading and research notes that mix prose with mathematics, on Windows or Linux. Their job is capturing and connecting ideas quickly during and after lectures or reading, then finding them again. Developers and terminal users are a secondary audience, not the lead.

## Product Purpose

Narra is a fast, keyboard-native Markdown and LaTeX notes app. Notes are plain `.md` files in a folder the user chooses. Success for the landing page: a visitor believes Narra is fast and downloads it.

## Positioning

Speed is the lead belief. Rust indexes, searches and watches the notes folder, so the editor never waits. Measured on a generated 5,000-note (10 MB) workspace: finding a note by name about 2 ms, full-text search under 20 ms, backlinks about 5 ms, renaming with link rewrites about 40 ms. Supporting facts: math is first-class (live KaTeX, keyword expansion, symbol dictionary), and notes are plain files, open source under MIT.

## Operating Context

Desktop app (Tauri v2: Rust backend, CodeMirror editor, WebView2 on Windows). Workspaces are folders; Ctrl+O fuzzy finder, sidebar, `[[wiki links]]` with backlinks, Ctrl+Shift+F full-text search, outline, images, link preview cards, terminal use (`narra ~/notes`, git editor). Windows and Linux only.

## Capabilities and Constraints

- Downloads: the owner will publish a GitHub Release (Windows and Linux) before the page goes live; the primary action links to https://github.com/artemiui/narra/releases/latest. Install from source stays as the secondary path.
- No macOS build. No account, sync service or pricing exists; never imply them.
- The page is hosted on the owner's blog (Next.js, `/narra`) but need not match the blog's look.

## Brand Commitments

- Name: Narra. Wordmark: NARRA in wide-spaced (about 0.42em) sans-serif capitals; all text sans-serif.
- Icon: the pixel-art Seed, a sleepy seedling, white on a black rounded tile on a 32 × 32 grid (`public/narra/narra-icon.svg`, `narra-mark.svg`). Chosen by the owner; do not redraw it.

## Evidence on Hand

- Measured benchmarks above (from the repository's `bench_large_workspace` test).
- Open-source repository: https://github.com/artemiui/narra (MIT).
- Screenshots: the owner will provide real captures of Narra. Until then, use clearly labelled placeholders or an authored mock of the interface; never present a mock as a screenshot.
- No testimonials, user counts, press, or star counts exist; do not invent them.

## Product Principles

1. Speed is shown, not claimed: every speed statement cites a measured number.
2. The user's notes are plain files they own.
3. Math is a first-class citizen, not a plugin.
4. Keyboard first: every action is one shortcut away.
