# nwHacks 2021 | Final Site

Built from the `MAIN_Website_Desktop` SVG export of the *nwHacks 2021 Design Direction* Figma file.
At 1440 × 1849 the hero matches the SVG exactly; smaller and wider screens recompose its layers.

Live: https://philmany.github.io/py-portfolio-design/

## Structure
- `assets/hero/`: hero split into layers (background, logo, date sign, Apply Now, person, robot, fog). Each keeps its Figma coordinates and is scaled and positioned per breakpoint so both characters stay in view.
- `assets/page-1.svg`, `assets/page-2.svg`: About through Sponsors, and the footer. The blank Sponsors panel is shortened by cutting the middle and cross-fading the seam.
- FAQ pills are HTML copies of the SVG pills, with dropdown answers (mock copy).
- "Made with love" circles show random emoji with matching colours on each load.
- `tools/build-layers.py`: regenerates the SVG assets from the Figma export.

## Motion
Apply Now floats and its letters wave, the stats sign scrolls left to right, and FAQ answers slide open. All motion respects `prefers-reduced-motion`.
