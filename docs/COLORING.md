# Coloring page

A trial on The Little Mermaid's closing page (user, 2026-12-27), made so that another story can
add its own. The button stands next to AR. User decisions: only the character is painted, one
brush, an eraser in the place of white, Play without AR.

## How it works

- `core/coloring/drawing.js` rasterizes a front view of the story's 3D model on the CPU: the part
  at every pixel, and the layer of outlines, face features and soft shading. No WebGL, so tests run it.
- `core/coloring/paint.js` keeps one palette number per pixel. A stroke stays inside the part where
  it began (or the first part it reaches).
- `core/coloring/paint-texture.js` projects the page back on the model. Each part has its own copy
  of the page with its colors spread outward, so hidden surfaces take the nearest color of their
  own part and the face never shows on the back of the head.
- `core/coloring/coloring-screen.js` is the screen. Play uses the app's own renderer while the
  reading page keeps the story loop asleep. The paint stays while the app is open; it is not saved.

## Adding a story

Give `coloring: { 'full-story': factory }` in the story's `index.js`. The factory returns
`{ object, figure, parts, partOf, update(dt), act() }`: `figure` is what is painted (facing +z, in
its drawing pose, arms clear of the body), `object` may hold more (bubbles). Every mesh needs vertex
colors, and separate shapes must not share vertices: `partOf(mesh name, mean linear color)` names the
part of each shape, or null for a face feature that is always drawn.
