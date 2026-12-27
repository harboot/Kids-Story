# Coloring page

On the closing page of The Little Mermaid (the trial) and The Three Little Pigs (user, 2026-12-27),
made so that another story can add its own. The button stands next to AR. User decisions: only the character is painted, one
brush, an eraser in the place of white, then undo; the picture is large and moves with a scroll bar
on its right, without zoom; Play without AR, in the place and with the animals of the story.

## How it works

- `core/coloring/drawing.js` rasterizes a front view of the story's 3D model on the CPU: the part
  at every pixel, and the layer of outlines, face features and soft shading. No WebGL, so tests run it.
- `core/coloring/paint.js` keeps one palette number per pixel. A stroke stays inside the part where
  it began (or the first part it reaches). Undo goes back 30 steps, also over "clear all".
- `core/coloring/paint-texture.js` projects the page back on the model. Each part has its own copy
  of the page with its colors spread outward, so hidden surfaces take the nearest color of their
  own part and the face never shows on the back of the head.
- `core/coloring/coloring-screen.js` is the screen. Play uses the app's own renderer while the
  reading page keeps the story loop asleep. In Play a tap approaches the picked object's centre by 30%, a double tap within 350 ms and 30 px deepens it to 50% without a second reaction; after holding, the camera returns. Drag releases focus, reduced motion reacts immediately. The paint stays while the app is open; it is not saved.

## Adding a story

Give `coloring: { 'full-story': factory }` in the story's `index.js`. The factory returns
`{ object, figure, parts, partOf, stage(scene), pick(raycaster), tap(raycaster), update(dt) }`: `figure` is what is painted (facing +z, in
its drawing pose, arms clear of the body), `object` is what goes on the stage. `stage(scene)` builds the place around it when
Play first opens (light, set, animals) and returns the camera's `target`, its `rise` above that,
`fov`, the `width` and `height` that stay in view, and maybe a `turnLimit` (radians either way).
`page` (`{ height, tall }`, both optional) is for a taller picture: its pixels, and the most screens it
may be high. `pick(raycaster)` returns `{ id, point, react }` from `pickStageTap` without starting the reaction; `tap(raycaster)` acts immediately for callers without camera focus. On a miss Play focuses the stage centre and keeps the story's fallback reaction. Several characters stand one above the other on the page and side by side on the stage. `partOf(mesh name, mean
linear color, mesh)` names the part of each mesh, or null for a face feature that is always drawn. A mesh
with vertex colors is asked about shape by shape; shapes of different parts must not share vertices.
