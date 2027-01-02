# Coloring mode

Shared feature for stories that opt in (user, 2026-12-27). Reference adapters:
Little Mermaid (single swimming character), Three Little Pigs (three land characters),
Pinocchio (single character in an interior), Jack and the Beanstalk (single character
with a clear outdoor orbit), Rapunzel (a long paintable braid with animated joints).
Do not copy the screen or renderer.

## User experience (same for every story)

- From The Complete Story (the Coloring button beside AR) or from Coloring on the homepage. No coloring button per scene.
- Paint the story's original main character(s), never the background, NPCs or scenery.
  The large front-view drawing uses the story's existing 3D model, not an unrelated image.
  Outlines are 2 CSS px and inner lines 1 CSS px on the screen, on every drawing.
  Stray details too small to paint are not left white: a thin scrap takes the paint round it,
  another tiny one keeps the model's color; a part that is small everywhere stays paintable.
  Keep the face features readable and the limbs separated. Multiple characters are stacked
  vertically on the page, not squeezed across the phone.
- Upright, the drawing area is the whole screen; the buttons and the palette (on a half see-through white panel) float
  over it, and the whole picture first sits between them.
- Top row: Back, the ‹ name (i/n) › switch when there is more than one drawing, then Play (▶ icon only).
- Same twenty-one colors (rows of eight small buttons with eraser, Undo, Clear All), one brush, on every drawing 24 CSS px wide on a phone and wider in proportion to a larger screen's short side, constrained to the part of the figure, eraser instead of white,
  then Undo (30 steps, including erase and Clear All), then Clear All (asks for a second tap).
  Scroll bars lie see-through over the picture, outlined in white: a thin line with a large round handle (only the handle takes the finger), on the right and, when it is also wider than the stage, at the bottom. The picture is as large as the screen permits: a tall one has a vertical scroll bar on its
  right; a wide one takes the full height and has a horizontal bar under it. One finger paints;
  two fingers zoom (1 to 3 times) and move it, the wheel zooms on a computer. A second finger soon
  after the first undoes the first one's mark. The brush stays as wide on the screen.
- Play is standard 3D, not AR: reveal the exact painted character in a recognizable
  story setting, preferably the first scene, with its familiar props and animals.
  Keep the character large, with idle motion and short periodic automatic reactions.
  Tap characters/objects for their own reactions. Drag orbits (respect indoor limits).
  Single tap approaches the chosen target 30%; double tap within 350 ms and 30 px
  approaches 50% without a second reaction. Smooth hold and return; drag cancels focus.
  Reduced motion reacts immediately without camera movement.
- Add soft ground shadows only beneath the painted characters, following their movement
  and fading/shrinking with height. No new shadows for incidental NPCs, props or creatures.
  No shadow in the 2D page and no change to the story's regular scenes or AR.
- Back returns to the painting with colors intact while the app is open; paint is not
  persisted across app sessions. No separate menus, text, score or controls per story.

## Simple enough to color (user, 2026-12-28; applies to every new or reworked drawing)

A child colors on a phone, so a drawing is simple even where the model is not:

- At most ten parts to color, each large. Everything else in Play follows the colors of these.
- Details too small to color (pearls, buttons, bands, windows, trim) keep the model's color:
  `partOf` returns null for them.
