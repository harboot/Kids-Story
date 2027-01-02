# Kids Story repository instructions

## Direction

Kids Story is an interactive 3D story for young children. Each story (for example
Little Mermaid) has a few scenes, and each scene is one moment of the story. There is
no arranging, dragging, inventory or score: the child rotates the scene and taps
objects to see them react. The one exception is the puzzle on a closing page ([docs/PUZZLE.md](docs/PUZZLE.md); user, 2027-01-01).

- Landscape and portrait are both supported. UI words come from `core/i18n.js` (`core/lang/en.js` and `id.js`, same keys): never write UI text in code or only in `index.html`. Story text is English in `metadata.js` and `reading.js`; every story has every language (a test checks it): a translation is `stories/<id>/lang/<code>.js`, listed as `translations` in the story's `index.js`, with its gallery title in `stories/titles.js` (`core/story-text.js`). Change a translation with its English text. English is the first language of every reader (user, 2026-12-24). Readers change it with the language button on the homepage (saved on the device); `?lang=id` opens a link in Indonesian.
  Optional recorded narration is explicitly downloaded per language; device speech is not used for Watch.
- The app opens with an intentional branded welcome screen: a returning reader can tap Start Reading immediately while update checks/downloads run in the background; a first installation waits for the verified cache (or offers online reading after failure). There is no automatic dismissal. A deep link still opens the requested story after Start Reading.
- The welcome screen is also the homepage (user, 2026-12-27): Start Reading and Watch Stories ([docs/WATCH.md](docs/WATCH.md)) are equally prominent main cards (each on a full-width row on phones; user, 2027-01-02), above Puzzle, AR, Coloring and Mini Games in two columns on phones. Each menu uses its own full-bleed illustration with an overlaid localized title, no duplicate label icon (user, 2027-01-02). Mini Games opens a list of games ([docs/MINIGAMES.md](docs/MINIGAMES.md)). Puzzle, AR and Coloring open
  Choose Story with only the stories in `stories/activities.js` (a card opens the puzzle, AR or drawing at once; closing
  it returns to the list). A story that gains Puzzle, AR or Coloring is added there (a test checks it). The house on Choose
  Story goes back to the homepage.
- After Start Reading, Choose Story appears (no scene picker; a story starts at its
  first scene). Sound and Choose Story sit at the top right. The Language and Fullscreen
  buttons are on the homepage only, never on another page (user, 2026-12-27); fullscreen stays
  on in the story.
  Portrait widens the field of view and steps the camera back (`core/story-framing.js`).
