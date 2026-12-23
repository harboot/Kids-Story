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

- `humanoid/profile.js` imports `./humanoid.json` (copied from
  `character-lab/humanoid.json`) instead of the Character Lab path.
- `audio.js` stores mute and volume under `kids-story-muted` and
  `kids-story-volume`.
- `audio.js` adds `speak(text)`: a short word through the browser's speech synthesis (an English voice), silent when muted, hidden or without such a voice (ABC Land's letter names).
- `audio.js` also plays scores for several instruments (`score.js`), rendered in a worker as a stereo loop; the older `bars` scores play as before.
- `renderer.js` refreshes the (otherwise cached) shadow map every frame for a
  scene that sets `scene.userData.liveShadows` (Pinocchio scene 4).

## Kids-Story modules in `core/`

Written for Kids-Story (not copied): the story shell and its helpers
(`story-shell.js`, `story-scene.js`, `story-picker.js`, `story-framing.js`,
`scene-orbit.js`, `scene-badge.js` (a short announcement at the top middle, the `badge` service every scene gets), `story-intro.js`, `tap-focus.js`, `tap-reactions.js`, `scene-loader.js`), `effects/sparkles.js` (pooled instanced glints and firework bursts), `effects/splash.js` (pooled water droplets), `static-batch.js` (bakes
static solid meshes of a group into one InstancedMesh per geometry), `path-mover.js` (even movement and smooth headings along a path, for story actions), `story-timeline.js` (easing helpers, the opening's story clock with its settle, a one-shot action clock and the every-other-tap story tap), `story-travel.js` (the characters' `travel` contract, the mover between a figure's own spot and the travel spot, a walk phase clock and the humanoid walk, carry and wave poses), `merge-parts.js` (merges plain parts per parent and material for fewer draw calls, or per parent with the colours in the vertices, humanoid bodies included; moved from Pinocchio), `story-sound.js` (a story's cues by name), `score.js`, `score-parts.js`, `instruments.js`, `gamelan.js` (Javanese number notation and tunings) and `score-worker.js` (background music for several instruments made by code: sections, tunes and accompaniment figures as plain data) and `pwa.js`
(registers the offline service worker `sw.js`, which `scripts/generate-sw.mjs`
generates; Kids-World's release-based PWA was not copied).

The story shell resets the active scene each time the opening cinematic plays (scene
start and the replay button), so a scene's own opening actions start again with the
camera. A cinematic with world angles (`absolute`) turns the short way from key to key,
so a moment can circle all the way round.

`story-picker.js` filters the gallery through a session-local category carousel and overlays category labels on thumbnails (2026-12-21).

`story-picker.js` gives no card to a story marked `hidden` (a story still being built, such as The
Monkey King in Phase 1); a link (`?story=<id>`) still opens it.

## Ported later

None yet.

A scene can opt into `rotateInPlace` in `story-scene.js` (ABC Land does; Malin Kundang did until 2026-12-24 and now turns round its hero, see its `camera.js`). The shell forwards it to `scene-orbit.js`, keeping the camera fixed while yaw and tilt move the look target.
The Ugly Duckling (2026-12-21) orbits round its duckling and passes `lookUpLimit` without `rotateInPlace`: `scene-orbit.js` then keeps the camera at its height while dragging up and tips the view up to that pitch instead of lowering the camera (local change).
`scene-orbit.js` (local change, 2026-12-21): a drag straight up or down now makes `update()` report a change, so the shell re-poses the camera at once (before, a tilt showed only after the next turn), in every story.

Monkey King and Ugly Duckling (2026-12-21): full yaw and 55° upward pitch. Their optional `orbitGround` maps pass through the shell to the orbit, which preserves the normal pose in clear space and adjusts the distance/height near scenery (local change). Other stories are unchanged.

The scene camera also accepts a signed `turnRange` for asymmetric yaw. Scene 2 of Malin Kundang uses it to pan 35° left and 65° right.

After a scene loads, `story-shell.js` replaces the current history entry with its story and scene parameters so the address can be shared or reloaded.

`drone-view.js` adds an orthographic scene map and surface picking. The renderer uses the map camera with fog disabled for that pass. Starting from a point uses the existing in-place rotation and keeps the eye 1.7 scene units above the selected surface.

A scene can set `framing.maxDistanceScale` to keep portrait framing from moving its camera. The drone map can copy the selected surface coordinates to the clipboard.

- Fixed-position story cameras can set `lookUpLimit` in degrees. Vertical drag pitches the view upward while the camera stays at its starting position. `lookDownLimit` (degrees below the horizon) does the same downward (ABC Land, where the child looks all around from one spot).

`story-reading.js` provides metadata, a scene factory and a renderer for reusable reading pages. Danau Toba and Malin Kundang supply their own sections, facts and source links. The shell handles scrolling and scene navigation.

`terrain.js` adds `createPatternGround` (one flat floor whose triangles each take a colour from a `tint`, with an optional oval `hole` and a `y` offset) and its helpers `hash2`, `waves`, `distanceToPath` and `pickTone`. It began in The Monkey King and moved here when The Ugly Duckling used it too.

- `pwa.js` checks for updates at startup and reports asset download progress from
  the installing worker. The story opens from the existing cache if the check or
  download cannot finish within the startup deadline.

- The installed worker reports the public story-count release number when available.

- Dinosaur World: story shell supports optional scene-local direct taps and Human View (fixed eye position, reusable orbit, BACK restores prior orbit); other stories retain normal camera focus. Learning category registered in story picker.
- Startup download progress counts only assets missing from the previous release cache
  or whose fingerprints changed. The worker checks cached bytes when migrating from
  releases without a fingerprint manifest.

- Dinosaur World Human View switches camera and explorer visibility at full opacity using the shared fade transition; optional per-switch timing preserves normal scene navigation timings.

- Story shell supports opt-in paged descriptions via story-description.js; normal scene cards keep their original single paragraph.

- Dinosaur World uses the standard tap-focus camera (30% / 50% double tap); only Human View holds its fixed eye position while triggering reactions.

- `audio.js` and `story-shell.js`: opt-in scene-scoped ambient cue channels, camera-relative positioning and pause while hidden/in Choose Story. Scene owners stop their own cues on reset/unload; the existing mute and volume controls continue to apply.

- AR Phase 1: `ar/ar-engine.js` owns the immersive WebXR session and camera-only render loop; the shell pauses its story loop and audio, and the existing renderer is shared with AR. Triceratops is the first opt-in scene. No story models or tap behavior changed.
- AR Phase 2: `ar/ar-placement.js` handles plane hit tests, horizontal-surface filtering, reticle, one-time probe placement and per-session cleanup. It uses the shared XR loop without another renderer.
- AR Phase 3: the CORE placement controller accepts a story-local content factory, updates the placed model in the existing XR loop and disposes its resources at session end. Story definitions opt in with `arModels`; Triceratops reuses its original story model and auto-cycles actions without taps.

- AR Phase 4: shared placement supports repositioning, scale and rotation; `ar/ar-photo.js` captures on demand with optional raw camera access and a local JPEG preview/save; the shell provides a clean screenshot fallback.

- AR placement reliability: prepare model before scanning, automatic first placement after a stable 500 ms hit, explicit DOM button/screen input and bounded recent-hit grace; optional local debug overlay.

- AR Android follow-up: relax plane acceptance and initial stability, extend manual hit grace, remove raw camera photo capture entirely, retain native screenshot clean view with Harboot watermark inside the XR overlay.
- When I Grow Up: a scene's `humanView` may name several figures (`targetIds`, `objects`) that share one view and are all hidden while it is open.
- AR wording per story: the shell reads an optional `arText` (`character`, `place`) and passes `reducedMotion` to `arModels` factories. A reading page (The Complete Story) may opt in too. The Little Mermaid's last scene is the first AR model outside Dinosaur World.
- AR placement: a model factory may return `yaw`, its angle to the viewer on first placement (default 45 degrees); The Three Little Pigs' row faces the viewer.
- AR shadow: `ar/ar-shadow.js` draws a soft round gradient shadow on the real surface, smaller and fainter as its model rises (The Three Little Pigs, The Little Mermaid).
- AR shadow: `radius` may be `[x, z]`, an oval for long models (the dinosaurs).
- AR search hint: `ar/ar-guide.js` picks the step (search, slow after 10 s, tap) and its words; the picture is inline SVG in the AR overlay. Automatic placement now waits 3 s so the tap hint can be read.
- AR wording per scene: `arText` may hold `{ character, place }` under a scene's id, for a story with a model per scene (When I Grow Up).

`free-orbit.js` (new, 2026-12-23): a camera that turns freely every way round its target, also over the top (`freeOrbit` in `story-scene.js`). `story-shell.js` uses it instead of `scene-orbit.js` for such a scene, leads the camera round the target into and out of a cinematic, and focuses far things near the camera. `scene-camera.js` (local change): `framing.far` sets how far a scene sees; other scenes keep 115.
