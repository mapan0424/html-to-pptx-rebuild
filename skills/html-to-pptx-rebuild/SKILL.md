---
name: html-to-pptx-rebuild
description: Rebuild fixed-layout HTML slide pages, folders, or zipped HTML decks into high-fidelity editable PPTX files. Use for HTML-to-PowerPoint conversion, screenshot-like HTML slides, numbered slide folders, editable reconstruction of text/tables/cards/shapes/arrows, SVG icon preservation, native connector conversion, 16:9 canvas scaling, preview verification, or reverse-import QA.
---

# HTML to PPTX Rebuild

Treat source HTML as a fixed presentation canvas, not a responsive web page. Preserve its layout while rebuilding visible content as editable PowerPoint objects.

Always use the `presentations` skill and its Artifact Tool workflow for PPTX generation, preview export, and reverse-import inspection.

## Read the workflow reference

Read [references/rebuild-workflow.md](references/rebuild-workflow.md) before generating slides. Use the bundled inspector when auditing a folder:

```bash
node scripts/inspect-html-slide.mjs <html-slide-folder>
```

## Preserve the canvas

- Default to `1600 x 900` unless the user requests another size.
- Detect the source dimensions from CSS, HTML, or a browser render.
- Scale every coordinate and font with one uniform factor for other 16:9 sizes.
- Use a source base/background image as the full-slide raster background when available.
- Do not treat a responsive breakpoint as the presentation canvas.

## Rebuild editable content

- Keep all visible text as editable text boxes unless it is inseparable from the background.
- Rebuild tables as native tables or editable shape/text grids.
- Recreate cards, panels, strips, dividers, badges, and callouts as native shapes.
- Insert exact SVG icons, logos, and complex diagrams as SVG images.
- Convert straight, horizontal, vertical, dashed, and simple curved SVG arrows into native connectors when practical.
- Preserve punctuation, case, spacing, units, opacity, z-order, and alignment.
- Do not redesign or improve the source unless explicitly requested.

## Execute the workflow

1. Inspect the HTML entry point, CSS, assets, canvas, inline SVG, external SVG, images, fonts, and tables.
2. Render the source at its fixed canvas size and record exact geometry and stacking.
3. Create an external scratch workspace following the `presentations` skill; keep temporary files outside the source project.
4. Initialize Artifact Tool in the scratch workspace.
5. Build each slide back-to-front: background, behind-content connectors, panels, grids, foreground connectors, SVG assets, then text.
6. Export PPTX, preview PNG, layout JSON, inspection NDJSON, and a QA ledger.
7. Reverse-import the PPTX, render it again, and verify slide count, editable text, shapes, images, tables, and connectors.
8. Fix visible drift before delivery.

## Process batches serially

For numbered folders, finish generation and QA for page `N` before starting page `N+1`. Use predictable output names and stop to fix a failed page rather than carrying defects forward.

## Apply fidelity priorities

1. Canvas, coordinates, layout, and stacking order.
2. Text completeness and editability.
3. Table data and grid styling.
4. SVG icons, diagrams, cards, strips, and callouts.
5. Shadows, gradients, transparency, and minor decoration.

## Reject common failure modes

- Do not flatten the complete slide into one image.
- Do not rasterize readable text or tables.
- Do not replace exact SVG icons with emoji or generic approximations.
- Do not leave a simple SVG arrow layer as one opaque image.
- Do not skip reverse-import validation.
- Do not declare success with unresolved overlaps, clipping, wrapping, or missing assets.

## Deliver

Report output files, source pages processed, verification performed, and any residual fidelity risks. Link the final PPTX files, not scratch artifacts.
