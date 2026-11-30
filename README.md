# nwHacks 2021 | Final Site

Static build of the **"Final Version"** page from the *nwHacks 2021 Design Direction* Figma file, hosted on GitHub Pages.

Live: https://philmany.github.io/py-portfolio-design/

## Stack
Plain HTML, CSS and vanilla JS. No build step. Fonts are self-hosted HK Grotesk (`assets/fonts`).

## Animations (from the designer's notes in Figma)
1. **Loading screen**: logo "breathes" between the non-glow and glow states.
2. **Scrolling ad panel**: flips every ~3s, pauses on hover/focus, each slide is clickable.
3. **Stats ticker**: auto-scrolling left to right, pauses on hover.

Extras: scroll and pointer parallax on the hero, live neon/hologram/lamp effects layered on the illustration, CRT boot and word-by-word reveal on the About display, rotating "nwLogs" on the third station panel, smooth FAQ accordion with the pink scrollbar, sponsor tiers sized by level, apply modal, mobile drawer. All motion respects `prefers-reduced-motion`.

## Notes
- Sponsor names are fictional placeholders.
- FAQ answers are mock copy.
- Hero and About illustrations are exports from Figma; everything else is built in code.
