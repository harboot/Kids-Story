# CORE source

The modules in `core/` and `vendor/` are copied from
[harboot/Kids-World](https://github.com/harboot/Kids-World) at commit
`59393b8487fcef2f6189e0e37f60f2d6aa77543e` (2026-12-11). Kids-Story keeps its own
copy; nothing is shared at runtime. Port fixes between the repositories by hand
and record each port below.

## Copied modules

| Group | Modules |
| --- | --- |
| Rendering and camera | `renderer.js`, `scene-camera.js`, `scene-framing.js`, `object-distance.js`, `animation-distance.js`, `frame-meter.js` |
| Scenes | `interactive-scenes.js`, `scene-state.js`, `scene-lifecycle.js`, `cinematic.js` |
| Input | `tap-interactions.js` |
| Low poly modelling | `scene-kit.js`, `scene-lighting.js`, `geometry.js`, `terrain.js`, `objects/instance-batcher.js` |
| Animation and motion | `object-animation.js`, `animal-motion.js`, `animal-navigation.js`, `interaction-sequence.js`, `object-attraction.js`, `npc/pass-through.js` |
| Audio | `audio.js`, `audio-cues.js`, `spatial-audio.js` |
| Helpers | `math.js`, `random.js` |
| Characters | `humanoid/*` (Universal Humanoid builder and rig) |
| Three.js | `vendor/three.module.min.js`, `vendor/three.core.min.js`, `vendor/three.LICENSE` |

Not copied on purpose: hand guides and tutorials (`tap-guide.js`, `hand-guide.js`, `tutorial.js`; Kids-Story has no hand hints), drag and drop, object queue and inventory, placement and
collision, spawner, `room/`, `shop/`, `outdoor/`, scene ride, Character Lab and
the Kids-World game shell (`game.js`). Kids-Story has no arranging gameplay.

## Local changes after copying

- The homepage Settings uses `language-menu.js` and `narration.js` for per-language optional downloads; the story shell follows its Watch clock when playing the separate offline narration cache. Missing audio triggers one five-second reminder per app session, not per story; Settings has a small badge while any current narration file is absent from the cache.

- `renderer.js` and `audio.js` take their button labels from `i18n.js` and relabel them
  when the language changes (Kids-Story only: `i18n.js`, `lang/`, `language-menu.js`).
- Kids-Story only: `fullscreen.js` holds the homepage's fullscreen button; `renderer.js` no longer handles fullscreen.

- `humanoid/profile.js` imports `./humanoid.json` (copied from
  `character-lab/humanoid.json`) instead of the Character Lab path.
- `audio.js` stores mute and volume under `kids-story-muted` and
  `kids-story-volume`.
- `audio.js` adds `speak(text)`: a short word through the browser's speech synthesis (an English voice), silent when muted, hidden or without such a voice (ABC Land's letter names). Another `lang` uses that language's voice, or the English one with `fallback` words.
- `audio.js` also plays scores for several instruments (`score.js`), rendered in a worker as a stereo loop; the older `bars` scores play as before.
- `renderer.js` refreshes the (otherwise cached) shadow map every frame for a
  scene that sets `scene.userData.liveShadows` (Pinocchio scene 4).
- `renderer.js` draws again after `webglcontextrestored`. `display-recovery.js` (Kids-Story
  only) waits 4 s of visible time for it, then reloads the page (same story and scene),
  at most once a minute; after that the shell shows the error (user, 2026-12-25).

- `story-preloader.js` shares lazy module promises between idle preloading and foreground story selection; it never creates scenes.

- `site-url.js` anchors app-relative asset and Worker URLs at the site root. It
  stays external at its original path in the deployment bundle (user, 2026-12-26).
  Use it instead of module-relative `import.meta.url` in code that esbuild may relocate.

## Kids-Story modules in `core/`

