# You Color — Offline HTML5 Coloring Game

This is a simple, self-contained coloring game built with HTML/CSS/JS.
Open `index.html` in a modern browser (Chrome, Firefox, Safari) to play.

## What is included
- `index.html` — main single-page app
- `styles.css` — styles
- `main.js` — game logic (vanilla JS)
- `assets/`:
  - `gamepage.jpg` — your provided reference image (path used: /mnt/data/gamepage.jpg)
  - simple UI icon SVGs

## How it works
- The project uses an **inline SVG** in `index.html` with separate region elements (each has an `id`).
- Clicking / tapping a region sets its `fill` attribute to the selected color.
- Undo/redo stores fill states (basic implementation).
- Save exports the current SVG as a PNG.

## Replacing the artwork with your traced SVG
1. Replace the inline `<svg id="colorSVG">...</svg>` in `index.html` with a traced SVG where each area you want fillable is a distinct SVG element (path, circle, rect) with a unique `id` attribute.
2. Ensure that the SVG viewBox is square (e.g., `0 0 800 800`) to keep 1:1 aspect ratio. Keep `preserveAspectRatio="xMidYMid meet"`.
3. If you prefer mask-based filling, you can implement region detection in `main.js` by mapping pixel IDs in a mask image — see notes in the original project brief.

## Accessibility & Controls
- Minimum touch target sizes kept in UI.
- Keyboard shortcuts:
  - `U` = undo
  - `R` = redo
  - `S` = save (export PNG)

## Performance Notes
- The demo SVG is small. For high-resolution exports, modify `main.js` save size (variable `size` in `savePNG`) to up to 2048, but be mindful of device memory.

## Extending the project
- Add a color-by-number feature by storing a target state and testing equality.
- Add pinch-to-zoom and panning with a gesture library, or implement via transforms on the SVG container.
- Add pattern fills for colorblind mode (use SVG patterns).

