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
| `src/data/stages.ts` | Text and figures for Go broad, Go deep, Go again and Know it's real |
| `src/components/Process.tsx` | Scroll control for the four layers: which stage plays, and in what order |
| `src/components/Tier.tsx`, `StageContent.tsx` | One isometric layer, and what each of the four holds |
| `src/lib/stageTimelines.ts` | Timing of every stage and of the data moving between layers |
| `src/styles/main.scss` | Base and hero styles |
| `src/styles/sections.scss` | Styles for the two sections below the hero |
| `src/styles/_tokens.scss` | Colours, fonts and the `--u` unit |

`--u` is one design pixel of the 1920px Figma frame. Sizes written as `u(24)` scale with the viewport.

## Before launch

- **Fonts.** The design uses Regesto Grotesk, Season Mix, Switzer and F37 Bolton. The files are not in this repository, so close free fonts stand in. `src/styles/_fonts.scss` shows how to add the originals. The headline and the two blue buttons are drawn from the original outlines in `src/data/headline.ts` and `src/data/labels.ts`; changing their wording means exporting new outlines.
- **Placeholder content.** Only Discover was designed. The Exploit, Validate and Fix screens, and all their figures, are placeholders. So are the product figures and findings inside the trust card and the four layers, and the longer sentence beside each layer (`aside` in `src/data/stages.ts`).
- **Links.** Navigation and buttons point to `#` anchors. Product and Pentest have no dropdowns yet.

## Behaviour

- The load sequence runs once. The four phases then play through once, until the visitor picks a tab or opens the guide.
- Below the hero, the four stages follow the scroll without locking it. Each plays once, in order, and speeds up if the visitor scrolls ahead.
- Canvas work stops when the section is off screen or the browser tab is hidden.
- `prefers-reduced-motion` shows the finished page without movement.
- Below 1000px the side scanners are hidden and only slim rails remain, and the four layers stack down the page instead of staying pinned.