Written for Kids-Story (not copied): the story shell and its helpers
(`story-shell.js`, `story-scene.js`, `story-picker.js`, `story-framing.js`,
`scene-orbit.js`, `scene-badge.js` (a short announcement at the top middle, the `badge` service every scene gets), `story-intro.js`, `tap-focus.js`, `tap-reactions.js`, `scene-loader.js`), `effects/sparkles.js` (pooled instanced glints and firework bursts), `effects/splash.js` (pooled water droplets), `effects/bubbles.js` (pooled rising bubbles), `static-batch.js` (bakes
static solid meshes of a group into one InstancedMesh per geometry), `path-mover.js` (even movement and smooth headings along a path, for story actions), `story-timeline.js` (easing helpers, the opening's story clock with its settle, a one-shot action clock and the every-other-tap story tap), `story-travel.js` (the characters' `travel` contract, the mover between a figure's own spot and the travel spot, a walk phase clock and the humanoid walk, carry and wave poses), `merge-parts.js` (merges plain parts per parent and material for fewer draw calls, or per parent with the colours in the vertices, humanoid bodies included; moved from Pinocchio), `shadow-clock.js` (moving shadows at about 30 refreshes a second, tiny casters left out), `story-sound.js` (a story's cues by name), `score.js`, `score-parts.js`, `instruments.js`, `gamelan.js` (Javanese number notation and tunings), `band.js` and `chinese-band.js` (chords and ready accompaniment figures) and `score-worker.js` (background music for several instruments made by code: sections, tunes and accompaniment figures as plain data) and `pwa.js`
(registers the offline service worker `sw.js`, which `scripts/generate-sw.mjs`
generates; Kids-World's release-based PWA was not copied).

The Watch button gives a one-time, three-pulse CSS hint after a new Watch scene is fully revealed; it cancels on Watch, navigation or hiding and respects reduced motion.

The story shell resets the active scene each time the opening cinematic plays (scene
start and the replay button), so a scene's own opening actions start again with the
camera. A cinematic with world angles (`absolute`) turns the short way from key to key,
so a moment can circle all the way round.

`story-picker.js` filters the gallery through a session-local category carousel and overlays category labels on thumbnails (2026-12-21). Activity galleries reuse the original WebP: AR adds four cyan camera corners, Coloring clips a desaturated copy of the same cached image and reuses the coloring icon, and Puzzle adds six interlocking outlines with CSS SVG. Category/count labels stay above the decoration; Story is unchanged (user, 2027-01-01).

`story-picker.js` gives no card to a story marked `hidden` (a story still being built); a link (`?story=<id>`) still opens it.

## Shell and camera options

A scene can opt into `rotateInPlace` in `story-scene.js` (ABC Land does). The shell forwards it to `scene-orbit.js`, keeping the camera fixed while yaw and tilt move the look target.
The Ugly Duckling (2026-12-21) orbits round its duckling and passes `lookUpLimit` without `rotateInPlace`: `scene-orbit.js` then keeps the camera at its height while dragging up and tips the view up to that pitch instead of lowering the camera (local change).
`scene-orbit.js` (local change, 2026-12-21): a drag straight up or down now makes `update()` report a change, so the shell re-poses the camera at once (before, a tilt showed only after the next turn), in every story.
`story-scene.js` and `story-shell.js` (local change, 2026-12-26): a scene may set `tiltUp` (degrees) for its orbit; Robots scene 1 uses 0 so the camera stays under the ceiling.

Monkey King and Ugly Duckling (2026-12-21): full yaw and 55° upward pitch. Their optional `orbitGround` maps pass through the shell to the orbit, which preserves the normal pose in clear space and adjusts the distance/height near scenery (local change). Other stories are unchanged.

The scene camera also accepts a signed `turnRange` for asymmetric yaw. Scene 2 of Malin Kundang uses it to pan 35° left and 65° right.

After a scene loads, `story-shell.js` replaces the current history entry with its story and scene parameters so the address can be shared or reloaded.

`drone-view.js` adds an orthographic scene map and surface picking. The renderer uses the map camera with fog disabled for that pass. Starting from a point uses the existing in-place rotation and keeps the eye 1.7 scene units above the selected surface.

A scene can set `framing.maxDistanceScale` to keep portrait framing from moving its camera. The drone map can copy the selected surface coordinates to the clipboard.

- Fixed-position story cameras can set `lookUpLimit` in degrees. Vertical drag pitches the view upward while the camera stays at its starting position. `lookDownLimit` (degrees below the horizon) does the same downward (ABC Land, where the child looks all around from one spot).

`story-reading.js` provides metadata, a scene factory and a renderer for reusable reading pages. Danau Toba and Malin Kundang supply their own sections, facts and source links. The shell handles scrolling and scene navigation.

`terrain.js` adds `createPatternGround` (one flat floor whose triangles each take a colour from a `tint`, with an optional oval `hole` and a `y` offset) and its helpers `hash2`, `waves`, `distanceToPath` and `pickTone`. It began in The Monkey King and moved here when The Ugly Duckling used it too.

- `pwa.js` checks for updates at startup and reports asset download progress from
  the installing worker. Returning readers may enter immediately; the first install waits
  for the verified cache or offers online reading on failure. Updates wait until the opening
  or library is visible; returning to the homepage reopens the activation gate immediately.
  Deferred activation is retried while safe, without another menu tap. The worker's single-window
  gate and live-client release pins prevent interrupting play or mixing bundles (2027-01-01).

- The installed worker reports the public story-count release number when available.

- Dinosaur World: story shell supports optional scene-local direct taps and Human View (fixed eye position, reusable orbit, BACK restores prior orbit); other stories retain normal camera focus. Learning category registered in story picker.
- Startup download progress counts all verified assets, including files reused from
  the previous release cache; only missing or changed bytes are fetched. The worker checks cached bytes when migrating from
  releases without a fingerprint manifest.

- Dinosaur World Human View switches camera and explorer visibility at full opacity using the shared fade transition; optional per-switch timing preserves normal scene navigation timings.

- Story shell supports opt-in paged descriptions via story-description.js; normal scene cards keep their original single paragraph.

- Dinosaur World uses the standard tap-focus camera (30% / 50% double tap); only Human View holds its fixed eye position while triggering reactions.

- Global rendering (2027-01-01): [threejs-postprocessing](https://github.com/cesartevisual/threejs-skills/tree/main/skills/threejs-postprocessing) guided a direct r179 WebGL pipeline (no extra passes). `render-profile.js` explicitly sets sRGB output, ACES and the original 1.04 exposure. Set `scene.userData.renderProfile` during build to storybook (default), daylight, interior, night or legacy; exposure is scoped to rendering, including captures, and never leaks into AR/Puzzle. The scene loader widens default directional PCF shadow radius from 1 to 1.5 without increasing map resolution or changing authored bias or custom radius; legacy preserves 1. Native MSAA is requested on desktop as before and on touch only with >=8 GB device memory, >=8 logical cores and <=1 million initial buffer pixels; unknown hints keep it off. Device hints are heuristics, not a measured GPU capability. Preserve adaptive DPR, no composer/bloom/SSAO/DoF, no scene art changes.
- CORE performance (2027-01-01): [threejs-performance](https://github.com/cesartevisual/threejs-skills/tree/main/skills/threejs-performance) informed resource ownership and drawing-buffer sizing. Dispose owned LightShadow render targets, instance buffers, geometry, material/depth/distance materials and texture slots/uniforms with deduplication; always drain cleanup hooks even when one fails. Clear render lists on every scene transition, including reading, and discard stale object previews. The shared r179 WebGL renderer skips identical resize notifications and changes logical size/DPR in one setDrawingBufferSize operation, resetting adaptive timing; force restoration after XR/context loss. No change to High-first limits, frame cadence, lighting or scene art.
- Interaction lifecycle (2026-12-31): [threejs-interaction](https://github.com/cesartevisual/threejs-skills/tree/main/skills/threejs-interaction) informed the shared tap engine. Keep immediate tap, 12 CSS-pixel drag threshold, 350 ms/30 px double tap and 30%/50% focus. A cancel, drag, mode change, blur, scene change or replay clears double-tap history. Exact ray first, then at most eight 8 px touch near-miss rays; reject outside/invalid viewport and keep disabled exact hits blocking. Descendant layers and the hit face's material are respected. The shell gates interaction on the same foreground lifecycle as playback; no new gestures, scene assets or dependencies.
- Audio lifecycle (2026-12-31): based on [threejs-audio](https://github.com/cesartevisual/threejs-skills/tree/main/skills/threejs-audio); retain the shared Web Audio mixer, existing score format and UI. Scene changes and replay cancel outstanding effects and delayed speech without restarting a shared score. Only active story or visible active AR permits tap effects; ambient and speech remain story-only. Bound active cue voices to 96 and retain the 24 spatial-group limit. No additional AudioContext, Three.js audio listener or runtime dependency.
- `audio.js` and `story-shell.js`: opt-in scene-scoped ambient cue channels, camera-relative positioning and pause while hidden/in Choose Story. Scene owners stop their own cues on reset/unload; the existing mute and volume controls continue to apply.

- AR (`ar/`): the session, placement, search hint and shadow; how it works is in `docs/AR.md`.
- When I Grow Up: a scene's `humanView` may name several figures (`targetIds`, `objects`) that share one view and are all hidden while it is open.

`free-orbit.js` (new, 2026-12-23): a camera that turns freely every way round its target, also over the top (`freeOrbit` in `story-scene.js`). `story-shell.js` uses it instead of `scene-orbit.js` for such a scene, leads the camera round the target into and out of a cinematic, and focuses far things near the camera. `scene-camera.js` (local change): `framing.far` sets how far a scene sees; other scenes keep 115.

- `render-loop.js` (local): shared Story Mode scheduler, 60 FPS active / 30 FPS idle,
  with real pause/resume and zero catch-up time. The shell owns the lifecycle gate
  and audio; reading navigation wakes the loop for its fade only, WebXR is separate.
  The FPS meter resets when the loop sleeps.

- `graphics-quality.js` (local): automatic High-first drawing-buffer resolution,
  adapting from sustained active FPS using timestamp counters only. Preserve
  quality across stories and keep CSS framing, shadows and XR intact.

- `scene-preparation.js` (local): allow a loading notice to paint and submit
  selected-scene shaders where parallel compilation is supported. The shell
  defers switching behind an opaque fade, then resets the frame clock after
  first render. `geometry-template-cache.js` retains bounded CPU-only loft
  templates; clones remain independently disposable. No speculative scene builds.

- `outside.js` (local): sky dome, ground to the horizon, walls with real openings, and builders
  for the houses, trees, hills and clouds outside a room.

- `coloring/` (local, 2026-12-27): the coloring page of a story's closing page; how it works is
  in `docs/COLORING.md`. The shell loads it on the first tap of its button. Play reuses the
  shared tap focus for 30%/50% approach and return (user, 2026-12-27).

- `puzzle.js`, `puzzle-glow.js`, `puzzle-floor.js`, `puzzle-action.js`, `puzzle-hide.js` (local): the puzzle of a story's closing page (`puzzle` in the story's `index.js`).
  The core owns the box (its background scissor bleeds 2 CSS pixels under the opaque rim to avoid fractional-DPR seams), the silhouettes, dragging and taps (full-resolution opaque exact shapes, no glow, target clues or magnetic snapping while dragging; judge only on release); the story gives the place, the live models and their
  `act()`; see `docs/PUZZLE.md`. `renderer.js` `render` takes `keepFog` for it. Its words are `puzzle.*` in `core/lang`. While it is open the shell plays taps' sounds, not music. The homepage Puzzle, AR and Coloring galleries keep an opaque loading cover until the activity owns the screen, including a fresh AR tap if activation expires. The Puzzle Back returns to the gallery; the closing-page button retains its original route.

- UI icon buttons use the shared transparent WebP assets under `assets/icons/` (user, 2027-01-01). Settings and Puzzle have their own icons; the closing page reuses homepage AR and Coloring icons. Puzzle Back/Replay use app-relative navigation icons, and the separate music page reuses Play/Pause/Replay. AR Place/Cancel Move keep localized text in child spans so the illustrations stay visible. Coloring loads the eraser and undo icons from app-relative WebP assets.

- Shared scene tools (local, 2027-01-01), first made for Rapunzel and Pinocchio, whose files re-export them:
  `close-ups.js` (camera to a small or far thing on a tap), `painter.js` (many coloured parts as one mesh),
  `cloth.js` (folded clothes), `wardrobe.js` (gowns, hair, bows and clean faces on the humanoid; from Cinderella),
  `blocking.js` (who walks where in a film, close-ups on taps; from Cinderella), `greenery.js` (an instanced green landscape; from Cinderella), `sky-dome.js` (gradient sky, sun, stars, sunbeams), `sun-shadows.js` (one soft
  shadow map from the scene's sun). From 2027-01-02: `figure.js` (the acting engine for tall figures; from Snow White) and
  `story-stage.js` (one data-driven builder for a scene with its film, wonder and close-ups; from Beauty and the Beast, first used by Danau Toba).

## Copied but not used by the app

`animal-motion.js`, `animal-navigation.js`, `animation-distance.js`, `interaction-sequence.js`,
`scene-lifecycle.js`, `objects/instance-batcher.js` and parts of `humanoid/` (`costume`,
`animation-controller`, `pose`, `pose-smoother`) were imported only by tests on 2026-12-24.
Search for imports before relying on this.


## Reuse index for production (Phase 5, 2027-01-01)

The project-level [skill standards](../docs/THREEJS-SKILLS.md) adapt geometry,
materials/textures, animation, lighting and shader guidance to the existing r179
WebGL renderer. No runtime modules or scene assets were changed in this phase.

| Need | Inspect first |
| --- | --- |
| Geometry and original figures | scene-kit.js, geometry.js, humanoid/character-builder.js, humanoid/rig.js, terrain.js, outside.js |
| Surface/material/texture | scene-kit.js, humanoid/materials.js, geometry.js (paintCanvasTexture) |
| Static optimization | merge-parts.js, static-batch.js, geometry-template-cache.js |
| Motion and expression | story-timeline.js, story-travel.js, path-mover.js, humanoid/animation-face.js, tap-reactions.js |
| Lighting and shadows | scene-lighting.js, render-profile.js, shadow-clock.js |
| Effects | effects/bubbles.js, effects/splash.js, effects/sparkles.js |
| Watch and camera | story-watch.js, paced-film.js, story-intro.js, tap-focus.js, scene-camera.js, cinematic.js |
| Audio | audio.js, audio-cues.js, spatial-audio.js, story-sound.js, narration.js |
| Performance/lifecycle | render-loop.js, graphics-quality.js, scene-preparation.js, scene-loader.js, object-distance.js, story-preloader.js |

Check each helper's actual exports and runtime imports. Story-specific geometry,
animation and effects stay story-local until a second story needs them. Recorded
Watch films are protected by the test-only timeline fixture described in
[WATCH.md](../docs/WATCH.md); visual edits must not alter the existing recordings
or their cue timings.
