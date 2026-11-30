---
name: Narra
description: One-bit pixel world for the Narra notes app, where measured numbers are the largest type on the page.
colors:
  ink: "#000000"
  paper: "#ffffff"
typography:
  display:
    fontFamily: "Silkscreen, sans-serif"
    fontSize: "144px"
    fontWeight: 700
    lineHeight: "136px"
  display-number:
    fontFamily: "Silkscreen, sans-serif"
    fontSize: "128px"
    fontWeight: 700
    lineHeight: 0.9
    fontFeature: "tnum"
  headline:
    fontFamily: "Silkscreen, sans-serif"
    fontSize: "48px"
    fontWeight: 400
    lineHeight: "56px"
  title:
    fontFamily: "Silkscreen, sans-serif"
    fontSize: "40px"
    fontWeight: 400
    lineHeight: "48px"
  label-pixel:
    fontFamily: "Silkscreen, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: "16px"
  subhead:
    fontFamily: "Manrope, system-ui, sans-serif"
    fontSize: "22px"
    fontWeight: 600
    lineHeight: 1.2
  body-lead:
    fontFamily: "Manrope, system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 400
    lineHeight: 1.55
  body:
    fontFamily: "Manrope, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Manrope, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 500
    lineHeight: 1.6
  control:
    fontFamily: "Manrope, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: 1
  code:
    fontFamily: "ui-monospace, Cascadia Mono, Consolas, monospace"
    fontSize: "13.5px"
    fontWeight: 400
rounded:
  none: "0px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  2xl: "32px"
  3xl: "56px"
  section: "112px"
components:
  button-primary:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.control}"
    rounded: "{rounded.none}"
    padding: "0 20px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.paper}"
    typography: "{typography.control}"
    rounded: "{rounded.none}"
    padding: "0 20px"
    height: "48px"
  button-ghost-hover:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
  nav-link:
    textColor: "{colors.paper}"
    rounded: "{rounded.none}"
    padding: "8px 12px"
  nav-link-hover:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
  copy-button:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.none}"
    padding: "0 10px"
    height: "32px"
  copy-button-hover:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
  kbd:
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "1px 6px"
  window:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
  list-item-selected:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    padding: "6px 8px"
---

# Design System: Narra

## Overview

**Creative North Star: "The One-Bit Desktop"**

Narra is drawn the way its Seed icon is drawn: in pure black and pure white, on whole pixels. The page behaves like an early one-bit desktop. Interface windows carry striped title bars and close boxes, selection is shown by inverting a row, and every grey the eye reads is an ordered dither of black and white dots, never a mixed tone. Display lettering is pixel type on an 8px grid; everything people read for meaning is set in Manrope.

The system is built around evidence. The largest type on any surface is a measured number, set in bold pixel numerals, scaled by how impressive the measurement is. Sections alternate black and white grounds to mark territory, and a 50% dither band shades the edge where white meets black. Density is calm: generous section padding (112px), a 1180px column, and hard rules (1px and 2px) doing the structural work that cards and shadows would do elsewhere.

Motion is nearly absent by design. Controls change state instantly by inverting; the one animated moment is the hero window drawing itself in, row by row, in sixteen discrete steps.

**Key Characteristics:**
- Two colors only: ink black and paper white. Greys exist only as ordered dither.
- Silkscreen pixel type for display, wordmark and window chrome, always at multiples of 8px.
- Manrope for all reading text and all controls.
- Square corners and hard 1px or 2px rules everywhere; the Seed's rounded tile is the single exception.
- Controls invert on hover and press, with no transition.
- Interface depictions are one-bit windows with striped title bars, never screenshots in a glossy frame.

## Colors

A strict one-bit palette: two values, with all intermediate tone produced by dither patterns.

### Neutral
- **Ink Black** (`ink`): the dark ground of the hero, features, closing and footer; text and rules on white grounds; the fill of selected list rows and of terminal blocks.
- **Paper White** (`paper`): the light ground of the Speed and Install sections; text and rules on black; the face of every interface window; the resting fill of the primary button on dark grounds.

### Dither Fields
- **50% checker** (1px black/white checkerboard, 2px tile): the shading band (16px tall) at the top and bottom edge of every white section, and the drop shadow under floating overlays.
- **Sparse field** (one white pixel in eight on black, drawn at 2px pixels on an 8px tile): the closing section's ground, a dim starfield that lifts the final panel off pure black.

