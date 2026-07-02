# Rebuild workflow reference

## Contents

- Source audit
- Coordinate normalization
- Artifact Tool workspace
- Reconstruction order
- SVG and connector handling
- Table handling
- Verification
- Serial batches

## Source audit

For every source page, record:

- HTML entry point and asset directories;
- fixed canvas dimensions and aspect ratio;
- base/background image and natural dimensions;
- inline and external SVG;
- tables and exact cell data;
- fonts, weights, sizes, line heights, colors, opacity, borders, shadows, gradients, and corner radii;
- missing local files and remote runtime dependencies.

Run the bundled inspector first:

```bash
node "$SKILL_DIR/scripts/inspect-html-slide.mjs" "$SOURCE_FOLDER"
```

Render the HTML in a browser at the detected canvas size when CSS inspection is insufficient.

## Coordinate normalization

Preserve a source `1600 x 900` canvas directly. For another 16:9 canvas, use one uniform scale:

```text
scale = target_width / source_width
x = source_x * scale
y = source_y * scale
w = source_w * scale
h = source_h * scale
font_size = source_font_size * scale
```

Do not calculate independent horizontal and vertical scales for a 16:9 source.

## Artifact Tool workspace

Follow the workspace rules from the `presentations` skill. Compute an external scratch root from the operating system rather than hardcoding a username or home directory.

```bash
SCRATCH_ROOT="$(node -p "require('node:os').tmpdir()")"
WORKSPACE="$SCRATCH_ROOT/codex-presentations/$THREAD_ID/$TASK_SLUG"
TMP_DIR="$WORKSPACE/tmp"
mkdir -p "$TMP_DIR"

node "$PRESENTATIONS_SKILL_DIR/container_tools/setup_artifact_tool_workspace.mjs" \
  --workspace "$TMP_DIR"
```

Keep generated source, previews, layouts, inspection output, and QA notes under `TMP_DIR`. Place only final deliverables at the requested destination.

## Reconstruction order

Build each slide back-to-front:

1. full-slide base/background image;
2. connectors that pass behind panels;
3. large panels, cards, strips, chart frames, and table frames;
4. table grids and emphasized cells;
5. foreground connectors and internal arrows;
6. SVG icons, logos, and complex diagrams;
7. editable text boxes.

Use stable object names so individual elements can be inspected and revised.

## SVG and connector handling

Preserve source SVG markup, viewBox, strokes, fills, opacity, and transforms. Insert exact SVG assets for icons, logos, and complex line art.

Inspect SVG arrow layers before embedding them:

- Convert `M x1 y H x2`, `M x1 y V y2`, and simple `M x1 y1 L x2 y2` paths into straight native connectors.
- Map `stroke-dasharray` to dashed connectors.
- Convert simple cubic arrows to curved connectors when the result remains faithful.
- Keep complex paths as SVG when native reconstruction would introduce visible drift.
- Draw behind-content arrows before panels and foreground arrows after panels.

Artifact Tool uses `tail` for the destination arrowhead in this anchor order:

```js
function nativeArrow(slide, name, from, to, options = {}) {
  const connector = slide.shapes.connect(from, to, {
    kind: options.kind ?? "straight",
    line: {
      style: options.dashed ? "dashed" : "solid",
      fill: options.color ?? "#f03516",
      width: options.width ?? 2,
    },
    tail: { type: "triangle", width: "lg", length: "lg" },
    cap: "round",
    join: "round",
  });
  connector.name = name;
  if (options.front) connector.bringToFront();
  return connector;
}
```

## Table handling

Never screenshot a table with readable source data. Rebuild outer borders, grid lines, row/column fills, column widths, row heights, alignment, font weights, and emphasized values. Inspect exported PPTX text to verify every cell value.

## Verification

For every finished PPTX:

1. export a generated-deck PNG;
2. save layout JSON, inspection NDJSON, montage, and a short QA ledger;
3. import the PPTX back with Artifact Tool;
4. export an imported-deck PNG;
5. inspect `slide,textbox,shape,image,table,chart`;
6. confirm slide count, text completeness, SVG/image objects, table data, connector direction, and canvas bounds;
7. compare both renders with the source and fix visible drift.

Do not treat the initial in-memory preview as final evidence. PPTX serialization can change text wrapping, SVG behavior, and connector routing.

## Serial batches

For numbered page folders:

- expand the requested range;
- process each folder independently;
- finish generation, preview, reverse import, inspection, and correction for page `N`;
- start page `N+1` only after page `N` passes;
- use predictable names such as `N.pptx`;
- stop and report a blocking page rather than silently skipping it.
