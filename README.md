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
| `src/components/Title.tsx`, `src/lib/headlineFont.ts` | Section headlines in Season Mix, and where its files go |
| `src/components/Type.tsx`, `src/data/type.ts` | Text below the hero, drawn from Switzer outlines |
| `src/styles/main.scss` | Base and hero styles |
| `src/styles/sections.scss` | Styles for the two sections below the hero |
| `src/styles/_tokens.scss` | Colours, fonts and the `--u` unit |

`--u` is one design pixel of the 1920px Figma frame. Sizes written as `u(24)` scale with the viewport.

## Before launch

- **Fonts.** The design uses Regesto Grotesk, Season Mix, Switzer and F37 Bolton. The files are not in this repository. **Season Mix** (all headlines) is switched on by putting `SeasonMix-Regular`, `SeasonMix-Medium` and `SeasonMix-SemiBold` (`.woff2` or `.ttf`) in `src/assets/fonts`; that folder is ignored by git because the licence does not allow the files on a public server. Until then the headlines show their earlier outlines. For the other families close free fonts stand in, and `src/styles/_fonts.scss` shows how to add the originals. The two blue buttons, and the headline without Season Mix, are drawn from outlines in `src/data/headline.ts` and `src/data/labels.ts`; changing their wording means exporting new outlines. Text below the hero works the same way: wording inside the piles is part of the SVG files, and a sentence with a word missing from `src/data/type.ts` falls back to the stand-in font.
- **Placeholder content.** Only Discover was designed. The Exploit, Validate and Fix screens, and all their figures, are placeholders. So are the figures and findings inside the trust card. The four texts beside the piles (`NOTES` in `src/data/stages.ts`) are draft copy; a changed word needs its outline in `src/data/type.ts`.
- **Links.** Navigation and buttons point to `#` anchors. Product and Pentest have no dropdowns yet.

## Behaviour

- The load sequence runs once. The four phases then play through once, until the visitor picks a tab or opens the guide.
- Below the hero, the story starts when the visitor arrives: the piles land one by one with the dashed lines between them, then stage, data transfer, stage and so on run without a break. It does not depend on scrolling, plays once, and waits while the section is off screen. Only the active pile has blue sides: they fade back to grey as its data leaves, its content is muted, and the next pile lights up. Text inside the piles is decoded letter by letter. The piles never move relative to each other; where the picture is taller than the window it glides up as a whole. A finished stage is the artwork as drawn.
- The release tabs and grid sit exactly where Figma places them, so the pile above covers part of Release 2.5 and all of Release 2.6.
- Canvas work stops when the section is off screen or the browser tab is hidden.
- `prefers-reduced-motion` shows the finished page without movement.
- Below 1000px the side scanners are hidden and only slim rails remain, and the texts beside the piles move below them.