### Named Rules
**The One-Bit Rule.** Every pixel is `ink` or `paper`. A grey, a tint, an opacity below 1 on a color, or an antialiased gradient is a defect. To shade, dither.

**The Territory Rule.** Sections alternate full-bleed black and white grounds; the change of ground is the section divider. White sections are edged with the 50% dither band.

## Typography

**Display Font:** Silkscreen (with sans-serif fallback), weights 400 and 700
**Body Font:** Manrope (with system-ui, sans-serif), weights 400, 500 and 600
**Code Font:** the platform monospace (ui-monospace, Cascadia Mono, Consolas)

**Character:** Silkscreen is the Seed's grid turned into letters: blocky, wide, unmistakably pixel. Manrope is a clear, slightly geometric grotesque that carries every sentence, so the pixel face never has to be read at length.

### Hierarchy
- **Display** (Silkscreen 700, 144px / 136px; 112px at 960px and below, 80px at 640px and below): the hero's measured number ("2 ms"). Units sit at 0.5em with a 0.25em gap.
- **Display Number** (Silkscreen 700, 80 to 128px, line-height 0.9, tabular numerals; 56px on phones): benchmark figures, sized in proportion to the claim (fastest result largest).
- **Headline** (Silkscreen 400, 48px / 56px; 32px / 40px on phones): the hero sentence that leads into the display number.
- **Title** (Silkscreen 400, 40px / 48px; 32px / 40px on phones): section titles.
- **Label Pixel** (Silkscreen 400, 16px / 16px): window title bars, the sidebar heading inside the window, the NARRA wordmark (tracked 0.42em). 8px inside the small feature windows.
- **Subhead** (Manrope 600, 19 to 22px, line-height 1.2): feature, step and install headings.
- **Body Lead** (Manrope 400, 18 to 19px, 1.55): hero pitch (max 36ch) and section ledes (max 56ch).
- **Body** (Manrope 400, 17px, 1.6): running text; feature copy capped at 46ch.
- **Label** (Manrope 500, 13px): source lines, captions, provenance tickets, menu detail text.
- **Control** (Manrope 600, 15 to 16px, line-height 1): buttons, nav links, menu items.

### Named Rules
**The Eight-Pixel Rule.** Silkscreen sizes and line-heights are whole multiples of 8px (8, 16, 32, 40, 48, 56, 80, 96, 112, 128, 136, 144). Any other size blurs the pixel grid.

**The Evidence Is Largest Rule.** The biggest type on a surface is a measured number with its unit, never a slogan.

**The Pixel Display, Sans Reading Rule.** Silkscreen never sets a sentence longer than a headline. Paragraphs, controls and labels are Manrope.

## Layout

