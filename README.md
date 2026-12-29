# Astra homepage

Hero, trust section and four-stage "how it works" story for Astra: React, TypeScript, SCSS and GSAP, built with Vite.

```bash
npm install
npm run dev      # local development
npm run build    # type-check and build to dist/
npm run preview  # serve the build
```

## Where things are

| Path | What it holds |
| --- | --- |
| `src/data/phases.ts` | All text, numbers, colours and guide steps for Discover, Exploit, Validate and Fix |
| `src/components/Hero.tsx` | Load sequence, phase state and the one-time automatic play-through |
| `src/components/` | Nav, headline, tabs, dashboard panels, live card, guided popup, side scanners |
| `src/lib/network.ts` | The travelling squares between the tabs and the dashboard |
| `src/lib/dots.ts` | Data behind the main square chart in each phase |
| `src/components/Trust.tsx` | Blue trust section below the hero |
| `src/assets/piles/*.svg` | The four piles, converted from the Figma layers. `data-p` names the parts that animate |
| `src/data/stages.ts` | Order of the piles, their screen-reader text, and the text beside each one |
| `src/components/Process.tsx` | The story as one timeline, started and paused by the scroll position |
| `src/components/Pile.tsx`, `Transfer.tsx` | One pile with its scanner, and the code running down between two piles |
| `src/lib/stageTimelines.ts` | Timing of every stage, the scanner and the data transfer |
| `src/lib/decode.ts`, `src/data/codeGlyphs.ts` | The decode effect on the text inside the piles and on the section headline |
| `src/components/Type.tsx`, `src/data/type.ts` | Text in the typefaces of the design, drawn word by word from outlines |
| `src/styles/main.scss` | Base and hero styles |
| `src/styles/sections.scss` | Styles for the two sections below the hero |
| `src/styles/_tokens.scss` | Colours, fonts and the `--u` unit |

`--u` is one design pixel of the 1920px Figma frame. Sizes written as `u(24)` scale with the viewport.

## Before launch

- **Fonts.** The design uses Switzer, Season Mix, Regesto Grotesk and F37 Bolton. Their files are not in this repository; the text is drawn from outlines instead (`src/data/type.ts`, `headline.ts`, `labels.ts` and the pile SVGs), so it looks the same everywhere. A changed or new word needs its outline there, otherwise that sentence falls back to Inter. Season Mix was supplied as a trial version: buy the licences before the site goes live.
- **Placeholder content.** Only Discover was designed. The Exploit, Validate and Fix screens, and all their figures, are placeholders. So are the figures and findings inside the trust card. The four texts beside the piles (`NOTES` in `src/data/stages.ts`) are draft copy; a changed word needs its outline in `src/data/type.ts`.
- **Links.** Navigation and buttons point to `#` anchors. Product and Pentest have no dropdowns yet.

## Behaviour

- The load sequence runs once. The four phases then play through once, until the visitor picks a tab or opens the guide.
- Below the hero, the story starts when the visitor arrives: the piles land one by one with the dashed lines between them, then stage, data transfer, stage and so on run without a break. It does not depend on scrolling, plays once, and waits while the section is off screen. Only the active pile has blue sides: they fade back to grey as its data leaves, its content is muted, and the next pile lights up. Text inside the piles is decoded letter by letter. The piles never move relative to each other; where the picture is taller than the window it glides up as a whole. A finished stage is the artwork as drawn.
- The release tabs and grid sit exactly where Figma places them, so the pile above covers part of Release 2.5 and all of Release 2.6.
- Canvas work stops when the section is off screen or the browser tab is hidden.
- `prefers-reduced-motion` shows the finished page without movement.
- Below 1000px the side scanners are hidden and only slim rails remain, and the texts beside the piles move below them.