- A part made of many small pieces (scales, locks) is listed in the adapter's `smooth`, so that
  no lines are drawn inside it (Little Mermaid's tail and top).
- Round shapes that run into each other give saw-toothed or striped lines. An adapter whose parts
  are all `smooth` can set `soften` (CSS px) to calm them (Miko, `stories/flying-monkey`).
- A subject that is still too intricate (the Snow White castle) is not drawn whole: the page
  shows a few large parts of it and Play shows the whole thing. Its adapter adds
  `colored(colors)`, called on entering Play with each part's main color (null where bare), and
  colors the rest of the model from those.

Older drawings with more parts are reworked when the user asks.

## Shared engine

- `core/coloring/drawing.js`: CPU front-view rasterization with a per-pixel part mask,
  outlines, face features and soft shading.
- `core/coloring/paint.js`: one palette number per pixel, part-constrained strokes and undo.
- `core/coloring/paint-texture.js`: projects the page back onto the exact original model.
  Each part gets its own copy of the page; its colors spread outward so hidden surfaces
  take the nearest color of that part, not the face or a neighboring garment.
- `core/coloring/coloring-screen.js`: shared UI, renderer, camera, lifecycle and focus.
  The reading page keeps the story loop asleep. The stage builds once on entering Play.
- `core/coloring/stage-taps.js`: deferred picking so reactions start when focus arrives.

A story may offer a drawing per scene (`coloring` under each scene's id, When I Grow Up): the
button shows in that scene, and with two or more drawings `‹ ›` on the page change them.

## Adding a story

1. Add `stories/<id>/coloring.js` and register `coloring: { 'full-story': factory }`
   in the story's `index.js`, and list the story in `stories/activities.js` (the homepage's
   Coloring list). Reuse its characters and scene builder; do not change the
   regular story or AR for coloring. Record model and stage choices in `SCENES.md`.
2. Factory accepts `{ THREE, reducedMotion = () => false }` and returns
   `{ object, figure, parts, partOf, stage(scene), pick(raycaster), tap(raycaster), update(dt) }`.
   `figure` is the paintable group, facing +Z at construction, eyes open, arms clear;
   `object` is the root for Play (may contain several painted characters).
   Build the drawing pose before returning. Keep invisible hit boxes invisible
   and leave hidden reaction-only effects out of the drawing.
3. List stable semantic part ids (skin/wood, hair, clothing, etc.). `partOf(mesh name,
   mean linear color, mesh)` returns a part id, or null for eyes, brows, smile and
   other fixed face features. Prefer stable names/group ancestry first, original
   material color as needed; throw for unexpected meshes instead of silently
   misclassifying a garment. Vertex-colored models are queried connected shape by
   connected shape; differently painted shapes cannot share vertices. Do not merge
   painting meshes in a way that loses these part boundaries. Check that every part
   has a usable region on the front view and that the face stays unpainted.
   Optional `page: { height, tall }` sets raster height and maximum page screens.
   Choose sizes/part count so the generated texture fits within 4096 × 4096.
4. `stage(scene)` builds lights, setting and NPCs using the existing story helpers
   after the shared engine creates the painted texture and attaches `object`.
   Reposition the same painted model into the stage; do not create a fresh hero.
   Reuse the default familiar environment and its animation; ensure no props or
   NPCs obstruct the hero, use natural lighting, and keep the phone budget (700
   visible meshes, 500k triangles). Return `{ target, rise, fov, width, height,
   turnLimit? }`: target in world coordinates, rise above target, vertical FOV
   in degrees, width/height to stay in view. Give a close hero-centered frame;
   keep land and water silhouettes readable in portrait and landscape.
5. Use `createSoftShadow` from `core/ar/ar-shadow.js` in `stage()` only, as a
   sibling of the painted object on the actual ground. One per painted character;
   adjust world X/Z and `setHeight` in update for land characters. For uneven
   ground, drape onto the real mesh and animate opacity without scaling the
   draped geometry (see Mermaid). Keep a small surface offset to prevent
   z-fighting, including layered floors/rugs. Never add it to the drawing root.
6. Build tap targets from existing character/prop hit areas and use
   `pickStageTap(raycaster, targets, fallback)`. Targets are
   `{ id, hitArea, onTap }`. `pick` returns `{ id, point, react }` and does not
   act; `tap` calls `react()` for immediate callers and returns the id.
   On misses Play focuses the stage center and plays the main character's fallback.
   Let the shared screen handle 30%/50% camera focus. Use `update(dt)` for idle,
   short automatic actions and target updates. Reuse animation helpers, honor
   reduced motion, and allocate no new geometry/materials per frame.
7. No new language/UI keys required; reuse the existing shared controls. Regenerate
   `sw.js` with `node scripts/generate-sw.mjs`.

## Verification for every adapter

Add `tests/<story-id>-coloring.test.mjs` (see Pinocchio or Three Little Pigs).
- Registration only on the final reading page.
- All intended regions have paintable pixels; fixed face features and outline exist.
- Test per-part colors in the projected texture including back/hidden vertices,
  size within 4096 × 4096, and no painted background or NPC.
- Play has the expected environment, props/animals, character-centered camera,
  shadow only for painted characters, and the shadow changes with jumps/swim.
- Test deferred tap picks (correct id/center, no premature reaction), direct taps,
  idle/automatic reactions, safe repeated taps, and the mobile geometry budget.
- Run that adapter test plus `tests/coloring.test.mjs` (shared drawing, brush/undo,
  Play UI and 30%/50% camera), `tests/pwa.test.mjs` and `tests/story-notes.test.mjs`.
  No full test suite locally. Review portrait and landscape in a browser manually
  (including scroll, paint, Play, camera, return to paint). Report if not checked.