A single centered column, `min(1180px, 100% - 48px)`, with full-bleed section grounds. The hero is a two-column grid (0.92fr text, 1.08fr window, 56px gap) that stacks below 960px. Feature tiles form a two-by-two grid separated by 2px white gutters (the grid's white background showing through), stacking to one column below 960px. Install steps are three columns with a 2px top rule each, stacking below 960px. The closing panel narrows to 760px.

Spacing runs on a 4px base: 4, 8, 12, 16, 24, 32 inside components, 56px between a section's intro and its content, 112px section padding (80px on phones), 128px for the closing section. Breakpoints are 960px (stack grids) and 640px (hide the window sidebar, flow the finder inline, shrink pixel type one step, keep only the last nav link).

## Elevation & Depth

The system is flat. Depth comes from ground inversion (a white window on a black field reads as raised) and from dither, never from blur or soft shadows. There is exactly one shadow device: a 50% dither block offset down and right behind a floating overlay, the way one-bit desktops shadowed windows and menus.

### Shadow Vocabulary
- **Dither drop** (50% checker block, offset 6px from the top-left and extending 8px past the bottom-right edge, behind the element): floating overlays inside a window, currently the finder. Not for buttons, cards or sections.

### Named Rules
**The No Blur Rule.** No `box-shadow` with blur, no `filter: blur`, no backdrop blur, no translucency. If something needs to look lifted, invert its ground or give it the dither drop.

## Shapes

Every edge is square (0px radius). Borders are 2px for structure (windows, buttons, menus, grid frames, title bar underlines, step rules) and 1px for subordinate division (benchmark rows, the split button's inner seam, keycaps, the copy button, the footer rule). A dashed 1px border marks a provenance ticket. Icons are hand-placed pixel paths on a 7px grid with crisp edges (chevron, arrow); sprites render with `image-rendering: pixelated`. The only curve in the system is the Seed icon's rounded tile, which is a fixed brand asset.

## Components

### Buttons
Flat, square, one-bit slabs that flip their colors when touched.
- **Shape:** square corners, 2px border in the current text color, 48px minimum height, 20px side padding, Control type.
- **Primary:** on a dark ground, a white slab with black text; on a light ground, a black slab with white text.
- **Hover / Active:** the slab inverts instantly (no transition): it becomes the ground color with the border remaining. Focus is a 2px outline in the current color, offset 3px.
- **Ghost:** transparent with a 2px border in the text color and a trailing pixel arrow; inverts to a filled slab on hover and press.
- **Split button:** the primary download joins a 48px-square menu trigger with a 1px seam; the trigger holds a pixel chevron that rotates 180deg when open. The menu opens 6px below, black with a 2px white border, rows of 12px / 16px padding that invert on hover.

### Navigation
Top bar: the 32px Seed and the NARRA pixel wordmark left, four Manrope 600 links right with 8px / 12px padding. Links invert to a white block on hover. Below 640px only the last link (GitHub) remains.

### Inputs / Fields
The finder input is borderless inside its framed overlay: Manrope 500 15px in ink, placeholder in full ink (no grey placeholder), preceded by a keycap. The overlay's field row is closed by a 2px rule.

### Keycaps
Inline `kbd`: 1px border in the current color, 1px / 6px padding, Manrope 600 12px, square. Multi-key shortcuts are adjacent caps with a 4px gap.

### Interface Window (signature)
A depiction of Narra in one-bit chrome: white face, 2px border, a 32px title bar filled with 2px black/white horizontal stripes behind a white-backed Silkscreen 16px title, and a 16px square close box at the left. The hero window has a 180px sidebar ruled off by 2px, with the current note shown as an inverted row and children indented 16px per level. Feature tiles use a small version (8px title type) as their illustration. The hero window boots once: a stepped clip reveal from top to bottom, 640ms in 16 steps after 120ms; with reduced motion it is shown already drawn. Mocks are captioned as mocks.

### Selectable Lists
Finder results, sidebar rows and vignette lists mark the current item by inverting the row (black fill, white text). Matched characters in finder results are Manrope 600 and underlined, never highlighted with a color.

### Benchmark Rows
A definition list under a 2px top rule: each row is the task (Manrope 600 20px, with a 15px 500 detail line) against its time in Display Number type, separated by 1px rules, 24px vertical padding. Closed by a dashed provenance ticket naming the benchmark source.

### Terminal Block
A black block (16px padding, 20px left) holding platform-monospace commands with a non-selectable `$` prompt, and a 32px-tall Copy button: black with a 1px white border, inverting on hover and press, reporting "Copied" or "Select it".

## Do's and Don'ts

### Do:
- **Do** use only `ink` and `paper`; make every grey with the 50% checker or the sparse dither field at whole-pixel scale with `image-rendering: pixelated`.
- **Do** set Silkscreen at multiples of 8px only, and keep it to display numbers, headlines, titles, the wordmark and window chrome.
- **Do** show state by inversion: hover, press, open and selected all flip ink and paper, instantly.
- **Do** make the largest element on a surface a measured number with its unit, sized by the measurement.
- **Do** draw the product as a one-bit window with a striped title bar and close box, and caption mocks as mocks.
- **Do** separate with hard rules: 2px for structure, 1px for subordinate rows.
- **Do** give state changes no transition; the only motion is the stepped window boot, removed under reduced motion.

### Don't:
- **Don't** use any grey hex value, opacity tint, smooth gradient or blurred shadow. Hard-stop stripes in window title bars are the only gradient syntax allowed, because they render as solid pixel rows.
- **Don't** round corners on anything except the fixed Seed icon tile.
- **Don't** set paragraphs, buttons or labels in the pixel face, or set the pixel face at sizes off the 8px grid.
- **Don't** use color to highlight matches or selection; underline, weight and inversion carry it.
- **Don't** put a card inside a card: feature illustrations are windows, not nested panels.
- **Don't** add easing transitions to hovers; one-bit controls flip, they do not fade.