- Choose Story has a category carousel (All Stories, Fairy Tales, Legends, Learning, Great People for true lives); its label shows the number of visible stories, counted from the catalog. Set the category in the catalog and display its colored label on the lower-right of the thumbnail.
  Follow the [story title rules](docs/NEW-STORY.md#story-titles) for every new or renamed title.
  Follow the [thumbnail artwork rules](docs/NEW-STORY.md#thumbnail-artwork) for every new or replaced cover.
- Each scene is an independent 3D place with its own environment, wide and rich outdoors (see "Wide and rich places"). Only the
  active scene is built, rendered and animated; leaving a scene disposes it.
- The scene rotates 360° around its center by dragging a finger (or the mouse)
  across the screen. There are no rotate buttons. A short press without movement is
  a tap. Compose every scene as a round place that looks good from every side, with
  interactive objects spread around it and scenery all the way to the horizon.
- Each scene opens with an unhurried cinematic of at most 14 seconds that shows its story
  text, defined as camera keys in the scene (`intro` in `createStoryScene`, see
  `core/story-intro.js`). It ends on the normal pose. A tap or drag hurries it to a quick
  finish; reduced motion skips it. The round camera button at the top left of the story
  card replays it; the book button at its bottom left hides or shows the story text.
- A scene's opening may also play story actions (characters acting the beat, timed
  from the scene's own clock in step with the camera keys). The
  shell resets the scene whenever the opening plays, so the replay button plays the
  actions again: keep `reset()` complete. `core/path-mover.js` moves a character
  evenly along a path with smooth headings.
- Build a new scene's story actions on `core/story-timeline.js`: `createStoryClock`
  (the opening's clock: `passed(step)` cues, the settle when everyone is ready, never
  hanging, reduced motion jumps to the settle), `createActionClock` (a story tap's
  action), `createStoryTap` (every other tap tells the story, with its camera moment)
  and the easing helpers `smooth`, `span`, `hold`, `turnToward`. Do not copy them into
  a scene. Older scenes keep their own copies until they are reworked.
- A character that a scene moves in a story gives `travel` from `core/story-travel.js`:
  `createTravel` (`{ weight, x, z, yaw, …pose channels }`), `createTravelMover` (blends
  the root between its own spot and the travel spot, leaves a figure the scene places
  itself alone), `createWalkCycle` and the humanoid poses `walkPose`, `carryPose`,
  `wavePose` (blend a wave in and out over at least .7 s; with the right hand, user, 2026-12-28:
  only Leonardo is left-handed. A thing carried moves to the left hand first. Older stories say
  `side: 'left'` and stay so: their right hand may hold something). The Little Mermaid's
  swimmers keep their own `{ weight, swim, position, yaw }` contract.
- A tap moves the camera 30% of the way toward the object (`core/tap-focus.js`),
  starts the reaction when the camera arrives, holds, then glides back. A drag
  sends it back early; during the cinematic or with reduced motion the reaction
  starts at once without camera movement.
- A small object (radius under 12% of its distance from the camera) zooms up to
  20% further, keeping a gap of 1.2 m (or 3 radii); a double tap (350 ms, 30 px)
  zooms 50% (plus the same boost) on what is in focus without a second reaction,
  and does nothing during a tap cinematic (`focusAmount`, `deepen`, `DOUBLE_TAP`;
  user, 2026-12-14).
- A tap on anything else drawn in the scene (a tree, a house, the ground; not the
  far sky) moves the camera the same way toward the tapped point, only without a
  reaction (`createScenePointPicker` in `core/tap-interactions.js`; user,
  2026-12-13). Not during the opening, a tap cinematic or with reduced motion.
- A tap target may also give `cinematic()`: it returns a camera moment (a cinematic
  plan with `fromPose: true`, see `core/story-intro.js`) or null. The moment starts
  from the current camera and ends back there, and the reaction starts at once
  (Pinocchio scene 5: a close-up while his nose grows). Use it sparingly.
- Size: no tappable character or animal is smaller than 1.4 units in its largest
  dimension (the camera orbits at about 10.5 units; stories with a closer camera set it in
  their `camera.js`). The main character of a scene is clearly the largest tappable figure,
  unless the story's SCENES.md records an exception.
- Tempo: reactions last about 1.6 to 2.6 seconds and move calmly, never shaking.
  Drive oscillations from phase clocks that advance by `speed × dt`; never write
  `sin(time × speed)` with a speed that changes during a reaction (it jitters), and
  blend between idle and reaction poses instead of switching. Each story checks
  this with a scale-and-tempo test (`checkScaleAndTempo` in `tests/helpers/story-checks.mjs`;
  see `tests/pinocchio-scale-tempo.test.mjs`).
- Every important object is a tap target with a short, repeatable reaction
  (animation, effect and sound). A tap during a reaction restarts it smoothly or
  plays a variation; it is never silently ignored. Give small objects a larger
  invisible hit box. Idle animation keeps the scene alive. There are no hand guides
  or tutorial hints, except while AR looks for a surface (`core/ar/ar-guide.js`; user, 2026-12-23).
- Keep the small branded watermark at bottom right of playable 3D scenes (not on the Choose Story dialog); while a Watch film plays it is at the top left. It must not intercept taps or cover controls.
- Bottom left: a story card with the scene title and one to three short sentences
  (full width at the bottom in portrait). Keep the bottom right free for dragging. Keep touch targets large, inside the safe
  area and clear of the HUD.
- Story models and behavior stay in `stories/<story-id>/`. Later scenes of a story reuse its earlier models (the Little Mermaid's
  `createSeaFloor` takes a `seed` and `clear` zones for a new layout). Move code into `core/`
  only when more than one story uses it.
- Interiors are a fixed doll's-house cutaway: only the front wall is taken away and drawn
  as thin lines with its door and windows; no wall ever fades. The camera sits closer and
  turns only round the open front (`turnLimit` in `createStoryScene`, radians either way),
  or stands inside and turns in place (`rotateInPlace`).
- A story's own rules, user decisions and exceptions are in its `SCENES.md`: read it before
  changing that story.
- Each story builds its own assets in `stories/<story-id>/` (its own trees, props
  and characters); stories share only `core/`.
- Camera variants a scene may opt into: `rotateInPlace` with `lookUpLimit` and
  `lookDownLimit` (turn on one spot, ABC Land), `freeOrbit` (turn over the top as well,
  When I Grow Up scene 10; `tests/free-orbit.test.mjs`), `humanView` (a figure's own view,
  with BACK).
- Coloring mode is only on The Complete Story when a story opts in. Follow [docs/COLORING.md](docs/COLORING.md) for its original character, common drawing UI, 3D Play stage, camera, character-only soft shadows and tests. Never copy the UI or renderer into a story.
- An AR model may take taps: its content returns `tap(raycaster)`, and `arText` may give
  `placed`, the line shown once it stands (nusantara, scene 1).
- Every AR model (`arModels`) has a soft shadow on the real surface: `createSoftShadow`
  in `core/ar/ar-shadow.js`, under each figure that stands apart, shrinking
  (`setHeight`) while a figure jumps or floats (user, 2026-12-23).
  `tests/ar-shadow.test.mjs` checks every story.
- Characters must be original designs. Public-domain fairy tales are fine; do not
  copy the look of film adaptations (for example Disney's Ariel).

## Three.js production standards

Before modeling, texturing, lighting, animating or adding effects, follow
[docs/THREEJS-SKILLS.md](docs/THREEJS-SKILLS.md) and the relevant task-specific guide.
Read [docs/PERFORMANCE.md](docs/PERFORMANCE.md), the story's SCENES.md, and inspect
existing CORE/story helpers before creating any new engine. Use the installed r179
WebGL renderer and original low/medium-poly art; do not copy newer upstream APIs
or add dependencies without approval. The first pilot is Little Mermaid; compare
before/after on one scene before applying the standards to other scenes.

## Watch mode

- **Recorded Watch Timeline Lock (user, 2027-01-01):** preserve the tempo, duration,
  shot/caption timestamps, text in recorded languages, action cue times and the
  existing audio files. Visual edits may improve poses/camera composition inside
  the same timing. Do not retime or regenerate audio without explicit approval.
  Run `tests/watch-timeline-lock.test.mjs` plus the relevant story Watch tests;
  never regenerate the lock just to pass a visual edit. See [docs/WATCH.md](docs/WATCH.md).

Scenes play as short films (subtitles and optional downloaded narration) from the cinematic button, instead of an
opening cinematic (user, 2026-12-28). Built for The Little Mermaid's all 10 scenes and all 10 Three Little Pigs scenes and all of Pinocchio, and Jack and the Beanstalk's all 10 scenes. Every
story that gets it follows [docs/WATCH.md](docs/WATCH.md); add it to other scenes or stories
only when asked. New stories are made with films, not openings.

## Wide and rich places

An outdoor scene is a piece of a big world, never a box or a small patch of map (user, 2026-12-26;
The Three Little Pigs is the example to match).

- Build three layers: **near** (the story and its taps, up to 12 units from the middle),
  **middle** (12 to 40: trees, houses, fields, people, animals) and **far** (hills, mountains, a
  town, the sea, up to the horizon), with a sky dome and clouds, stars or weather. No visible
  edge of the ground and no flat sky board behind the set.
- A scene whose camera stays inside a room builds **no wide map** (user, 2026-12-27): the three
  layers and the sizes above are for outdoor places. Give it walls, a ceiling high enough that the
  camera never reaches it, and outside only the little that its windows and doors show (sky,
  ground, a few near things, hills). An open front behind the camera needs nothing. List it in the
  test's `CLOSED` list. Build openings with `core/outside.js` (`wallWithHoles`, `createOutside`).
- A camera limited to the front (`turnLimit`) outdoors is never a reason to leave the
  surroundings out.
- Scenery stays out of the camera's way (the scene's ground function) and is cheap: instanced
  meshes, or parts merged at the end of the build.
- `tests/wide-places.test.mjs` measures every new scene, also one added to an older story (at least 8,000 square units of
  ground and 10,000 triangles of scenery beyond 12 units). A place the camera never leaves (a room,
  inside a body, a capsule) is listed there with its reason. Its `OLD` list names
  the scenes made before this rule; take a scene out when it is widened, never add one.

## CORE

`core/` and `vendor/` are copied from
[Kids-World](https://github.com/harboot/Kids-World). See [core/SOURCE.md](core/SOURCE.md)
for the source commit, the list of modules and local changes. Reuse these modules
before writing new helpers, keep the copied files close to the original, and record
every local change or port in `core/SOURCE.md`.

## Procedural 3D models

Follow the Kids-World
[geometry guidelines](https://github.com/harboot/Kids-World/blob/main/docs/geometry-guidelines.md):
faceted low poly with flat shading by default, appealing silhouettes, readable
details and convincing animation. Use `createSceneKit` and `setupSceneLighting`.
Reuse geometry and materials, keep geometry and material creation out of the frame
loop, limit transparency and real-time shadows (moving ones go through
`createShadowClock` in `core/shadow-clock.js`), and use the existing Three.js
renderer without extra rendering libraries or post-processing. Humanoid characters
use the Universal Humanoid builder and rig in `core/humanoid/`; a specialized part
(a mermaid tail, the animal heads of the pigs, the wolf and the monkeys) is fine when
documented in its story.

Every new scene merges plain model parts that share
a parent and a material before it starts (`mergeRigidParts` in `core/merge-parts.js`,
called once at the end of the build): give any mesh that is animated or changed on its
own a name (or put it in its own group), and keep `tests/pinocchio-merge.test.mjs`
passing (a new story adds the same check, `checkMergeSafety`, for its scenes). Build tap targets with
`toTapTarget` (`core/story-scene.js`) and a story's `createStorySound` with
`createCueSound` (`core/story-sound.js`); `tests/story-helpers.test.mjs` checks that every
`sound('…')` name a scene uses exists.

Balance quality with mobile performance. Measure before optimizing and follow the
Kids-World
[CORE performance standards](https://github.com/harboot/Kids-World/blob/main/docs/core-performance.md).

## Model pages

`racing-duck.html` shows one model from `models/racing-duck/` on an empty ground, without menu, text or scenery
(user, 2026-12-29); no story links to it. Its page module is a bundle entry and its files are kept offline. Turning is
limited to above the ground (`turntable.js`).

## Music page

`music/` is the page story.harboot.com/music: music videos, apart from the stories and from Watch mode; no story links
to it. Read [docs/MUSIC.md](docs/MUSIC.md) before changing it. Never commit a song the user has not approved for publishing: this repository is public.

## New stories

Follow [docs/NEW-STORY.md](docs/NEW-STORY.md): files, registration, a scene built on the
shared helpers, the story's test files and a checklist per scene.

## Notes (.md files)

The `.md` files are for AI agents only (user, 2026-12-24). Write what the code does not
show: rules, user decisions with their date, pitfalls, where things are. Leave out story
text, scene narration, click lists, cinematic timings, status and history: these live in the
code and in git. Each story has one `SCENES.md`, in the format of docs/NEW-STORY.md, and no plan file; a plan is kept in the
project's files while the story is being built. Update a note in the same pull request as
the code it describes.

## Scene loading optimization

For selected stories, let the opening notice paint before synchronous build;
navigation uses a fully painted black frame before constructing the destination,
then a covered first render before revealing it. On browsers supporting
KHR_parallel_shader_compile, submit the selected scene's shaders before the first
draw, with ordinary rendering as fallback. No uncancellable compileAsync polling
or speculative full scene builds (factories may create audio, textures and
other resources). The scene loader retains one active scene, disposing old
materials/geometry normally. A 96-entry / 2 MiB typed-array CPU LRU reuses
humanoid loft templates; callers get independent geometry copies, not shared
GPU resources or mutable materials. Reset frame time after the first render so
cold build/upload time does not advance story animations. `?view=fps` reports
scene build (including previous unload), shader submission and first render
CPU time, not GPU profiling (user, 2026-12-26).

## Adaptive graphics (Phase 5)

One automatic mode only; no user-facing graphics selection (user, 2026-12-26).
Start every app session at High: native DPR capped at 1.75 for touch and 2
for desktop. Adapt the drawing buffer down toward 0.75 after two consecutive
two-second windows below 48 active FPS, or up after three windows at 57 FPS
or higher. Steps are -0.15/+0.10; 1.2-second stabilization after resets/changes.
Keep the current ratio across stories, reset timing on scene changes and pause.
Measure only eligible rendered 60 FPS-target frames using existing timestamps
and simple counters; no scene traversal or GPU profiling. Ignore idle 30 FPS,
fades, hidden/menu, reading, context loss and XR. Old saved mode preferences
are ignored. Debug `?view=fps` shows the current/max ratio, target FPS and status.
Do not change scene art, lighting, shadows, particles, tap targets or AR.

## Intelligent rendering (Phase 4)

Story mode uses the shared `core/render-loop.js` gate and display-aligned frame
scheduler (user, 2026-12-26). Target 60 FPS for cinematics, fades, camera movement
and a 12-second boost after input/resume; 30 FPS for ambient idle animation.
Pause simulation, GPU draws and story audio behind the gallery, while loading,
on errors, hidden/pagehide and during WebXR or WebGL context loss. Reading keeps
its audio but sleeps the 3D loop except for scene navigation fades. Resume from
zero delta without catch-up updates; FPS metrics exclude the suspended interval.
WebXR's own loop is unchanged. Target rates are caps, not guaranteed device FPS.
Do not change individual stories or graphics quality for this phase.

## Intelligent module preloading

After the startup release check, warm Three.js first and the deep-linked or last
successfully opened story while waiting for Start Reading. In Choose Story, warm the
focused/hovered and visible cards (last story remains a priority on first entry).
`core/story-preloader.js` shares import promises with foreground selections, limits
speculation to one job at a time and three stories per page session, and cancels pending
idle work when leaving the picker or hiding the page (user, 2026-12-26). Do not start
speculation while installing/updating, without an active service worker, in data-saver
or 2G mode; devices with at most 2 GB reported RAM only warm Three.js. Never build a
scene, render music or allocate GPU resources in the preloader. In-flight imports cannot
be cancelled; failures are silent and foreground imports remain available.

## Production bundling

Every deploy mode runs `node scripts/bundle-site.mjs "$site"` on the disposable
GitHub Pages archive before stamping the service worker and collecting status
(user, 2026-12-26). Keep development files separate; never commit generated bundles.
Use lazy story entries and shared hashed chunks; keep Three.js, thumbnail and image
paths stable. Use `core/site-url.js` for app-relative assets and Workers in modules
that can move into a bundle. Keep status music entries and the score Worker working.
Install the pinned esbuild dependency with `npm ci`; test the published layout with
`tests/bundle-site.test.mjs`.

## Testing

Tests use `node --test` (Node.js 22). After changing any runtime file, run
`node scripts/generate-sw.mjs` so the offline service worker (`sw.js`) lists and
versions the current files; `tests/pwa.test.mjs` fails otherwise. Offline installation uses
24 continuously refilled slots for verified downloads and reuse from the previous cache
(user, 2026-12-26); prioritize thumbnails, shared modules and linked stories. Do not
activate a partial release. Show update progress in the opening and Choose Story footer, counting only files
downloaded from the network, not files reused from the previous cache (user, 2026-12-28); no gameplay HUD. Activate automatically on the visible opening (including returning home)/library or through the normal no-client worker lifecycle; retry deferred activation while safe without requiring a menu tap; never reload during a scene or when hidden. Pin older live clients to their release and retain their caches across activation. Use exact cache matches for static assets; only navigations
need query-string fallback.

Shared story checks live in `tests/helpers/story-checks.mjs` (not run on their own).
Each story has its own small test files that call them: `<story>-scale-tempo.test.mjs`
(sizes and smooth reactions) and `<story>-camera.test.mjs` (every opening and story-tap
cinematic clears the ground, roofs and props, in landscape and portrait). A new scene
adds its cinematics to its story's camera file; a new story copies these two files.
In a new scene, export the camera's ground function next to the layout so the test does
not copy it by hand. `tests/performance-budget.test.mjs` holds every scene to a phone
budget (700 visible meshes, 500k triangles, lights not limited; quality comes first, so do not slim a scene only for the number); scenes already over it
have a ceiling there that may only go down. While developing and
before merging, run only the test files that cover what you changed (`node --test tests/<file>`);
never the whole suite, also not for a change in `core/` (user, 2026-12-23): GitHub runs that at
the deploy. `node scripts/test-plan.mjs quick --print` lists the tests of the changed stories
and files. For only thumbnails, CSS or notes, `node --test tests/pwa.test.mjs` is enough. The deploy workflow has these
options (user, 2026-12-31): "Deploy Only" deploys without tests, "Full Test" tests first and then deploys, and "Test-1" through "Test-7"/"Test-App" run a single test shard without deployment.
Full Test chooses by itself from the changes since the last tested release (the whole suite when
`core/`, the shell or shared test helpers changed), and runs no tests
when only pictures, CSS or notes changed. The machines are split by story (user, 2026-12-27): at most five per job in the
test-only order in `scripts/test-plan.mjs`, with Nusantara/Little Mermaid and
Armstrong/Nezha exchanged to balance the measured workloads. Keep Choose Story
order unchanged. `test-app` runs CORE,
the shell and the checks of every story. Never claim checks passed that did not run.

## Delivery

Work on a branch, open a pull request to `main` and describe which checks ran.
After the relevant checks pass, merge the pull request into `main` automatically
unless the user requests otherwise (user, 2026-12-21). Do not bypass failed checks
or merge conflicts.
