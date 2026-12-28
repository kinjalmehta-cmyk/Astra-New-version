# Astra homepage hero

Animated homepage hero for Astra: React, TypeScript, SCSS and GSAP, built with Vite.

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
| `src/styles/_tokens.scss` | Colours, fonts and the `--u` unit |

`--u` is one design pixel of the 1920px Figma frame. Sizes written as `u(24)` scale with the viewport.

## Before launch

- **Fonts.** The design uses Regesto Grotesk, Season Mix, Switzer and F37 Bolton. The files are not in this repository, so close free fonts stand in. `src/styles/_fonts.scss` shows how to add the originals. The headline and the two blue buttons are drawn from the original outlines in `src/data/headline.ts` and `src/data/labels.ts`; changing their wording means exporting new outlines.
- **Placeholder content.** Only Discover was designed. The Exploit, Validate and Fix screens, and all their figures, are placeholders.
- **Links.** Navigation and buttons point to `#` anchors. Product and Pentest have no dropdowns yet.

## Behaviour

- The load sequence runs once. The four phases then play through once, until the visitor picks a tab or opens the guide.
- Canvas work stops when the section is off screen or the browser tab is hidden.
- `prefers-reduced-motion` shows the finished page without movement.
- Below 1000px the side scanners are hidden and only slim rails remain.
