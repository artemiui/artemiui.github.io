---
name: Narra
description: A quiet dark product page for the Narra notes app, with large calm type and the app itself as the imagery.
colors:
  bg: "#000000"
  surface: "#0e0e0e"
  raised: "#1a1a1a"
  line: "#222222"
  text: "#f5f5f5"
  muted: "#8f8f8f"
typography:
  display:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "clamp(48px, 8.4vw, 104px)"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "-0.045em"
  title:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "clamp(36px, 4.6vw, 56px)"
    fontWeight: 500
    lineHeight: 1.05
    letterSpacing: "-0.035em"
  stat:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "clamp(56px, 6vw, 80px)"
    fontWeight: 500
    lineHeight: 1
    fontFeature: "tnum"
  lead:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "19px to 20px"
    fontWeight: 400
    lineHeight: 1.5
  body:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "13px to 15px"
    fontWeight: 400
  code:
    fontFamily: "Geist Mono, ui-monospace, Consolas, monospace"
    fontSize: "13.5px"
rounded:
  control: "999px"
  frame: "16px"
  small: "6px to 12px"
spacing:
  section: "144px (112px at 960px and below)"
  block: "48px between a section's intro and its content"
  gap: "16px between cards"
components:
  button-primary:
    backgroundColor: "{colors.text}"
    textColor: "{colors.bg}"
    rounded: "{rounded.control}"
    height: "48px"
    padding: "0 24px"
  button-secondary:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.text}"
    rounded: "{rounded.control}"
    height: "48px"
  frame:
    backgroundColor: "{colors.surface}"
    border: "1px solid {colors.line}"
    rounded: "{rounded.frame}"
---

# Design System: Narra

## Overview

**North star: "The app is the picture."** The page is black, quiet and spacious. Large, tightly tracked sans-serif headlines carry the message; real captures of Narra are the imagery. There is one grey for secondary text and two dark surfaces for frames and controls. Nothing glows, nothing has a gradient, nothing pulses.

The page leads with writing, not searching. The hero is the animated seedling mark, a two-line headline with a deliberate break, one sentence, and the download. Figures appear once, as stat cards, and each one links to its source at the foot of the page.

## Colors

- **bg** `#000`: the page ground.
- **surface** `#0e0e0e`: frames, stat cards, terminals, menus.
- **raised** `#1a1a1a`: secondary buttons, keycaps, the selected row in the 0.3 mock, the composer.
- **line** `#222`: 1px borders and rules.
- **text** `#f5f5f5`: headlines, body emphasis, the primary button's fill.
- **muted** `#8f8f8f`: secondary copy, captions, nav links at rest.

No accent color. Emphasis comes from size and from text against muted.

## Typography

Geist for everything people read; Geist Mono for commands and file names.

- **Display** (500, up to 104px, line-height 1, -0.045em): the hero headline only, on two lines with a hard break.
- **Title** (500, 36 to 56px, -0.035em): section headlines, one short sentence, max 20ch.
- **Stat** (500, 56 to 80px, tabular): the number in a stat card; the unit at 0.4em in muted.
- **Lead** (400, 19 to 20px, muted): the sentence under a headline, max 52ch.
- **Body** (400, 17px): feature points; the bold lead-in is text, the rest muted.
- **Label** (13 to 15px): captions, eyebrow, badge, footer, sources.

## Layout

One centered column, `min(1180px, 100% - 48px)`. The hero is centered; every other section is left-aligned. Sections are separated by space alone (144px), not by grounds or rules. Two-up sections (`duo`) put copy left and a frame right at 0.8fr / 1.2fr and stack below 960px. Stat cards are three across; the "Quiet by default" points are four columns under hairline rules (two at 960px, one at 640px).

## Components

- **Buttons.** Pills, 48px tall. Primary is white with black text; secondary is `raised`. The download is a split button: the pill plus a chevron trigger that opens a menu of platforms. Hover shifts the fill by one step with a 150ms ease.
- **Top bar.** Sticky, black, 1px bottom rule: mark and name, muted text links, a small white Download pill on the right.
- **Frames.** Screens and the 0.3 mock sit in a 16px-radius `surface` frame with a 1px `line` border, no shadow.
- **Stat cards.** Number first, then a muted caption with a superscript link to its source.
- **Keycaps.** `raised` fill, 1px `#333` border, 6px radius, never broken across lines.
- **Terminals.** `surface` blocks with a muted, non-selectable `$` and a small Copy pill.
- **0.3 mock.** An HTML drawing of the cells layout, always captioned "Design preview of 0.3, not a screenshot", next to a "Coming in 0.3" badge.

## Imagery

Screens live in `public/narra/shots/` and are referenced from the `shots` object at the top of `page.tsx`:

- `hero.webp`: the editor with a note open, sidebar visible.
- `later.webp`: a Later board with cards.

Capture at 1280 × 800 CSS pixels and device scale 2 (2560 × 1600), dark theme, a tidy sample workspace with no personal data, and save as WebP around quality 80. Keep the file names so the page needs no change.

## Motion

The animated logo moves on its own (an entrance and a slow loop) and stops under `prefers-reduced-motion`, which the SVG handles itself. The hero text rises in once, 700ms with a 60ms stagger; the hero screenshot does not animate, so it paints at once. Hovers ease over 150ms. Nothing else moves.

## Do's and Don'ts

- **Do** lead with writing speed; keep search as a supporting point.
- **Do** source every number in the Sources list, and mark approximate ones with `~`.
- **Do** label anything from 0.3 as coming, and mocks as mocks.
- **Don't** add gradients, glows, blurred shadows, or a second accent color.
- **Don't** redraw or recolor the logo files; copy updates from the Narra repository's `brand/` folder.
- **Don't** add a dependency for motion or icons; the page is static HTML and CSS.
